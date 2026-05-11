import { pgTable, serial, text, integer, timestamp, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { servicesTable } from "./services";

export const statusReportsTable = pgTable("status_reports", {
  id: serial("id").primaryKey(),
  serviceId: integer("service_id").notNull().references(() => servicesTable.id, { onDelete: "cascade" }),
  status: text("status").notNull(),
  waitMinutes: integer("wait_minutes"),
  note: text("note"),
  reporterName: text("reporter_name"),
  isOfficial: boolean("is_official").default(false).notNull(),
  reportedAt: timestamp("reported_at").defaultNow().notNull(),
});

export const insertStatusReportSchema = createInsertSchema(statusReportsTable).omit({ id: true, reportedAt: true });
export type InsertStatusReport = z.infer<typeof insertStatusReportSchema>;
export type StatusReport = typeof statusReportsTable.$inferSelect;
