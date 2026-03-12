import { pgTable, serial, integer, real, text, timestamp, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { usersTable } from "./users";
import { propertiesTable } from "./properties";

export const paymentTypeEnum = pgEnum("payment_type", ["rent", "repayment", "deposit", "refund"]);
export const paymentStatusEnum = pgEnum("payment_status", ["pending", "escrowed", "completed", "refunded"]);

export const paymentsTable = pgTable("payments", {
  id: serial("id").primaryKey(),
  propertyId: integer("property_id").references(() => propertiesTable.id),
  tenantId: integer("tenant_id").notNull().references(() => usersTable.id),
  landlordId: integer("landlord_id").notNull().references(() => usersTable.id),
  agentId: integer("agent_id").references(() => usersTable.id),
  amount: real("amount").notNull(),
  commissionAmount: real("commission_amount").notNull().default(0),
  agentBonus: real("agent_bonus").notNull().default(0),
  netAmount: real("net_amount").notNull(),
  type: paymentTypeEnum("type").notNull().default("rent"),
  status: paymentStatusEnum("status").notNull().default("pending"),
  description: text("description"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertPaymentSchema = createInsertSchema(paymentsTable).omit({ id: true, createdAt: true });
export type InsertPayment = z.infer<typeof insertPaymentSchema>;
export type Payment = typeof paymentsTable.$inferSelect;
