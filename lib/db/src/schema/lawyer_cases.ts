import { pgTable, serial, integer, text, timestamp, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { usersTable } from "./users";
import { propertiesTable } from "./properties";

export const caseTypeEnum = pgEnum("case_type", ["dispute", "damage", "flagged_landlord", "other"]);
export const caseStatusEnum = pgEnum("case_status", ["open", "assigned", "resolved", "closed"]);

export const lawyerCasesTable = pgTable("lawyer_cases", {
  id: serial("id").primaryKey(),
  lawyerId: integer("lawyer_id").references(() => usersTable.id),
  caseType: caseTypeEnum("case_type").notNull().default("dispute"),
  propertyId: integer("property_id").references(() => propertiesTable.id),
  landlordId: integer("landlord_id").references(() => usersTable.id),
  tenantId: integer("tenant_id").references(() => usersTable.id),
  status: caseStatusEnum("status").notNull().default("open"),
  title: text("title").notNull(),
  description: text("description"),
  notes: text("notes"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const insertLawyerCaseSchema = createInsertSchema(lawyerCasesTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertLawyerCase = z.infer<typeof insertLawyerCaseSchema>;
export type LawyerCase = typeof lawyerCasesTable.$inferSelect;
