import { pgTable, serial, text, real, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const barangaysTable = pgTable("barangays", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  type: text("type").notNull().default("barangay"), // 'barangay' | 'municipality'
  city: text("city").notNull(),
  province: text("province").notNull(),
  region: text("region").notNull().default("NCR"),
  address: text("address"),
  lat: real("lat"),
  lng: real("lng"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertBarangaySchema = createInsertSchema(barangaysTable).omit({ id: true, createdAt: true });
export type InsertBarangay = z.infer<typeof insertBarangaySchema>;
export type Barangay = typeof barangaysTable.$inferSelect;
