import { db, barangaysTable, servicesTable, statusReportsTable } from "@workspace/db";

type Muni = { name: string; province: string };
type RegionDef = { code: string; name: string; munis: Muni[] };

// 17 PH regions × 5 municipalities each
const REGIONS: RegionDef[] = [
  {
    code: "NCR", name: "National Capital Region", munis: [
      { name: "Manila", province: "Metro Manila" },
      { name: "Quezon City", province: "Metro Manila" },
      { name: "Makati", province: "Metro Manila" },
      { name: "Pasig", province: "Metro Manila" },
      { name: "Taguig", province: "Metro Manila" },
    ],
  },
  {
    code: "CAR", name: "Cordillera Administrative Region", munis: [
      { name: "Baguio", province: "Benguet" },
      { name: "La Trinidad", province: "Benguet" },
      { name: "Tabuk", province: "Kalinga" },
      { name: "Bangued", province: "Abra" },
      { name: "Lagawe", province: "Ifugao" },
    ],
  },
  {
    code: "Region I", name: "Ilocos Region", munis: [
      { name: "Vigan", province: "Ilocos Sur" },
      { name: "Laoag", province: "Ilocos Norte" },
      { name: "San Fernando", province: "La Union" },
      { name: "Batac", province: "Ilocos Norte" },
      { name: "Candon", province: "Ilocos Sur" },
    ],
  },
  {
    code: "Region II", name: "Cagayan Valley", munis: [
      { name: "Tuguegarao", province: "Cagayan" },
      { name: "Ilagan", province: "Isabela" },
      { name: "Bayombong", province: "Nueva Vizcaya" },
      { name: "Cauayan", province: "Isabela" },
      { name: "Aparri", province: "Cagayan" },
    ],
  },
  {
    code: "Region III", name: "Central Luzon", munis: [
      { name: "Malolos", province: "Bulacan" },
      { name: "San Fernando", province: "Pampanga" },
      { name: "Tarlac City", province: "Tarlac" },
      { name: "Cabanatuan", province: "Nueva Ecija" },
      { name: "Olongapo", province: "Zambales" },
    ],
  },
  {
    code: "Region IV-A", name: "CALABARZON", munis: [
      { name: "Calamba", province: "Laguna" },
      { name: "Antipolo", province: "Rizal" },
      { name: "Lucena", province: "Quezon" },
      { name: "Batangas City", province: "Batangas" },
      { name: "Tagaytay", province: "Cavite" },
    ],
  },
  {
    code: "Region IV-B", name: "MIMAROPA", munis: [
      { name: "Calapan", province: "Oriental Mindoro" },
      { name: "Puerto Princesa", province: "Palawan" },
      { name: "Boac", province: "Marinduque" },
      { name: "San Jose", province: "Occidental Mindoro" },
      { name: "Romblon", province: "Romblon" },
    ],
  },
  {
    code: "Region V", name: "Bicol Region", munis: [
      { name: "Legazpi", province: "Albay" },
      { name: "Naga", province: "Camarines Sur" },
      { name: "Sorsogon City", province: "Sorsogon" },
      { name: "Daet", province: "Camarines Norte" },
      { name: "Masbate City", province: "Masbate" },
    ],
  },
  {
    code: "Region VI", name: "Western Visayas", munis: [
      { name: "Iloilo City", province: "Iloilo" },
      { name: "Bacolod", province: "Negros Occidental" },
      { name: "Roxas", province: "Capiz" },
      { name: "Kalibo", province: "Aklan" },
      { name: "San Jose de Buenavista", province: "Antique" },
    ],
  },
  {
    code: "Region VII", name: "Central Visayas", munis: [
      { name: "Cebu City", province: "Cebu" },
      { name: "Tagbilaran", province: "Bohol" },
      { name: "Dumaguete", province: "Negros Oriental" },
      { name: "Mandaue", province: "Cebu" },
      { name: "Lapu-Lapu", province: "Cebu" },
    ],
  },
  {
    code: "Region VIII", name: "Eastern Visayas", munis: [
      { name: "Tacloban", province: "Leyte" },
      { name: "Catbalogan", province: "Samar" },
      { name: "Borongan", province: "Eastern Samar" },
      { name: "Maasin", province: "Southern Leyte" },
      { name: "Calbayog", province: "Samar" },
    ],
  },
  {
    code: "Region IX", name: "Zamboanga Peninsula", munis: [
      { name: "Zamboanga City", province: "Zamboanga del Sur" },
      { name: "Pagadian", province: "Zamboanga del Sur" },
      { name: "Dipolog", province: "Zamboanga del Norte" },
      { name: "Isabela City", province: "Basilan" },
      { name: "Ipil", province: "Zamboanga Sibugay" },
    ],
  },
  {
    code: "Region X", name: "Northern Mindanao", munis: [
      { name: "Cagayan de Oro", province: "Misamis Oriental" },
      { name: "Iligan", province: "Lanao del Norte" },
      { name: "Malaybalay", province: "Bukidnon" },
      { name: "Oroquieta", province: "Misamis Occidental" },
      { name: "Gingoog", province: "Misamis Oriental" },
    ],
  },
  {
    code: "Region XI", name: "Davao Region", munis: [
      { name: "Davao City", province: "Davao del Sur" },
      { name: "Tagum", province: "Davao del Norte" },
      { name: "Mati", province: "Davao Oriental" },
      { name: "Digos", province: "Davao del Sur" },
      { name: "Panabo", province: "Davao del Norte" },
    ],
  },
  {
    code: "Region XII", name: "SOCCSKSARGEN", munis: [
      { name: "Koronadal", province: "South Cotabato" },
      { name: "General Santos", province: "South Cotabato" },
      { name: "Polomolok", province: "South Cotabato" },
      { name: "Kidapawan", province: "North Cotabato" },
      { name: "Tacurong", province: "Sultan Kudarat" },
    ],
  },
  {
    code: "Region XIII", name: "Caraga", munis: [
      { name: "Butuan", province: "Agusan del Norte" },
      { name: "Surigao City", province: "Surigao del Norte" },
      { name: "Bislig", province: "Surigao del Sur" },
      { name: "Tandag", province: "Surigao del Sur" },
      { name: "Cabadbaran", province: "Agusan del Norte" },
    ],
  },
  {
    code: "BARMM", name: "Bangsamoro", munis: [
      { name: "Cotabato City", province: "Maguindanao del Norte" },
      { name: "Marawi", province: "Lanao del Sur" },
      { name: "Lamitan", province: "Basilan" },
      { name: "Jolo", province: "Sulu" },
      { name: "Bongao", province: "Tawi-Tawi" },
    ],
  },
];

