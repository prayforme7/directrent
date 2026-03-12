import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { propertiesTable, usersTable } from "@workspace/db/schema";
import { eq, and, gte, lte, sql } from "drizzle-orm";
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
    const { city, minPrice, maxPrice, bedrooms, propertyType, page = "1", limit = "12" } = req.query as Record<string, string>;
    const conditions: any[] = [eq(propertiesTable.available, true)];
    if (city) conditions.push(sql`lower(${propertiesTable.city}) like ${`%${city.toLowerCase()}%`}`);
    if (minPrice) conditions.push(gte(propertiesTable.rentPrice, parseFloat(minPrice)));
    if (maxPrice) conditions.push(lte(propertiesTable.rentPrice, parseFloat(maxPrice)));
    if (bedrooms) conditions.push(eq(propertiesTable.bedrooms, parseInt(bedrooms)));
    if (propertyType) conditions.push(eq(propertiesTable.propertyType, propertyType as any));

    const pageNum = parseInt(page) || 1;
    const limitNum = Math.min(parseInt(limit) || 12, 50);
    const offset = (pageNum - 1) * limitNum;

    const where = conditions.length > 0 ? and(...conditions) : undefined;
    const props = await db.select({
      id: propertiesTable.id,
      title: propertiesTable.title,
      description: propertiesTable.description,
      address: propertiesTable.address,
      city: propertiesTable.city,
      state: propertiesTable.state,
      zipCode: propertiesTable.zipCode,
      rentPrice: propertiesTable.rentPrice,
      bedrooms: propertiesTable.bedrooms,
      bathrooms: propertiesTable.bathrooms,
      squareFeet: propertiesTable.squareFeet,
      propertyType: propertiesTable.propertyType,
      amenities: propertiesTable.amenities,
      images: propertiesTable.images,
      available: propertiesTable.available,
      availableFrom: propertiesTable.availableFrom,
      landlordId: propertiesTable.landlordId,
      createdAt: propertiesTable.createdAt,
      landlordName: usersTable.name,
      landlordPhone: usersTable.phone,
    }).from(propertiesTable)
      .leftJoin(usersTable, eq(propertiesTable.landlordId, usersTable.id))
      .where(where)
      .limit(limitNum)
      .offset(offset);

    const [{ count }] = await db.select({ count: sql<number>`count(*)` })
      .from(propertiesTable).where(where);
    const total = Number(count);

    return res.json({
      properties: props.map(p => ({
        ...p,
        createdAt: p.createdAt?.toISOString(),
      })),
      total,
      page: pageNum,
      totalPages: Math.ceil(total / limitNum),
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Failed to fetch properties" });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const [prop] = await db.select({
      id: propertiesTable.id,
      title: propertiesTable.title,
      description: propertiesTable.description,
      address: propertiesTable.address,
      city: propertiesTable.city,
      state: propertiesTable.state,
      zipCode: propertiesTable.zipCode,
      rentPrice: propertiesTable.rentPrice,
      bedrooms: propertiesTable.bedrooms,
      bathrooms: propertiesTable.bathrooms,
      squareFeet: propertiesTable.squareFeet,
      propertyType: propertiesTable.propertyType,
      amenities: propertiesTable.amenities,
      images: propertiesTable.images,
      available: propertiesTable.available,
      availableFrom: propertiesTable.availableFrom,
      landlordId: propertiesTable.landlordId,
      createdAt: propertiesTable.createdAt,
      landlordName: usersTable.name,
      landlordPhone: usersTable.phone,
    }).from(propertiesTable)
      .leftJoin(usersTable, eq(propertiesTable.landlordId, usersTable.id))
      .where(eq(propertiesTable.id, id)).limit(1);

    if (!prop) return res.status(404).json({ error: "Property not found" });

    const landlord = await db.select({
      id: usersTable.id,
      name: usersTable.name,
      email: usersTable.email,
      phone: usersTable.phone,
      bio: usersTable.bio,
      isVerified: usersTable.isVerified,
      createdAt: usersTable.createdAt,
    }).from(usersTable).where(eq(usersTable.id, prop.landlordId)).limit(1);

    return res.json({
      ...prop,
      createdAt: prop.createdAt?.toISOString(),
      landlord: landlord[0] ? { ...landlord[0], totalListings: 0, createdAt: landlord[0].createdAt?.toISOString() } : undefined,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Failed to fetch property" });
  }
});

router.post("/", async (req, res) => {
  try {
    const user = getUser(req);
    if (!user) return res.status(401).json({ error: "Not authenticated" });
    const [landlord] = await db.select().from(usersTable).where(eq(usersTable.id, user.userId)).limit(1);
    if (!landlord || !landlord.isVerified || landlord.role !== "landlord") {
      return res.status(403).json({ error: "Only verified landlords can list properties" });
    }
    const { title, description, address, city, state, zipCode, rentPrice, bedrooms, bathrooms, squareFeet, propertyType, amenities, images, availableFrom } = req.body;
    if (!title || !address || !city || !state || !rentPrice || !bedrooms || !bathrooms || !propertyType) {
      return res.status(400).json({ error: "Missing required fields" });
    }
    const [prop] = await db.insert(propertiesTable).values({
      title, description, address, city, state, zipCode, rentPrice, bedrooms, bathrooms, squareFeet,
      propertyType, amenities: amenities || [], images: images || [], availableFrom,
      landlordId: user.userId,
    }).returning();
    return res.status(201).json({ ...prop, createdAt: prop.createdAt?.toISOString() });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Failed to create property" });
  }
});

router.put("/:id", async (req, res) => {
  try {
    const user = getUser(req);
    if (!user) return res.status(401).json({ error: "Not authenticated" });
    const id = parseInt(req.params.id);
    const [existing] = await db.select().from(propertiesTable).where(eq(propertiesTable.id, id)).limit(1);
    if (!existing) return res.status(404).json({ error: "Property not found" });
    if (existing.landlordId !== user.userId) return res.status(403).json({ error: "Forbidden" });
    const { title, description, rentPrice, available, amenities, images } = req.body;
    const updates: any = {};
    if (title !== undefined) updates.title = title;
    if (description !== undefined) updates.description = description;
    if (rentPrice !== undefined) updates.rentPrice = rentPrice;
    if (available !== undefined) updates.available = available;
    if (amenities !== undefined) updates.amenities = amenities;
    if (images !== undefined) updates.images = images;
    const [prop] = await db.update(propertiesTable).set(updates).where(eq(propertiesTable.id, id)).returning();
    return res.json({ ...prop, createdAt: prop.createdAt?.toISOString() });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Failed to update property" });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const user = getUser(req);
    if (!user) return res.status(401).json({ error: "Not authenticated" });
    const id = parseInt(req.params.id);
    const [existing] = await db.select().from(propertiesTable).where(eq(propertiesTable.id, id)).limit(1);
    if (!existing) return res.status(404).json({ error: "Property not found" });
    if (existing.landlordId !== user.userId) return res.status(403).json({ error: "Forbidden" });
    await db.delete(propertiesTable).where(eq(propertiesTable.id, id));
    return res.status(204).send();
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Failed to delete property" });
  }
});

export default router;
