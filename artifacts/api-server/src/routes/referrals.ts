import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { usersTable, referralsTable } from "@workspace/db/schema";
import { eq, count, sum } from "drizzle-orm";
import jwt from "jsonwebtoken";
import crypto from "crypto";

const router: IRouter = Router();
const JWT_SECRET = process.env.JWT_SECRET || "directrent-secret-key-change-in-prod";

function getUser(req: any): { userId: number; role: string } | null {
  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith("Bearer ")) return null;
  try {
    return jwt.verify(auth.split(" ")[1], JWT_SECRET) as { userId: number; role: string };
  } catch {
    return null;
  }
}

function generateReferralCode(): string {
  return crypto.randomBytes(4).toString("hex").toUpperCase();
}

function getReferralLink(code: string, req: any): string {
  const host = req.headers["x-forwarded-host"] || req.headers.host || "localhost";
  const proto = req.headers["x-forwarded-proto"] || "https";
  return `${proto}://${host}/register?ref=${code}`;
}

router.get("/me", async (req, res) => {
  try {
    const user = getUser(req);
    if (!user) return res.status(401).json({ error: "Not authenticated" });

    let [dbUser] = await db.select().from(usersTable).where(eq(usersTable.id, user.userId)).limit(1);
    if (!dbUser) return res.status(404).json({ error: "User not found" });

    // Generate and save referral code if not set
    if (!dbUser.referralCode) {
      let code = generateReferralCode();
      // Ensure uniqueness
      let existing = await db.select().from(usersTable).where(eq(usersTable.referralCode, code)).limit(1);
      while (existing.length > 0) {
        code = generateReferralCode();
        existing = await db.select().from(usersTable).where(eq(usersTable.referralCode, code)).limit(1);
      }
      const [updated] = await db.update(usersTable).set({ referralCode: code }).where(eq(usersTable.id, user.userId)).returning();
      dbUser = updated;
    }

    const [stats] = await db.select({
      total: count(),
      earnings: sum(referralsTable.rewardAmount),
    }).from(referralsTable).where(eq(referralsTable.referrerId, user.userId));

    return res.json({
      referralCode: dbUser.referralCode,
      referralLink: getReferralLink(dbUser.referralCode!, req),
      totalReferrals: Number(stats?.total ?? 0),
      totalEarnings: Number(stats?.earnings ?? 0),
      pendingEarnings: 0,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Failed to fetch referral info" });
  }
});

router.get("/history", async (req, res) => {
  try {
    const user = getUser(req);
    if (!user) return res.status(401).json({ error: "Not authenticated" });

    const referrals = await db.select({
      id: referralsTable.id,
      referredUserId: referralsTable.referredUserId,
      status: referralsTable.status,
      rewardAmount: referralsTable.rewardAmount,
      createdAt: referralsTable.createdAt,
      referredUserName: usersTable.name,
    }).from(referralsTable)
      .leftJoin(usersTable, eq(referralsTable.referredUserId, usersTable.id))
      .where(eq(referralsTable.referrerId, user.userId));

    return res.json(referrals.map(r => ({
      id: r.id,
      referredUserName: r.referredUserName || "Anonymous",
      status: r.status,
      rewardAmount: r.rewardAmount,
      createdAt: r.createdAt?.toISOString(),
    })));
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Failed to fetch referral history" });
  }
});

export default router;
export { generateReferralCode };
