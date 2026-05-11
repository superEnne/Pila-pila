import { Router } from "express";
import { db } from "@workspace/db";
import { barangaysTable, servicesTable, statusReportsTable } from "@workspace/db";
import { count, desc, sql } from "drizzle-orm";

const router = Router();

router.get("/summary", async (req, res) => {
  const [barangayCountRow] = await db.select({ count: count() }).from(barangaysTable);
  const [serviceCountRow] = await db.select({ count: count() }).from(servicesTable);
  const [reportCountRow] = await db.select({ count: count() }).from(statusReportsTable);

  const latestReportsPerService = db
    .selectDistinctOn([statusReportsTable.serviceId], {
      serviceId: statusReportsTable.serviceId,
      status: statusReportsTable.status,
    })
    .from(statusReportsTable)
    .orderBy(statusReportsTable.serviceId, desc(statusReportsTable.reportedAt))
    .as("latest_reports");

  const statusCounts = await db
    .select({
      status: latestReportsPerService.status,
      count: count(),
    })
    .from(latestReportsPerService)
    .groupBy(latestReportsPerService.status);

  const statusMap = new Map(statusCounts.map((r) => [r.status, Number(r.count)]));

  res.json({
    totalBarangays: Number(barangayCountRow?.count ?? 0),
    totalServices: Number(serviceCountRow?.count ?? 0),
    totalReports: Number(reportCountRow?.count ?? 0),
    onlineCount: statusMap.get("online") ?? 0,
    offlineCount: statusMap.get("offline") ?? 0,
    slowCount: statusMap.get("slow") ?? 0,
    fastCount: statusMap.get("fast") ?? 0,
    closedCount: statusMap.get("closed") ?? 0,
  });
});

router.get("/feed", async (req, res) => {
  const reports = await db
    .select({
      id: statusReportsTable.id,
      serviceId: statusReportsTable.serviceId,
      serviceName: servicesTable.name,
      barangayName: barangaysTable.name,
      barangayCity: barangaysTable.city,
      status: statusReportsTable.status,
      waitMinutes: statusReportsTable.waitMinutes,
      note: statusReportsTable.note,
      reporterName: statusReportsTable.reporterName,
      isOfficial: statusReportsTable.isOfficial,
      reportedAt: statusReportsTable.reportedAt,
    })
    .from(statusReportsTable)
    .innerJoin(servicesTable, sql`${servicesTable.id} = ${statusReportsTable.serviceId}`)
    .innerJoin(barangaysTable, sql`${barangaysTable.id} = ${servicesTable.barangayId}`)
    .orderBy(desc(statusReportsTable.reportedAt))
    .limit(30);

  const result = reports.map((r) => ({
    id: r.id,
    serviceId: r.serviceId,
    serviceName: r.serviceName,
    barangayName: r.barangayName,
    barangayCity: r.barangayCity,
    status: r.status,
    waitMinutes: r.waitMinutes ?? null,
    note: r.note ?? null,
    reporterName: r.reporterName ?? null,
    isOfficial: r.isOfficial,
    reportedAt: r.reportedAt.toISOString(),
  }));

  res.json(result);
});

export default router;
