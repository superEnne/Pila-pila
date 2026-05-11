// Visual config for PH regions — used in directory filtering & region cards
export const PH_REGIONS = [
  { code: "NCR", name: "National Capital Region", group: "Luzon", color: "#0038a8" },
  { code: "CAR", name: "Cordillera Administrative Region", group: "Luzon", color: "#0d3b66" },
  { code: "Region I", name: "Ilocos Region", group: "Luzon", color: "#1e4d8a" },
  { code: "Region II", name: "Cagayan Valley", group: "Luzon", color: "#2c5e9b" },
  { code: "Region III", name: "Central Luzon", group: "Luzon", color: "#1e6091" },
  { code: "Region IV-A", name: "CALABARZON", group: "Luzon", color: "#0070b5" },
  { code: "Region IV-B", name: "MIMAROPA", group: "Luzon", color: "#1480c4" },
  { code: "Region V", name: "Bicol Region", group: "Luzon", color: "#2c7da0" },
  { code: "Region VI", name: "Western Visayas", group: "Visayas", color: "#fcd116" },
  { code: "Region VII", name: "Central Visayas", group: "Visayas", color: "#e6b800" },
  { code: "Region VIII", name: "Eastern Visayas", group: "Visayas", color: "#d4a017" },
  { code: "Region IX", name: "Zamboanga Peninsula", group: "Mindanao", color: "#ce1126" },
  { code: "Region X", name: "Northern Mindanao", group: "Mindanao", color: "#a8101f" },
  { code: "Region XI", name: "Davao Region", group: "Mindanao", color: "#b91c1c" },
  { code: "Region XII", name: "SOCCSKSARGEN", group: "Mindanao", color: "#dc2626" },
  { code: "Region XIII", name: "Caraga", group: "Mindanao", color: "#9b1c1c" },
  { code: "BARMM", name: "Bangsamoro", group: "Mindanao", color: "#7a0d18" },
] as const;

export const REGION_GROUPS = ["Luzon", "Visayas", "Mindanao"] as const;

export function regionMeta(code: string) {
  return PH_REGIONS.find((r) => r.code === code);
}
