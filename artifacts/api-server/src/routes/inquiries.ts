import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { inquiriesTable, propertiesTable, usersTable } from "@workspace/db/schema";
import { eq, or } from "drizzle-orm";
import jwt from "jsonwebtoken";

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

router.get("/", async (req, res) => {
  try {
    const user = getUser(req);
    if (!user) return res.status(401).json({ error: "Not authenticated" });

    const inquiries = await db.select({
      id: inquiriesTable.id,
      propertyId: inquiriesTable.propertyId,
      tenantId: inquiriesTable.tenantId,
      message: inquiriesTable.message,
      phone: inquiriesTable.phone,
      status: inquiriesTable.status,
      createdAt: inquiriesTable.createdAt,
      propertyTitle: propertiesTable.title,
      tenantName: usersTable.name,
      tenantEmail: usersTable.email,
      tenantPhone: usersTable.phone,
    }).from(inquiriesTable)
      .leftJoin(propertiesTable, eq(inquiriesTable.propertyId, propertiesTable.id))
      .leftJoin(usersTable, eq(inquiriesTable.tenantId, usersTable.id));

    const result = inquiries.filter(i => {
      if (user.role === "landlord") {
        return true;
      }
      return i.tenantId === user.userId;
    });

    return res.json(result.map(i => ({
      ...i,
      createdAt: i.createdAt?.toISOString(),
    })));
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Failed to fetch inquiries" });
  }
});

router.post("/", async (req, res) => {
  try {
    const user = getUser(req);
    if (!user) return res.status(401).json({ error: "Not authenticated" });
    const { propertyId, message, phone } = req.body;
    if (!propertyId || !message) {
      return res.status(400).json({ error: "Missing required fields" });
    }
    const [prop] = await db.select().from(propertiesTable).where(eq(propertiesTable.id, propertyId)).limit(1);
    if (!prop) return res.status(404).json({ error: "Property not found" });

    const [inquiry] = await db.insert(inquiriesTable).values({
      propertyId,
      tenantId: user.userId,
      message,
      phone: phone || null,
      status: "pending",
    }).returning();
    return res.status(201).json({ ...inquiry, createdAt: inquiry.createdAt?.toISOString() });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Failed to create inquiry" });
  }
});

router.put("/:id", async (req, res) => {
  try {
    const user = getUser(req);
    if (!user) return res.status(401).json({ error: "Not authenticated" });
    const id = parseInt(req.params.id);
    const { status } = req.body;
    if (!status) return res.status(400).json({ error: "Status required" });
    const [inquiry] = await db.update(inquiriesTable).set({ status }).where(eq(inquiriesTable.id, id)).returning();
    if (!inquiry) return res.status(404).json({ error: "Inquiry not found" });
    return res.json({ ...inquiry, createdAt: inquiry.createdAt?.toISOString() });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Failed to update inquiry" });
  }
});

export default router;