// Two example barangay names per municipality (rotated)
const BRGY_NAMES = [
  "San Isidro", "Poblacion", "San Roque", "Bagong Silang", "Sta. Cruz",
  "San Antonio", "Sto. Niño", "Mabini", "Rizal", "Bonifacio",
];

const MUNI_SERVICES = [
  { name: "Mayor's Permit", category: "permit", description: "Business/operational permit issuance.", operatingHours: "Mon–Fri, 8:00 AM – 5:00 PM" },
  { name: "Business Registration", category: "registration", description: "New & renewal business registration.", operatingHours: "Mon–Fri, 8:00 AM – 4:00 PM" },
  { name: "Real Property Tax", category: "payment", description: "RPT payment & assessment.", operatingHours: "Mon–Fri, 8:00 AM – 5:00 PM" },
  { name: "Civil Registry", category: "certificate", description: "Birth, marriage, death certificates.", operatingHours: "Mon–Fri, 8:00 AM – 5:00 PM" },
  { name: "Building Permit", category: "permit", description: "Construction & renovation permits.", operatingHours: "Mon–Fri, 9:00 AM – 4:00 PM" },
];

const BRGY_SERVICES = [
  { name: "Barangay Clearance", category: "clearance", description: "Required for jobs, IDs, and government transactions.", operatingHours: "Mon–Fri, 8:00 AM – 5:00 PM" },
  { name: "Barangay ID", category: "id", description: "Official barangay identification card.", operatingHours: "Mon–Fri, 9:00 AM – 4:00 PM" },
  { name: "Indigency Certificate", category: "certificate", description: "Proof of indigent status for assistance.", operatingHours: "Mon–Fri, 8:00 AM – 5:00 PM" },
  { name: "Cedula (Community Tax)", category: "payment", description: "Community tax certificate issuance.", operatingHours: "Mon–Fri, 8:00 AM – 5:00 PM" },
  { name: "Certificate of Residency", category: "certificate", description: "Proof of residency in the barangay.", operatingHours: "Mon–Fri, 8:00 AM – 5:00 PM" },
];

