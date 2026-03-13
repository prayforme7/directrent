import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { usersTable, paymentsTable } from "@workspace/db/schema";
import { eq } from "drizzle-orm";
import jwt from "jsonwebtoken";

const router: IRouter = Router();
const JWT_SECRET = process.env.JWT_SECRET || "directrent-secret-key-change-in-prod";
const INSPECTION_FEE = 5000;
const PLATFORM_COMMISSION = 0.05;
const WITHDRAWAL_FEE = 0.02;

function getUser(req: any): { userId: number; role: string } | null {
  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith("Bearer ")) return null;
  try {
    return jwt.verify(auth.split(" ")[1], JWT_SECRET) as { userId: number; role: string };
  } catch { return null; }
}

// GET /api/wallet — get wallet info for current user
router.get("/", async (req, res) => {
  try {
    const user = getUser(req);
    if (!user) return res.status(401).json({ error: "Not authenticated" });

    const [u] = await db.select({
      id: usersTable.id,
      walletBalance: (usersTable as any).walletBalance,
      verifiedBadge: (usersTable as any).verifiedBadge,
      verifiedLimit: (usersTable as any).verifiedLimit,
      kycStatus: (usersTable as any).kycStatus,
    }).from(usersTable).where(eq(usersTable.id, user.userId));

    if (!u) return res.status(404).json({ error: "User not found" });
    return res.json(u);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Failed to fetch wallet" });
  }
});

// POST /api/wallet/deposit — deposit funds
router.post("/deposit", async (req, res) => {
  try {
    const user = getUser(req);
    if (!user) return res.status(401).json({ error: "Not authenticated" });

    const { amount } = req.body;
    if (!amount || amount <= 0) return res.status(400).json({ error: "Invalid amount" });

    const [current] = await db.select().from(usersTable).where(eq(usersTable.id, user.userId));
    if (!current) return res.status(404).json({ error: "User not found" });

    const currentBalance: number = (current as any).walletBalance || 0;
    const newBalance = currentBalance + amount;
    const verifiedLimit = newBalance; // badge limit = wallet balance
    const verifiedBadge = newBalance > 0 && (current as any).kycStatus === "approved";

    await db.update(usersTable)
      .set({ walletBalance: newBalance, verifiedLimit, verifiedBadge } as any)
      .where(eq(usersTable.id, user.userId));

    return res.json({
      walletBalance: newBalance,
      verifiedBadge,
      verifiedLimit,
      message: `₦${amount.toLocaleString()} deposited successfully`,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Failed to deposit" });
  }
});

// POST /api/wallet/withdraw — withdraw funds (2% fee, badge removed)
router.post("/withdraw", async (req, res) => {
  try {
    const user = getUser(req);
    if (!user) return res.status(401).json({ error: "Not authenticated" });

    const { amount } = req.body;
    if (!amount || amount <= 0) return res.status(400).json({ error: "Invalid amount" });

    const [current] = await db.select().from(usersTable).where(eq(usersTable.id, user.userId));
    if (!current) return res.status(404).json({ error: "User not found" });

    const currentBalance: number = (current as any).walletBalance || 0;
    const fee = amount * WITHDRAWAL_FEE;
    const total = amount + fee;

    if (currentBalance < total) {
      return res.status(400).json({ error: `Insufficient balance. Need ₦${total.toLocaleString()} (includes 2% fee)` });
    }

    const newBalance = currentBalance - total;
    // Badge removed on withdrawal
    await db.update(usersTable)
      .set({ walletBalance: newBalance, verifiedBadge: false, verifiedLimit: newBalance } as any)
      .where(eq(usersTable.id, user.userId));

    return res.json({
      walletBalance: newBalance,
      verifiedBadge: false,
      fee,
      message: `₦${amount.toLocaleString()} withdrawn (₦${fee.toLocaleString()} fee deducted)`,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Failed to withdraw" });
  }
});

// POST /api/wallet/pay-inspection — pay inspection fee from wallet
router.post("/pay-inspection", async (req, res) => {
  try {
    const user = getUser(req);
    if (!user) return res.status(401).json({ error: "Not authenticated" });

    const { propertyId, propertyPrice } = req.body;

    const [current] = await db.select().from(usersTable).where(eq(usersTable.id, user.userId));
    if (!current) return res.status(404).json({ error: "User not found" });

    const walletBalance: number = (current as any).walletBalance || 0;
    const verifiedBadge: boolean = (current as any).verifiedBadge || false;
    const verifiedLimit: number = (current as any).verifiedLimit || 0;

    // If property is within badge limit, inspection is free
    if (verifiedBadge && propertyPrice && propertyPrice <= verifiedLimit) {
      return res.json({ free: true, message: "Inspection is free with your Verified Badge!" });
    }

    // Otherwise deduct ₦5,000 inspection fee
    if (walletBalance < INSPECTION_FEE) {
      return res.status(400).json({ error: `Insufficient balance for inspection fee (₦${INSPECTION_FEE.toLocaleString()})` });
    }

    const newBalance = walletBalance - INSPECTION_FEE;
    await db.update(usersTable)
      .set({ walletBalance: newBalance } as any)
      .where(eq(usersTable.id, user.userId));

    return res.json({
      free: false,
      fee: INSPECTION_FEE,
      walletBalance: newBalance,
      message: `₦${INSPECTION_FEE.toLocaleString()} inspection fee deducted`,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Failed to process inspection" });
  }
});

export default router;
