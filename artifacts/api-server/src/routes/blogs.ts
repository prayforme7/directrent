import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { blogsTable, usersTable } from "@workspace/db/schema";
import { eq, desc } from "drizzle-orm";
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

// GET /api/blogs — public: list published blogs
router.get("/", async (req, res) => {
  try {
    const user = getUser(req);
    const isAdmin = user?.role === "admin";

    const blogs = await db.select({
      id: blogsTable.id,
      title: blogsTable.title,
      excerpt: blogsTable.excerpt,
      coverImage: blogsTable.coverImage,
      status: blogsTable.status,
      authorId: blogsTable.authorId,
      createdAt: blogsTable.createdAt,
      updatedAt: blogsTable.updatedAt,
      authorName: usersTable.name,
    }).from(blogsTable)
      .leftJoin(usersTable, eq(blogsTable.authorId, usersTable.id))
      .where(isAdmin ? undefined : eq(blogsTable.status, "published"))
      .orderBy(desc(blogsTable.createdAt));

    return res.json(blogs.map(b => ({ ...b, createdAt: b.createdAt?.toISOString(), updatedAt: b.updatedAt?.toISOString() })));
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Failed to fetch blogs" });
  }
});

// GET /api/blogs/:id
router.get("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const [blog] = await db.select({
      id: blogsTable.id,
      title: blogsTable.title,
      content: blogsTable.content,
      excerpt: blogsTable.excerpt,
      coverImage: blogsTable.coverImage,
      status: blogsTable.status,
      authorId: blogsTable.authorId,
      createdAt: blogsTable.createdAt,
      updatedAt: blogsTable.updatedAt,
      authorName: usersTable.name,
    }).from(blogsTable)
      .leftJoin(usersTable, eq(blogsTable.authorId, usersTable.id))
      .where(eq(blogsTable.id, id)).limit(1);

    if (!blog) return res.status(404).json({ error: "Blog not found" });
    return res.json({ ...blog, createdAt: blog.createdAt?.toISOString(), updatedAt: blog.updatedAt?.toISOString() });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Failed to fetch blog" });
  }
});

// POST /api/blogs — admin only
router.post("/", async (req, res) => {
  try {
    const user = getUser(req);
    if (!user) return res.status(401).json({ error: "Not authenticated" });
    if (user.role !== "admin") return res.status(403).json({ error: "Admin only" });

    const { title, content, excerpt, coverImage, status } = req.body;
    if (!title || !content) return res.status(400).json({ error: "Title and content required" });

    const [blog] = await db.insert(blogsTable).values({
      title,
      content,
      excerpt: excerpt || content.substring(0, 160) + "...",
      coverImage: coverImage || null,
      authorId: user.userId,
      status: status || "draft",
    }).returning();

    return res.status(201).json({ ...blog, createdAt: blog.createdAt?.toISOString(), updatedAt: blog.updatedAt?.toISOString() });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Failed to create blog" });
  }
});

// PUT /api/blogs/:id — admin only
router.put("/:id", async (req, res) => {
  try {
    const user = getUser(req);
    if (!user) return res.status(401).json({ error: "Not authenticated" });
    if (user.role !== "admin") return res.status(403).json({ error: "Admin only" });

    const id = parseInt(req.params.id);
    const { title, content, excerpt, coverImage, status } = req.body;

    const updates: any = { updatedAt: new Date() };
    if (title) updates.title = title;
    if (content) updates.content = content;
    if (excerpt !== undefined) updates.excerpt = excerpt;
    if (coverImage !== undefined) updates.coverImage = coverImage;
    if (status) updates.status = status;

    const [blog] = await db.update(blogsTable).set(updates).where(eq(blogsTable.id, id)).returning();
    if (!blog) return res.status(404).json({ error: "Blog not found" });

    return res.json({ ...blog, createdAt: blog.createdAt?.toISOString(), updatedAt: blog.updatedAt?.toISOString() });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Failed to update blog" });
  }
});

// DELETE /api/blogs/:id — admin only
router.delete("/:id", async (req, res) => {
  try {
    const user = getUser(req);
    if (!user) return res.status(401).json({ error: "Not authenticated" });
    if (user.role !== "admin") return res.status(403).json({ error: "Admin only" });

    const id = parseInt(req.params.id);
    await db.delete(blogsTable).where(eq(blogsTable.id, id));
    return res.status(204).send();
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Failed to delete blog" });
  }
});

export default router;