const STATUSES = ["fast", "online", "slow", "offline", "closed"] as const;
const REPORTERS = ["Juan D.", "Maria S.", "Carlo P.", "Andrea R.", "Mark L.", "Anonymous", "Liza C.", "Paolo M.", "Grace V."];
const NOTES = [
  "Mabilis ang pila kanina!", "Maraming tao, prepare to wait.",
  "Smooth processing today.", "Closed for lunch break.",
  "System down, try later.", "Walang masyadong tao.",
  "Friendly staff today.", "Bring extra IDs!", null, null, null,
];

function pick<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)]!;
}
function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}

async function main() {
  // Safety guards — this script wipes data, so it must be opted-in explicitly.
  if (process.env.ALLOW_DESTRUCTIVE_SEED !== "true") {
    console.error("❌ Refusing to run: this script wipes barangays/services/status_reports.");
    console.error("   Re-run with: ALLOW_DESTRUCTIVE_SEED=true pnpm --filter @workspace/scripts run seed");
    process.exit(1);
  }
  if (process.env.NODE_ENV === "production") {
    console.error("❌ Refusing to run in production (NODE_ENV=production).");
    process.exit(1);
  }
  const url = process.env.DATABASE_URL ?? "";
  if (/\bprod(uction)?\b/i.test(url)) {
    console.error("❌ DATABASE_URL appears to point to a production database. Aborting.");
    process.exit(1);
  }

  console.log("🌱 Wiping existing data...");
  await db.delete(statusReportsTable);
  await db.delete(servicesTable);
  await db.delete(barangaysTable);

  console.log("🏛️  Inserting municipalities and barangays...");
  const officeRows: { name: string; type: string; city: string; province: string; region: string; address: string | null }[] = [];

  for (const region of REGIONS) {
    for (const m of region.munis) {
      // Municipal hall
      officeRows.push({
        name: `${m.name} City/Municipal Hall`,
        type: "municipality",
        city: m.name,
        province: m.province,
        region: region.code,
        address: `Municipal Hall, ${m.name}, ${m.province}`,
      });
      // Two barangays under it
      const brgys = shuffle([...BRGY_NAMES]).slice(0, 2);
      for (const b of brgys) {
        officeRows.push({
          name: `Barangay ${b}`,
          type: "barangay",
          city: m.name,
          province: m.province,
          region: region.code,
          address: `Brgy. ${b}, ${m.name}, ${m.province}`,
        });
      }
    }
  }

  const insertedOffices = await db.insert(barangaysTable).values(officeRows).returning();
  console.log(`✅ ${insertedOffices.length} offices inserted.`);

  console.log("📋 Inserting services...");
  const serviceRows: { barangayId: number; name: string; category: string; description: string | null; operatingHours: string | null }[] = [];
  for (const office of insertedOffices) {
    const pool = office.type === "municipality" ? MUNI_SERVICES : BRGY_SERVICES;
    const picked = shuffle([...pool]).slice(0, 3 + Math.floor(Math.random() * 2)); // 3 or 4
    for (const s of picked) {
      serviceRows.push({
        barangayId: office.id,
        name: s.name,
        category: s.category,
        description: s.description,
        operatingHours: s.operatingHours,
      });
    }
  }
  const insertedServices = await db.insert(servicesTable).values(serviceRows).returning();
  console.log(`✅ ${insertedServices.length} services inserted.`);

  console.log("📡 Generating status reports...");
  const reportRows: { serviceId: number; status: string; waitMinutes: number | null; note: string | null; reporterName: string | null; reportedAt: Date }[] = [];
  const now = Date.now();
  // ~30% of services get reports
  const reportingServices = shuffle(insertedServices).slice(0, Math.floor(insertedServices.length * 0.35));
  for (const svc of reportingServices) {
    const numReports = 1 + Math.floor(Math.random() * 3);
    for (let i = 0; i < numReports; i++) {
      const status = pick(STATUSES);
      const waitMinutes = status === "closed" || status === "offline" ? null : Math.floor(5 + Math.random() * 90);
      const ageMs = Math.floor(Math.random() * 1000 * 60 * 60 * 24 * 3); // last 3 days
      reportRows.push({
        serviceId: svc.id,
        status,
        waitMinutes,
        note: pick(NOTES),
        reporterName: pick(REPORTERS),
        reportedAt: new Date(now - ageMs),
      });
    }
  }
  await db.insert(statusReportsTable).values(reportRows);
  console.log(`✅ ${reportRows.length} status reports inserted.`);

  console.log("🎉 Seed complete!");
  process.exit(0);
}

main().catch((err) => {
  console.error("❌ Seed failed:", err);
  process.exit(1);
});
