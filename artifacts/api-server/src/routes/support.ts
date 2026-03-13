import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { sql } from "drizzle-orm";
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

// GET /api/support — list tickets for current user (admin sees all)
router.get("/", async (req, res) => {
  try {
    const user = getUser(req);
    if (!user) return res.status(401).json({ error: "Not authenticated" });

    let result;
    if (user.role === "admin") {
      result = await db.execute(sql`
        SELECT st.*, u.name as user_name, u.email as user_email
        FROM support_tickets st
        JOIN users u ON st.user_id = u.id
        ORDER BY st.created_at DESC
      `);
    } else {
      result = await db.execute(sql`
        SELECT * FROM support_tickets
        WHERE user_id = ${user.userId}
        ORDER BY created_at DESC
      `);
    }

    return res.json(result.rows.map((r: any) => ({
      ...r,
      createdAt: r.created_at,
      updatedAt: r.updated_at,
      userId: r.user_id,
      assignedAdminId: r.assigned_admin_id,
    })));
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Failed to fetch tickets" });
  }
});

// POST /api/support — create a support ticket
router.post("/", async (req, res) => {
  try {
    const user = getUser(req);
    if (!user) return res.status(401).json({ error: "Not authenticated" });

    const { subject, description, category } = req.body;
    if (!subject || !description) return res.status(400).json({ error: "Subject and description required" });

    const result = await db.execute(sql`
      INSERT INTO support_tickets (user_id, subject, description, category, status)
      VALUES (${user.userId}, ${subject}, ${description}, ${category || "other"}, 'open')
      RETURNING *
    `);

    const ticket = result.rows[0] as any;
    return res.status(201).json({
      ...ticket,
      createdAt: ticket.created_at,
      updatedAt: ticket.updated_at,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Failed to create ticket" });
  }
});

// PUT /api/support/:id — admin updates ticket
router.put("/:id", async (req, res) => {
  try {
    const user = getUser(req);
    if (!user) return res.status(401).json({ error: "Not authenticated" });
    if (user.role !== "admin") return res.status(403).json({ error: "Admin only" });

    const id = parseInt(req.params.id);
    const { status, resolution, assignedAdminId } = req.body;

    const result = await db.execute(sql`
      UPDATE support_tickets
      SET
        status = COALESCE(${status || null}, status),
        resolution = COALESCE(${resolution || null}, resolution),
        assigned_admin_id = COALESCE(${assignedAdminId || null}, assigned_admin_id),
        updated_at = NOW()
      WHERE id = ${id}
      RETURNING *
    `);

    if (!result.rows.length) return res.status(404).json({ error: "Ticket not found" });
    const ticket = result.rows[0] as any;
    return res.json({ ...ticket, createdAt: ticket.created_at, updatedAt: ticket.updated_at });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Failed to update ticket" });
  }
});

export default router;
