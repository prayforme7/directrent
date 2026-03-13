import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { usersTable } from "@workspace/db/schema";
import { eq } from "drizzle-orm";
import jwt from "jsonwebtoken";

const router: IRouter = Router();
const JWT_SECRET = process.env.JWT_SECRET || "directrent-secret-key-change-in-prod";

function getUser(req: any): { userId: number; role: string } | null {
  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith("Bearer ")) return null;
  try {
    return jwt.verify(auth.split(" ")[1], JWT_SECRET) as { userId: number; role: string };
  } catch { return null; }
}

// GET /api/kyc/status
router.get("/status", async (req, res) => {
  try {
    const user = getUser(req);
    if (!user) return res.status(401).json({ error: "Not authenticated" });

    const [u] = await db.select({
      id: usersTable.id,
      kycStatus: (usersTable as any).kycStatus,
      houseDocsUploaded: (usersTable as any).houseDocsUploaded,
    }).from(usersTable).where(eq(usersTable.id, user.userId));

    return res.json(u || { kycStatus: "none", houseDocsUploaded: false });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Failed to get KYC status" });
  }
});

// POST /api/kyc/submit — submit KYC docs (simulated; in prod would upload files)
router.post("/submit", async (req, res) => {
  try {
    const user = getUser(req);
    if (!user) return res.status(401).json({ error: "Not authenticated" });

    const { idDocUrl, addressDocUrl, selfieUrl } = req.body;
    if (!idDocUrl) return res.status(400).json({ error: "ID document is required" });

    await db.update(usersTable)
      .set({ kycStatus: "pending" } as any)
      .where(eq(usersTable.id, user.userId));

    return res.json({ kycStatus: "pending", message: "KYC submitted — awaiting admin review" });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Failed to submit KYC" });
  }
});

// POST /api/kyc/upload-house-docs — landlord uploads house ownership docs
router.post("/upload-house-docs", async (req, res) => {
  try {
    const user = getUser(req);
    if (!user) return res.status(401).json({ error: "Not authenticated" });
    if (user.role !== "landlord") return res.status(403).json({ error: "Landlord only" });

    await db.update(usersTable)
      .set({ houseDocsUploaded: true } as any)
      .where(eq(usersTable.id, user.userId));

    return res.json({ houseDocsUploaded: true, message: "House documents uploaded successfully" });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Failed to upload documents" });
  }
});

// PUT /api/kyc/:userId/review — admin approves/rejects KYC
router.put("/:userId/review", async (req, res) => {
  try {
    const user = getUser(req);
    if (!user) return res.status(401).json({ error: "Not authenticated" });
    if (user.role !== "admin") return res.status(403).json({ error: "Admin only" });

    const targetId = parseInt(req.params.userId);
    const { status } = req.body; // "approved" | "rejected"

    if (!["approved", "rejected"].includes(status)) {
      return res.status(400).json({ error: "Status must be 'approved' or 'rejected'" });
    }

    // If approved, activate verified badge if they have wallet balance
    const [target] = await db.select().from(usersTable).where(eq(usersTable.id, targetId));
    const walletBalance: number = (target as any)?.walletBalance || 0;
    const verifiedBadge = status === "approved" && walletBalance > 0;

    await db.update(usersTable)
      .set({ kycStatus: status, verifiedBadge } as any)
      .where(eq(usersTable.id, targetId));

    return res.json({ kycStatus: status, verifiedBadge, message: `KYC ${status}` });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Failed to review KYC" });
  }
});

// GET /api/kyc/pending — admin: list users with pending KYC
router.get("/pending", async (req, res) => {
  try {
    const user = getUser(req);
    if (!user) return res.status(401).json({ error: "Not authenticated" });
    if (user.role !== "admin") return res.status(403).json({ error: "Admin only" });

    const pending = await db.select({
      id: usersTable.id,
      name: usersTable.name,
      email: usersTable.email,
      role: usersTable.role,
      kycStatus: (usersTable as any).kycStatus,
      walletBalance: (usersTable as any).walletBalance,
    }).from(usersTable).where(eq((usersTable as any).kycStatus, "pending"));

    return res.json(pending);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Failed to list pending KYC" });
  }
});

export default router;
