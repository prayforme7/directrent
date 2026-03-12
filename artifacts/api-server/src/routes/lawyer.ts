import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { lawyerCasesTable, usersTable } from "@workspace/db/schema";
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

// GET /api/lawyer/cases — get cases assigned to this lawyer (or all for admin)
router.get("/cases", async (req, res) => {
  try {
    const user = getUser(req);
    if (!user) return res.status(401).json({ error: "Not authenticated" });

    let cases;
    if (user.role === "admin") {
      cases = await db.select().from(lawyerCasesTable);
    } else if (user.role === "lawyer") {
      cases = await db.select().from(lawyerCasesTable).where(eq(lawyerCasesTable.lawyerId, user.userId));
    } else {
      return res.status(403).json({ error: "Access denied" });
    }

    return res.json(cases.map(c => ({ ...c, createdAt: c.createdAt?.toISOString(), updatedAt: c.updatedAt?.toISOString() })));
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Failed to fetch cases" });
  }
});

// POST /api/lawyer/cases — admin creates a new case
router.post("/cases", async (req, res) => {
  try {
    const user = getUser(req);
    if (!user) return res.status(401).json({ error: "Not authenticated" });
    if (user.role !== "admin") return res.status(403).json({ error: "Admin only" });

    const { title, description, caseType, lawyerId, propertyId, landlordId, tenantId } = req.body;
    if (!title || !caseType) return res.status(400).json({ error: "Title and case type required" });

    const [newCase] = await db.insert(lawyerCasesTable).values({
      title,
      description: description || null,
      caseType,
      lawyerId: lawyerId || null,
      propertyId: propertyId || null,
      landlordId: landlordId || null,
      tenantId: tenantId || null,
      status: lawyerId ? "assigned" : "open",
    }).returning();

    return res.status(201).json({ ...newCase, createdAt: newCase.createdAt?.toISOString(), updatedAt: newCase.updatedAt?.toISOString() });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Failed to create case" });
  }
});

// PUT /api/lawyer/cases/:id — lawyer or admin updates a case
router.put("/cases/:id", async (req, res) => {
  try {
    const user = getUser(req);
    if (!user) return res.status(401).json({ error: "Not authenticated" });
    if (!["lawyer", "admin"].includes(user.role)) return res.status(403).json({ error: "Access denied" });

    const id = parseInt(req.params.id);
    const { status, notes, lawyerId } = req.body;

    const updates: any = { updatedAt: new Date() };
    if (status) updates.status = status;
    if (notes !== undefined) updates.notes = notes;
    if (lawyerId !== undefined && user.role === "admin") updates.lawyerId = lawyerId;

    const [updated] = await db.update(lawyerCasesTable).set(updates).where(eq(lawyerCasesTable.id, id)).returning();
    if (!updated) return res.status(404).json({ error: "Case not found" });

    return res.json({ ...updated, createdAt: updated.createdAt?.toISOString(), updatedAt: updated.updatedAt?.toISOString() });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Failed to update case" });
  }
});

// GET /api/lawyer/lawyers — list all lawyers (admin)
router.get("/lawyers", async (req, res) => {
  try {
    const user = getUser(req);
    if (!user) return res.status(401).json({ error: "Not authenticated" });

    const lawyers = await db.select({
      id: usersTable.id,
      name: usersTable.name,
      email: usersTable.email,
      phone: usersTable.phone,
      bio: usersTable.bio,
      isVerified: usersTable.isVerified,
      createdAt: usersTable.createdAt,
    }).from(usersTable).where(eq(usersTable.role, "lawyer" as any));

    return res.json(lawyers.map(l => ({ ...l, createdAt: l.createdAt?.toISOString() })));
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Failed to fetch lawyers" });
  }
});

export default router;
