import { pgTable, text, serial, timestamp, integer, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const visitorPassesTable = pgTable("visitor_passes", {
  id: serial("id").primaryKey(),
  passId: text("pass_id").notNull().unique(),
  visitorName: text("visitor_name").notNull(),
  visitorMobile: text("visitor_mobile").notNull(),
  residentName: text("resident_name").notNull(),
  residentMobile: text("resident_mobile").notNull(),
  flatNumber: text("flat_number").notNull(),
  wing: text("wing").notNull().default(""),
  purpose: text("purpose").notNull(),
  vehicleNumber: text("vehicle_number"),
  numberOfVisitors: integer("number_of_visitors").notNull().default(1),
  validFrom: text("valid_from").notNull(),
  validUntil: text("valid_until").notNull(),
  status: text("status").notNull().default("Active"),
  entryTime: text("entry_time"),
  exitTime: text("exit_time"),
  guardAction: text("guard_action"),
  activityTimeline: jsonb("activity_timeline").notNull().$type<Array<{ event: string; timestamp: string; actor?: string }>>().default([]),
  createdBy: text("created_by"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertVisitorPassSchema = createInsertSchema(visitorPassesTable).omit({ id: true, createdAt: true });
export type InsertVisitorPass = z.infer<typeof insertVisitorPassSchema>;
export type VisitorPass = typeof visitorPassesTable.$inferSelect;
