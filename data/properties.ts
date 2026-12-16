import { ProjectUnit, Property } from "./types";
import { daysAgo, daysFromNow } from "./org";

function buildUnits(
  prefix: string,
  towers: string[],
  floors: number,
  unitsPerFloor: number,
  basePrice: number,
  seedOffset: number,
  bhkPool: string[] = ["1 BHK", "2 BHK", "2 BHK", "3 BHK"]
): ProjectUnit[] {
  const units: ProjectUnit[] = [];
  for (const tower of towers) {
    for (let f = 1; f <= floors; f++) {
      for (let u = 1; u <= unitsPerFloor; u++) {
        const idx = (f * 7 + u + seedOffset) % 11;
        const status: ProjectUnit["status"] =
          idx === 0 || idx === 4
            ? "sold"
            : idx === 2 || idx === 7
            ? "booked"
            : idx === 5
            ? "hold"
            : "available";
        const bhk = bhkPool[(u - 1) % bhkPool.length];
        const area = bhk === "3 BHK" ? 1140 : bhk === "1 BHK" ? 485 : 785;
        const priceDelta =
          bhk === "3 BHK" ? 4_500_000 : bhk === "1 BHK" ? -3_200_000 : 0;
        const unitNumber = `${tower}-${f}0${u}`;
        units.push({
          id: `${prefix}-${unitNumber}`,
          unitNumber,
          tower,
          floor: f,
          bhk,
          areaSqFt: area,
          priceInr: Math.max(4_500_000, basePrice + f * 150_000 + priceDelta),
          status,
          ...(status === "hold"
            ? {
                holdLeadId: `LD-${1004 + ((f + u) % 12)}`,
                holdExpiresAt:
                  f % 2 === 0 ? daysFromNow(0, 19) : daysFromNow(2, 18),
              }
            : {}),
        });
      }
    }
  }
  return units;
}

const PALETTES: [string, string][] = [
  ["#0F203D", "#C89D3B"],
  ["#122742", "#D4AF37"],
  ["#192338", "#B38A2E"],
  ["#0D2430", "#CCA449"],
  ["#1D2944", "#E2BE67"],
];

