import { Router } from "express";
import { db } from "@workspace/db";
import { barangaysTable, servicesTable, statusReportsTable } from "@workspace/db";
import { ListServiceReportsParams, SubmitReportParams, SubmitReportBody } from "@workspace/api-zod";
import { eq, desc } from "drizzle-orm";

const router = Router();

router.get("/services/:serviceId/reports", async (req, res) => {
  const parseResult = ListServiceReportsParams.safeParse({ serviceId: Number(req.params.serviceId) });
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

  const reports = await db
    .select()
    .from(statusReportsTable)
    .where(eq(statusReportsTable.serviceId, serviceId))
    .orderBy(desc(statusReportsTable.reportedAt))
    .limit(50);

  const result = reports.map((r) => ({
    id: r.id,
    serviceId: r.serviceId,
    serviceName: svc.name,
    barangayName: barangay?.name ?? "",
    status: r.status,
    waitMinutes: r.waitMinutes ?? null,
    note: r.note ?? null,
    reporterName: r.reporterName ?? null,
    isOfficial: r.isOfficial,
    reportedAt: r.reportedAt.toISOString(),
  }));

  res.json(result);
});

router.post("/services/:serviceId/reports", async (req, res) => {
  const paramsResult = SubmitReportParams.safeParse({ serviceId: Number(req.params.serviceId) });
  if (!paramsResult.success) {
    res.status(400).json({ error: "Invalid service ID" });
    return;
  }
  const { serviceId } = paramsResult.data;

  const bodyResult = SubmitReportBody.safeParse(req.body);
  if (!bodyResult.success) {
    res.status(400).json({ error: "Invalid request body" });
    return;
  }
  const body = bodyResult.data;

  const [svc] = await db.select().from(servicesTable).where(eq(servicesTable.id, serviceId));
  if (!svc) {
    res.status(404).json({ error: "Service not found" });
    return;
  }

  const [barangay] = await db.select().from(barangaysTable).where(eq(barangaysTable.id, svc.barangayId));

  // Officials may only submit reports for services at their assigned office.
  let isOfficial = false;
  if (body.isOfficial) {
    if (!body.officialBarangayId) {
      res.status(400).json({ error: "officialBarangayId is required when isOfficial=true" });
      return;
    }
    if (body.officialBarangayId !== svc.barangayId) {
      res.status(403).json({ error: "You can only submit official reports for your assigned office." });
      return;
    }
    isOfficial = true;
  }

  const [created] = await db
    .insert(statusReportsTable)
    .values({
      serviceId,
      status: body.status,
      waitMinutes: body.waitMinutes ?? null,
      note: body.note ?? null,
      reporterName: body.reporterName ?? null,
      isOfficial,
    })
    .returning();

  res.status(201).json({
    id: created.id,
    serviceId: created.serviceId,
    serviceName: svc.name,
    barangayName: barangay?.name ?? "",
    status: created.status,
    waitMinutes: created.waitMinutes ?? null,
    note: created.note ?? null,
    reporterName: created.reporterName ?? null,
    isOfficial: created.isOfficial,
    reportedAt: created.reportedAt.toISOString(),
  });
});

export default router;
