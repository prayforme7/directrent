import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { usersTable } from "@workspace/db/schema";
import { eq } from "drizzle-orm";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

const router: IRouter = Router();

const JWT_SECRET = process.env.JWT_SECRET || "directrent-secret-key-change-in-prod";

router.post("/register", async (req, res) => {
  try {
    const { name, email, password, phone, role } = req.body;
    if (!name || !email || !password || !role) {
      return res.status(400).json({ error: "Missing required fields" });
    }
    const existing = await db.select().from(usersTable).where(eq(usersTable.email, email)).limit(1);
    if (existing.length > 0) {
      return res.status(409).json({ error: "Email already registered" });
    }
    const passwordHash = await bcrypt.hash(password, 10);
    const [user] = await db.insert(usersTable).values({
      name,
      email,
      passwordHash,
      phone: phone || null,
      role: role === "landlord" ? "landlord" : "tenant",
      isVerified: false,
      verificationStatus: "none",
    }).returning();
    const { passwordHash: _, ...safeUser } = user;
    return res.status(201).json({
      id: safeUser.id,
      name: safeUser.name,
      email: safeUser.email,
      phone: safeUser.phone,
      role: safeUser.role,
      isVerified: safeUser.isVerified,
      verificationStatus: safeUser.verificationStatus,
      bio: safeUser.bio,
      createdAt: safeUser.createdAt?.toISOString(),
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Registration failed" });
  }
});

router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: "Email and password required" });
    }
    const [user] = await db.select().from(usersTable).where(eq(usersTable.email, email)).limit(1);
    if (!user) {
      return res.status(401).json({ error: "Invalid credentials" });
    }
    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      return res.status(401).json({ error: "Invalid credentials" });
    }
    const token = jwt.sign({ userId: user.id, role: user.role }, JWT_SECRET, { expiresIn: "7d" });
    const { passwordHash: _, ...safeUser } = user;
    return res.json({
      user: {
        id: safeUser.id,
        name: safeUser.name,
        email: safeUser.email,
        phone: safeUser.phone,
        role: safeUser.role,
        isVerified: safeUser.isVerified,
        verificationStatus: safeUser.verificationStatus,
        bio: safeUser.bio,
        createdAt: safeUser.createdAt?.toISOString(),
      },
      token,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Login failed" });
  }
});

router.get("/me", async (req, res) => {
  try {
    const auth = req.headers.authorization;
    if (!auth || !auth.startsWith("Bearer ")) {
      return res.status(401).json({ error: "Not authenticated" });
    }
    const token = auth.split(" ")[1];
    const payload = jwt.verify(token, JWT_SECRET) as { userId: number };
    const [user] = await db.select().from(usersTable).where(eq(usersTable.id, payload.userId)).limit(1);
    if (!user) return res.status(404).json({ error: "User not found" });
    const { passwordHash: _, ...safeUser } = user;
    return res.json({
      id: safeUser.id,
      name: safeUser.name,
      email: safeUser.email,
      phone: safeUser.phone,
      role: safeUser.role,
      isVerified: safeUser.isVerified,
      verificationStatus: safeUser.verificationStatus,
      bio: safeUser.bio,
      createdAt: safeUser.createdAt?.toISOString(),
    });
  } catch (err) {
    return res.status(401).json({ error: "Invalid or expired token" });
  }
});

router.post("/verify-landlord", async (req, res) => {
  try {
    const auth = req.headers.authorization;
    if (!auth || !auth.startsWith("Bearer ")) {
      return res.status(401).json({ error: "Not authenticated" });
    }
    const token = auth.split(" ")[1];
    const payload = jwt.verify(token, JWT_SECRET) as { userId: number };
    const { idType, idNumber, phone, bio } = req.body;
    if (!idType || !idNumber || !phone) {
      return res.status(400).json({ error: "Missing required fields" });
    }
    const [user] = await db.update(usersTable).set({
      idType,
      idNumber,
      phone,
      bio: bio || null,
      verificationStatus: "approved",
      isVerified: true,
      role: "landlord",
    }).where(eq(usersTable.id, payload.userId)).returning();
    const { passwordHash: _, ...safeUser } = user;
    return res.json({
      id: safeUser.id,
      name: safeUser.name,
      email: safeUser.email,
      phone: safeUser.phone,
      role: safeUser.role,
      isVerified: safeUser.isVerified,
      verificationStatus: safeUser.verificationStatus,
      bio: safeUser.bio,
      createdAt: safeUser.createdAt?.toISOString(),
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Verification failed" });
  }
});

router.get("/landlords", async (_req, res) => {
  try {
    const landlords = await db.select({
      id: usersTable.id,
      name: usersTable.name,
      email: usersTable.email,
      phone: usersTable.phone,
      bio: usersTable.bio,
      isVerified: usersTable.isVerified,
      createdAt: usersTable.createdAt,
    }).from(usersTable).where(eq(usersTable.role, "landlord"));
    return res.json(landlords.map(l => ({
      ...l,
      totalListings: 0,
      createdAt: l.createdAt?.toISOString(),
    })));
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Failed to fetch landlords" });
  }
});

export default router;