export const PROPERTIES: Property[] = [
  {
    id: "PR-101",
    title: "Crestline Aurelia — Powai Lakefront",
    type: "project",
    developer: "Crestline Realty Group",
    city: "Mumbai",
    locality: "Powai",
    branchId: "BR-MUM",
    priceInr: 24_500_000,
    bhkOptions: ["2 BHK", "3 BHK"],
    areaSqFt: 1180,
    assignedTo: "EMP-08",
    lastConfirmedAt: daysAgo(3),
    priceOutdatedDays: 3,
    listingPermissionExpiry: daysFromNow(45),
    developerRegExpiry: daysFromNow(3), // Demo story: expiring developer registration!
    zeroEnquiryDays: 0,
    zeroEnquirySnoozedUntil: null,
    zeroEnquirySnoozeReason: null,
    thumbnailPalette: PALETTES[0],
    units: buildUnits("PR101", ["A", "B"], 6, 4, 19_500_000, 1),
  },
  {
    id: "PR-102",
    title: "Sovereign Sky — Andheri West Penthouse",
    type: "resale",
    developer: "Sovereign Builders",
    city: "Mumbai",
    locality: "Andheri West",
    branchId: "BR-MUM",
    priceInr: 42_000_000,
    bhkOptions: ["4 BHK"],
    areaSqFt: 2150,
    assignedTo: "EMP-08",
    lastConfirmedAt: daysAgo(18), // Outdated price (>14 days)
    priceOutdatedDays: 18,
    listingPermissionExpiry: daysFromNow(2), // Demo story: expiring owner permission!
    developerRegExpiry: null,
    zeroEnquiryDays: 2,
    zeroEnquirySnoozedUntil: null,
    zeroEnquirySnoozeReason: null,
    thumbnailPalette: PALETTES[1],
    units: [],
  },
  {
    id: "PR-103",
    title: "Aarav Crest — Bandra West",
    type: "project",
    developer: "Aarav Urban Spaces",
    city: "Mumbai",
    locality: "Bandra West",
    branchId: "BR-MUM",
    priceInr: 58_000_000,
    bhkOptions: ["3 BHK", "4 BHK"],
    areaSqFt: 1840,
    assignedTo: "EMP-08",
    lastConfirmedAt: daysAgo(5),
    priceOutdatedDays: 5,
    listingPermissionExpiry: daysFromNow(60),
    developerRegExpiry: daysFromNow(28),
    zeroEnquiryDays: 1,
    zeroEnquirySnoozedUntil: null,
    zeroEnquirySnoozeReason: null,
    thumbnailPalette: PALETTES[2],
    units: buildUnits("PR103", ["T1"], 5, 4, 48_000_000, 3),
  },
  {
    id: "PR-104",
    title: "Vastu Horizon — Goregaon East",
    type: "project",
    developer: "Vastu Nirman Ltd",
    city: "Mumbai",
    locality: "Goregaon East",
    branchId: "BR-MUM",
    priceInr: 18_500_000,
    bhkOptions: ["2 BHK", "3 BHK"],
    areaSqFt: 940,
    assignedTo: "EMP-08",
    lastConfirmedAt: daysAgo(4),
    priceOutdatedDays: 4,
    listingPermissionExpiry: daysFromNow(32),
    developerRegExpiry: daysFromNow(22),
    zeroEnquiryDays: 0,
    zeroEnquirySnoozedUntil: null,
    zeroEnquirySnoozeReason: null,
    thumbnailPalette: PALETTES[3],
    units: buildUnits("PR104", ["A"], 5, 4, 15_500_000, 2),
  },
  {
    id: "PR-105",
    title: "Mahavir Residency — Kharghar Sector 10",
    type: "project",
    developer: "Mahavir Infra",
    city: "Navi Mumbai",
    locality: "Kharghar",
    branchId: "BR-NM",
    priceInr: 13_200_000,
    bhkOptions: ["2 BHK", "3 BHK"],
    areaSqFt: 1050,
    assignedTo: "EMP-08",
    lastConfirmedAt: daysAgo(6),
    priceOutdatedDays: 6,
    listingPermissionExpiry: daysFromNow(40),
    developerRegExpiry: daysFromNow(19),
    zeroEnquiryDays: 0,
    zeroEnquirySnoozedUntil: null,
    zeroEnquirySnoozeReason: null,
    thumbnailPalette: PALETTES[4],
    units: buildUnits("PR105", ["A", "B"], 5, 4, 10_800_000, 4),
  },
  {
    id: "PR-106",
    title: "Palm Bay Suites — Vashi Sector 17",
    type: "commercial",
    developer: "Palm Bay Realty",
    city: "Navi Mumbai",
    locality: "Vashi",
    branchId: "BR-NM",
    priceInr: 16_800_000,
    bhkOptions: ["Office"],
    areaSqFt: 820,
    assignedTo: "EMP-08",
    lastConfirmedAt: daysAgo(21), // Outdated price
    priceOutdatedDays: 21,
    listingPermissionExpiry: daysFromNow(5), // Expiring soon
    developerRegExpiry: null,
    zeroEnquiryDays: 12,
    zeroEnquirySnoozedUntil: null,
    zeroEnquirySnoozeReason: null,
    thumbnailPalette: PALETTES[0],
    units: [],
  },
  {
    id: "PR-107",
    title: "Nirala Greens — Ghodbunder Road",
    type: "project",
    developer: "Nirala Landmarks",
    city: "Thane",
    locality: "Ghodbunder Road",
    branchId: "BR-NM",
    priceInr: 11_800_000,
    bhkOptions: ["1 BHK", "2 BHK", "3 BHK"],
    areaSqFt: 690,
    assignedTo: "EMP-08",
    lastConfirmedAt: daysAgo(2),
    priceOutdatedDays: 2,
    listingPermissionExpiry: daysFromNow(50),
    developerRegExpiry: daysFromNow(35),
    zeroEnquiryDays: 0,
    zeroEnquirySnoozedUntil: null,
    zeroEnquirySnoozeReason: null,
    thumbnailPalette: PALETTES[1],
    units: buildUnits("PR107", ["T1"], 6, 4, 11_200_000, 5),
  },
  {
    id: "PR-108",
    title: "Solitaire Park — Hiranandani Estate",
    type: "resale",
    developer: "Private Owner",
    city: "Thane",
    locality: "Hiranandani Estate",
    branchId: "BR-NM",
    priceInr: 21_000_000,
    bhkOptions: ["3 BHK"],
    areaSqFt: 1320,
    assignedTo: "EMP-08",
    lastConfirmedAt: daysAgo(7),
    priceOutdatedDays: 7,
    listingPermissionExpiry: daysFromNow(25),
    developerRegExpiry: null,
    zeroEnquiryDays: 3,
    zeroEnquirySnoozedUntil: null,
    zeroEnquirySnoozeReason: null,
    thumbnailPalette: PALETTES[2],
    units: [],
  },
  {
    id: "PR-109",
    title: "Emerald Heights — Wakad",
    type: "resale",
    developer: "Emerald Associates",
    city: "Pune",
    locality: "Wakad",
    branchId: "BR-PUN",
    priceInr: 9_600_000,
    bhkOptions: ["2 BHK"],
    areaSqFt: 840,
    assignedTo: "EMP-08",
    lastConfirmedAt: daysAgo(19), // Outdated
    priceOutdatedDays: 19,
    listingPermissionExpiry: daysFromNow(18),
    developerRegExpiry: null,
    zeroEnquiryDays: 30, // Demo story: 30 days zero enquiries!
    zeroEnquirySnoozedUntil: null,
    zeroEnquirySnoozeReason: null,
    thumbnailPalette: PALETTES[3],
    units: [],
  },
  {
    id: "PR-110",
    title: "Sahyadri Vista — Baner",
    type: "project",
    developer: "Sahyadri Lifespaces",
    city: "Pune",
    locality: "Baner",
    branchId: "BR-PUN",
    priceInr: 14_500_000,
    bhkOptions: ["2 BHK", "3 BHK"],
    areaSqFt: 1120,
    assignedTo: "EMP-08",
    lastConfirmedAt: daysAgo(4),
    priceOutdatedDays: 4,
    listingPermissionExpiry: daysFromNow(40),
    developerRegExpiry: daysFromNow(4), // Expiring soon!
    zeroEnquiryDays: 1,
    zeroEnquirySnoozedUntil: null,
    zeroEnquirySnoozeReason: null,
    thumbnailPalette: PALETTES[4],
    units: buildUnits("PR110", ["A"], 5, 4, 12_000_000, 6),
  },
  {
    id: "PR-111",
    title: "Godavari Enclave — Gangapur Road",
    type: "project",
    developer: "Kulkarni Buildcon",
    city: "Nashik",
    locality: "Gangapur Road",
    branchId: "BR-PUN",
    priceInr: 7_800_000,
    bhkOptions: ["2 BHK", "3 BHK"],
    areaSqFt: 1080,
    assignedTo: "EMP-08",
    lastConfirmedAt: daysAgo(8),
    priceOutdatedDays: 8,
    listingPermissionExpiry: daysFromNow(55),
    developerRegExpiry: daysFromNow(30),
    zeroEnquiryDays: 4,
    zeroEnquirySnoozedUntil: null,
    zeroEnquirySnoozeReason: null,
    thumbnailPalette: PALETTES[0],
    units: [],
  },
  {
    id: "PR-112",
    title: "Lokhandwala Terrace — Andheri West",
    type: "rental",
    developer: "Private Landlord",
    city: "Mumbai",
    locality: "Andheri West",
    branchId: "BR-MUM",
    priceInr: 95_000,
    bhkOptions: ["3 BHK"],
    areaSqFt: 1250,
    assignedTo: "EMP-08",
    lastConfirmedAt: daysAgo(5),
    priceOutdatedDays: 5,
    listingPermissionExpiry: daysFromNow(28),
    developerRegExpiry: null,
    zeroEnquiryDays: 0,
    zeroEnquirySnoozedUntil: null,
    zeroEnquirySnoozeReason: null,
    thumbnailPalette: PALETTES[1],
    units: [],
  },
];

