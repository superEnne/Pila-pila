import { Router } from "express";
import { db } from "@workspace/db";
import { barangaysTable, servicesTable, statusReportsTable } from "@workspace/db";
import { ListBarangayServicesParams, GetServiceParams } from "@workspace/api-zod";
import { eq, desc, count, sql } from "drizzle-orm";

const router = Router();

router.get("/barangays/:barangayId/services", async (req, res) => {
  const parseResult = ListBarangayServicesParams.safeParse({ barangayId: Number(req.params.barangayId) });
  if (!parseResult.success) {
    res.status(400).json({ error: "Invalid barangay ID" });
    return;
  }
  const { barangayId } = parseResult.data;

  const [barangay] = await db.select().from(barangaysTable).where(eq(barangaysTable.id, barangayId));
  if (!barangay) {
    res.status(404).json({ error: "Barangay not found" });
    return;
  }

  const services = await db.select().from(servicesTable).where(eq(servicesTable.barangayId, barangayId));

  const result = await Promise.all(
    services.map(async (svc) => {
      const [latestReport] = await db
        .select()
        .from(statusReportsTable)
        .where(eq(statusReportsTable.serviceId, svc.id))
        .orderBy(desc(statusReportsTable.reportedAt))
        .limit(1);

      const [reportCountRow] = await db
        .select({ count: count() })
        .from(statusReportsTable)
        .where(eq(statusReportsTable.serviceId, svc.id));

      return {
        id: svc.id,
        barangayId: svc.barangayId,
        barangayName: barangay.name,
        barangayCity: barangay.city,
        name: svc.name,
        category: svc.category,
        description: svc.description ?? null,
        operatingHours: svc.operatingHours ?? null,
        latestStatus: latestReport?.status ?? null,
        latestWaitMinutes: latestReport?.waitMinutes ?? null,
        latestReportedAt: latestReport?.reportedAt?.toISOString() ?? null,
        reportCount: Number(reportCountRow?.count ?? 0),
        createdAt: svc.createdAt.toISOString(),
      };
    })
  );

  res.json(result);
});

router.get("/services", async (req, res) => {
  const services = await db.select().from(servicesTable);

  const result = services.map((svc) => ({
    id: svc.id,
    barangayId: svc.barangayId,
    name: svc.name,
    category: svc.category,
    description: svc.description ?? null,
    operatingHours: svc.operatingHours ?? null,
    createdAt: svc.createdAt.toISOString(),
  }));

  res.json(result);
});

router.get("/services/:serviceId", async (req, res) => {
  const parseResult = GetServiceParams.safeParse({ serviceId: Number(req.params.serviceId) });
  if (!parseResult.success) {
    res.status(400).json({ error: "Invalid service ID" });
    return;
  }
  const { serviceId } = parseResult.data;

  const [svc] = await db.select().from(servicesTable).where(eq(servicesTable.id, serviceId));
  if (!svc) {
    res.status(404).json({ error: "Service not found" });
    return;
  }

  const [barangay] = await db.select().from(barangaysTable).where(eq(barangaysTable.id, svc.barangayId));

  const [latestReport] = await db
    .select()
    .from(statusReportsTable)
    .where(eq(statusReportsTable.serviceId, serviceId))
    .orderBy(desc(statusReportsTable.reportedAt))
    .limit(1);

  const [reportCountRow] = await db
    .select({ count: count() })
    .from(statusReportsTable)
    .where(eq(statusReportsTable.serviceId, serviceId));

  res.json({
    id: svc.id,
    barangayId: svc.barangayId,
    barangayName: barangay?.name ?? "",
    barangayCity: barangay?.city ?? "",
    name: svc.name,
    category: svc.category,
    description: svc.description ?? null,
    operatingHours: svc.operatingHours ?? null,
    latestStatus: latestReport?.status ?? null,
    latestWaitMinutes: latestReport?.waitMinutes ?? null,
    latestReportedAt: latestReport?.reportedAt?.toISOString() ?? null,
    reportCount: Number(reportCountRow?.count ?? 0),
    createdAt: svc.createdAt.toISOString(),
  });
});

export default router;
