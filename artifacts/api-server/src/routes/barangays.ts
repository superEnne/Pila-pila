import { Router } from "express";
import { db } from "@workspace/db";
import { barangaysTable, servicesTable } from "@workspace/db";
import { ListBarangaysQueryParams, CreateBarangayBody, GetBarangayParams } from "@workspace/api-zod";
import { eq, ilike, count, or } from "drizzle-orm";

const router = Router();

router.get("/barangays", async (req, res) => {
  const parseResult = ListBarangaysQueryParams.safeParse(req.query);
  if (!parseResult.success) {
    res.status(400).json({ error: "Invalid query parameters" });
    return;
  }
  const { city, search } = parseResult.data;

  const barangaysList = await db.select().from(barangaysTable);

  const filteredBarangays = barangaysList.filter((b) => {
    if (city && !b.city.toLowerCase().includes(city.toLowerCase())) return false;
    if (search) {
      const s = search.toLowerCase();
      if (!b.name.toLowerCase().includes(s) && !b.city.toLowerCase().includes(s) && !b.province.toLowerCase().includes(s)) return false;
    }
    return true;
  });

  const servicesCountRows = await db
    .select({ barangayId: servicesTable.barangayId, count: count() })
    .from(servicesTable)
    .groupBy(servicesTable.barangayId);

  const serviceCountMap = new Map(servicesCountRows.map((r) => [r.barangayId, Number(r.count)]));

  const result = filteredBarangays.map((b) => ({
    id: b.id,
    name: b.name,
    city: b.city,
    province: b.province,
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
      city: data.city,
      province: data.province,
      address: data.address,
      lat: data.lat,
      lng: data.lng,
    })
    .returning();

  res.status(201).json({
    id: created.id,
    name: created.name,
    city: created.city,
    province: created.province,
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
    city: barangay.city,
    province: barangay.province,
    address: barangay.address ?? null,
    lat: barangay.lat ?? null,
    lng: barangay.lng ?? null,
    serviceCount: Number(serviceRow?.count ?? 0),
    createdAt: barangay.createdAt.toISOString(),
  });
});

export default router;
