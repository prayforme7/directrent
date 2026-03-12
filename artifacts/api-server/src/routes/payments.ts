import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { paymentsTable, usersTable, propertiesTable } from "@workspace/db/schema";
import { eq, and } from "drizzle-orm";
import jwt from "jsonwebtoken";

const router: IRouter = Router();
const JWT_SECRET = process.env.JWT_SECRET || "directrent-secret-key-change-in-prod";

const PLATFORM_COMMISSION_RATE = 0.05; // 5%
const AGENT_RENT_BONUS_RATE = 0.01;    // 1% of rent from referred landlords
const AGENT_ONBOARD_BONUS_RATE = 0.10; // 10% onboarding bonus

function getUser(req: any): { userId: number; role: string } | null {
  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith("Bearer ")) return null;
  try {
    return jwt.verify(auth.split(" ")[1], JWT_SECRET) as { userId: number; role: string };
  } catch { return null; }
}

// GET /api/payments — list payments for current user
router.get("/", async (req, res) => {
  try {
    const user = getUser(req);
    if (!user) return res.status(401).json({ error: "Not authenticated" });

    let payments;
    if (user.role === "landlord") {
      payments = await db.select().from(paymentsTable).where(eq(paymentsTable.landlordId, user.userId));
    } else if (user.role === "tenant") {
      payments = await db.select().from(paymentsTable).where(eq(paymentsTable.tenantId, user.userId));
    } else {
      payments = await db.select().from(paymentsTable);
    }

    return res.json(payments.map(p => ({ ...p, createdAt: p.createdAt?.toISOString() })));
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Failed to fetch payments" });
  }
});

// POST /api/payments/rent — create a rent payment
router.post("/rent", async (req, res) => {
  try {
    const user = getUser(req);
    if (!user) return res.status(401).json({ error: "Not authenticated" });
    const { propertyId, landlordId, amount, agentId, description } = req.body;
    if (!landlordId || !amount) return res.status(400).json({ error: "Missing required fields" });

    const commissionAmount = amount * PLATFORM_COMMISSION_RATE;
    // Agent bonus only for rent (not repayments)
    const agentBonus = agentId ? amount * AGENT_RENT_BONUS_RATE : 0;
    const netAmount = amount - commissionAmount - agentBonus;

    const [payment] = await db.insert(paymentsTable).values({
      propertyId: propertyId || null,
      tenantId: user.userId,
      landlordId,
      agentId: agentId || null,
      amount,
      commissionAmount,
      agentBonus,
      netAmount,
      type: "rent",
      status: "escrowed",
      description: description || "Monthly rent payment",
    }).returning();

    return res.status(201).json({ ...payment, createdAt: payment.createdAt?.toISOString() });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Failed to create payment" });
  }
});

// POST /api/payments/repayment — repayment logic (no agent bonus, 5% commission)
router.post("/repayment", async (req, res) => {
  try {
    const user = getUser(req);
    if (!user) return res.status(401).json({ error: "Not authenticated" });
    if (user.role !== "tenant") return res.status(403).json({ error: "Only tenants can submit repayments" });

    const { propertyId, landlordId, amount, description } = req.body;
    if (!landlordId || !amount) return res.status(400).json({ error: "Missing required fields" });

    // Repayments: 5% commission, NO agent bonus
    const commissionAmount = amount * PLATFORM_COMMISSION_RATE;
    const agentBonus = 0; // No agent bonus on repayments
    const netAmount = amount - commissionAmount;

    const [payment] = await db.insert(paymentsTable).values({
      propertyId: propertyId || null,
      tenantId: user.userId,
      landlordId,
      agentId: null, // No agent on repayments
      amount,
      commissionAmount,
      agentBonus,
      netAmount,
      type: "repayment",
      status: "escrowed",
      description: description || "Repayment",
    }).returning();

    return res.status(201).json({ ...payment, createdAt: payment.createdAt?.toISOString() });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Failed to process repayment" });
  }
});

// POST /api/payments/deposit — damage deposit to escrow
router.post("/deposit", async (req, res) => {
  try {
    const user = getUser(req);
    if (!user) return res.status(401).json({ error: "Not authenticated" });
    const { propertyId, landlordId, amount, description } = req.body;
    if (!landlordId || !amount) return res.status(400).json({ error: "Missing required fields" });

    const [payment] = await db.insert(paymentsTable).values({
      propertyId: propertyId || null,
      tenantId: user.userId,
      landlordId,
      agentId: null,
      amount,
      commissionAmount: 0,
      agentBonus: 0,
      netAmount: amount,
      type: "deposit",
      status: "escrowed",
      description: description || "Damage deposit",
    }).returning();

    return res.status(201).json({ ...payment, createdAt: payment.createdAt?.toISOString() });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Failed to create deposit" });
  }
});

// PUT /api/payments/:id/release — admin/landlord releases escrowed payment
router.put("/:id/release", async (req, res) => {
  try {
    const user = getUser(req);
    if (!user) return res.status(401).json({ error: "Not authenticated" });

    const id = parseInt(req.params.id);
    const [payment] = await db.update(paymentsTable).set({ status: "completed" }).where(eq(paymentsTable.id, id)).returning();
    if (!payment) return res.status(404).json({ error: "Payment not found" });

    return res.json({ ...payment, createdAt: payment.createdAt?.toISOString() });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Failed to release payment" });
  }
});

export default router;