// Add 13 more realistic properties across Mumbai, Navi Mumbai, Thane, Pune, Nashik to total 25
const EXTRA_SPECS: Array<{
  id: string;
  title: string;
  type: Property["type"];
  developer: string;
  city: Property["city"];
  locality: string;
  branchId: string;
  priceInr: number;
  bhkOptions: string[];
  areaSqFt: number;
  outdatedDays: number;
  zeroDays: number;
}> = [
  { id: "PR-113", title: "Powai Crestview 2 BHK", type: "resale", developer: "Private Owner", city: "Mumbai", locality: "Powai", branchId: "BR-MUM", priceInr: 22_500_000, bhkOptions: ["2 BHK"], areaSqFt: 890, outdatedDays: 3, zeroDays: 1 },
  { id: "PR-114", title: "Juhu Tara Sea-Facing", type: "resale", developer: "Private Owner", city: "Mumbai", locality: "Juhu", branchId: "BR-MUM", priceInr: 68_000_000, bhkOptions: ["4 BHK"], areaSqFt: 2400, outdatedDays: 9, zeroDays: 6 },
  { id: "PR-115", title: "Versova Courtyard Rental", type: "rental", developer: "Private Landlord", city: "Mumbai", locality: "Versova", branchId: "BR-MUM", priceInr: 68_000, bhkOptions: ["2 BHK"], areaSqFt: 820, outdatedDays: 4, zeroDays: 0 },
  { id: "PR-116", title: "Kharghar Central Park View", type: "resale", developer: "Private Owner", city: "Navi Mumbai", locality: "Kharghar", branchId: "BR-NM", priceInr: 14_200_000, bhkOptions: ["3 BHK"], areaSqFt: 1180, outdatedDays: 6, zeroDays: 2 },
  { id: "PR-117", title: "Nerul Palm Beach Avenue", type: "project", developer: "Navkar Estates", city: "Navi Mumbai", locality: "Nerul", branchId: "BR-NM", priceInr: 23_000_000, bhkOptions: ["3 BHK"], areaSqFt: 1350, outdatedDays: 2, zeroDays: 0 },
  { id: "PR-118", title: "Ulwe Horizon Smart 1 BHK", type: "project", developer: "Horizon Developers", city: "Navi Mumbai", locality: "Ulwe", branchId: "BR-NM", priceInr: 5_400_000, bhkOptions: ["1 BHK"], areaSqFt: 460, outdatedDays: 11, zeroDays: 5 },
  { id: "PR-119", title: "Pokhran Road 2 — Courtyard", type: "project", developer: "Kalpataru / Apex", city: "Thane", locality: "Pokhran Road", branchId: "BR-NM", priceInr: 17_800_000, bhkOptions: ["2 BHK", "3 BHK"], areaSqFt: 1020, outdatedDays: 3, zeroDays: 1 },
  { id: "PR-120", title: "Kolshet Creek Retail Plaza", type: "commercial", developer: "Metrobuild Corp", city: "Thane", locality: "Kolshet", branchId: "BR-NM", priceInr: 12_400_000, bhkOptions: ["Shop"], areaSqFt: 510, outdatedDays: 16, zeroDays: 18 },
  { id: "PR-121", title: "Kharadi EON IT Enclave", type: "rental", developer: "Private Landlord", city: "Pune", locality: "Kharadi", branchId: "BR-PUN", priceInr: 42_000, bhkOptions: ["2 BHK"], areaSqFt: 910, outdatedDays: 5, zeroDays: 2 },
  { id: "PR-122", title: "Koregaon Park Heritage", type: "resale", developer: "Private Owner", city: "Pune", locality: "Koregaon Park", branchId: "BR-PUN", priceInr: 34_000_000, bhkOptions: ["3 BHK"], areaSqFt: 1680, outdatedDays: 7, zeroDays: 4 },
  { id: "PR-123", title: "Hinjewadi Phase 2 — Skywalk", type: "project", developer: "Deccan Realty", city: "Pune", locality: "Hinjewadi", branchId: "BR-PUN", priceInr: 8_900_000, bhkOptions: ["2 BHK"], areaSqFt: 790, outdatedDays: 3, zeroDays: 0 },
  { id: "PR-124", title: "College Road Boutique Villa", type: "resale", developer: "Private Owner", city: "Nashik", locality: "College Road", branchId: "BR-PUN", priceInr: 16_500_000, bhkOptions: ["4 BHK"], areaSqFt: 2050, outdatedDays: 12, zeroDays: 7 },
  { id: "PR-125", title: "Indira Nagar Commercial Suite", type: "commercial", developer: "Suyojit Infra", city: "Nashik", locality: "Indira Nagar", branchId: "BR-PUN", priceInr: 6_200_000, bhkOptions: ["Office"], areaSqFt: 620, outdatedDays: 10, zeroDays: 9 },
];

for (let i = 0; i < EXTRA_SPECS.length; i++) {
  const s = EXTRA_SPECS[i];
  PROPERTIES.push({
    id: s.id,
    title: s.title,
    type: s.type,
    developer: s.developer,
    city: s.city,
    locality: s.locality,
    branchId: s.branchId,
    priceInr: s.priceInr,
    bhkOptions: s.bhkOptions,
    areaSqFt: s.areaSqFt,
    assignedTo: "EMP-08",
    lastConfirmedAt: daysAgo(s.outdatedDays),
    priceOutdatedDays: s.outdatedDays,
    listingPermissionExpiry: daysFromNow(30 + i * 2),
    developerRegExpiry: s.type === "project" ? daysFromNow(25 + i) : null,
    zeroEnquiryDays: s.zeroDays,
    zeroEnquirySnoozedUntil: null,
    zeroEnquirySnoozeReason: null,
    thumbnailPalette: PALETTES[i % PALETTES.length],
    units: [],
  });
}
