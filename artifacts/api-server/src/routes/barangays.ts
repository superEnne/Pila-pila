import { Router } from "express";
import { db } from "@workspace/db";
import { barangaysTable, servicesTable } from "@workspace/db";
import { ListBarangaysQueryParams, CreateBarangayBody, GetBarangayParams } from "@workspace/api-zod";
import { eq, count, and, ilike, or, type SQL } from "drizzle-orm";

const router = Router();

router.get("/barangays", async (req, res) => {
  const parseResult = ListBarangaysQueryParams.safeParse(req.query);
  if (!parseResult.success) {
    res.status(400).json({ error: "Invalid query parameters" });
    return;
  }
  const { city, search, region, type } = parseResult.data;

  const conditions: SQL[] = [];
  if (city) conditions.push(ilike(barangaysTable.city, `%${city}%`));
  if (region) conditions.push(eq(barangaysTable.region, region));
  if (type) conditions.push(eq(barangaysTable.type, type));
  if (search) {
    const pattern = `%${search}%`;
    const searchExpr = or(
      ilike(barangaysTable.name, pattern),
      ilike(barangaysTable.city, pattern),
      ilike(barangaysTable.province, pattern),
      ilike(barangaysTable.region, pattern),
    );
    if (searchExpr) conditions.push(searchExpr);
  }
  const whereClause = conditions.length ? and(...conditions) : undefined;

  const filteredBarangays = await db
    .select()
    .from(barangaysTable)
    .where(whereClause);

  // Aggregate service counts only for the matched offices.
  const ids = filteredBarangays.map((b) => b.id);
  let serviceCountMap = new Map<number, number>();
  if (ids.length > 0) {
    const rows = await db
      .select({ barangayId: servicesTable.barangayId, count: count() })
      .from(servicesTable)
      .where(
        ids.length === 1
          ? eq(servicesTable.barangayId, ids[0]!)
          : or(...ids.map((id) => eq(servicesTable.barangayId, id)))
      )
      .groupBy(servicesTable.barangayId);
    serviceCountMap = new Map(rows.map((r) => [r.barangayId, Number(r.count)]));
  }

  const result = filteredBarangays.map((b) => ({
    id: b.id,
    name: b.name,
    type: b.type,
    city: b.city,
    province: b.province,
    region: b.region,
    address: b.address ?? null,
    lat: b.lat ?? null,
    lng: b.lng ?? null,
    serviceCount: serviceCountMap.get(b.id) ?? 0,
    createdAt: b.createdAt.toISOString(),
  }));

  res.json(result);
});

router.post("/barangays", async (req, res) => {
  const parseResult = CreateBarangayBody.safeParse(req.body);
  if (!parseResult.success) {
    res.status(400).json({ error: "Invalid request body" });
    return;
  }
  const data = parseResult.data;

  const [created] = await db
    .insert(barangaysTable)
    .values({
      name: data.name,
      type: data.type ?? "barangay",
      city: data.city,
      province: data.province,
      region: data.region,
      address: data.address,
      lat: data.lat,
      lng: data.lng,
    })
    .returning();

  res.status(201).json({
    id: created.id,
    name: created.name,
    type: created.type,
    city: created.city,
    province: created.province,
    region: created.region,
    address: created.address ?? null,
    lat: created.lat ?? null,
    lng: created.lng ?? null,
    serviceCount: 0,
    createdAt: created.createdAt.toISOString(),
  });
});

router.get("/barangays/:barangayId", async (req, res) => {
  const parseResult = GetBarangayParams.safeParse({ barangayId: Number(req.params.barangayId) });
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

  const [serviceRow] = await db
    .select({ count: count() })
    .from(servicesTable)
    .where(eq(servicesTable.barangayId, barangayId));

  res.json({
    id: barangay.id,
    name: barangay.name,
    type: barangay.type,
    city: barangay.city,
    province: barangay.province,
    region: barangay.region,
    address: barangay.address ?? null,
    lat: barangay.lat ?? null,
    lng: barangay.lng ?? null,
    serviceCount: Number(serviceRow?.count ?? 0),
    createdAt: barangay.createdAt.toISOString(),
  });
});

export default router;
