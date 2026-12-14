import "dotenv/config";
import prisma from "./src/config/prisma.js";

const WARDS = [
  "Ward 42 – Majestic",
  "Ward 84 – Koramangala",
  "Ward 76 – Indiranagar",
  "Ward 150 – Whitefield",
  "Ward 163 – Jayanagar",
  "Ward 4 – Yelahanka",
  "Ward 27 – Hebbal",
  "Ward 178 – Banashankari",
  "Ward 66 – Rajajinagar",
  "Ward 152 – Marathahalli",
  "Ward 38 – Malleshwaram",
  "Ward 180 – Electronic City",
];

const WARD_COORDS = {
  "Ward 42 – Majestic": { lat: 12.9762, lng: 77.5746 },
  "Ward 84 – Koramangala": { lat: 12.9352, lng: 77.6245 },
  "Ward 76 – Indiranagar": { lat: 12.9719, lng: 77.6412 },
  "Ward 150 – Whitefield": { lat: 12.9698, lng: 77.7500 },
  "Ward 163 – Jayanagar": { lat: 12.9250, lng: 77.5938 },
  "Ward 4 – Yelahanka": { lat: 13.1005, lng: 77.5963 },
  "Ward 27 – Hebbal": { lat: 13.0358, lng: 77.5970 },
  "Ward 178 – Banashankari": { lat: 12.9250, lng: 77.5460 },
  "Ward 66 – Rajajinagar": { lat: 12.9910, lng: 77.5500 },
  "Ward 152 – Marathahalli": { lat: 12.9591, lng: 77.6974 },
  "Ward 38 – Malleshwaram": { lat: 13.0050, lng: 77.5690 },
  "Ward 180 – Electronic City": { lat: 12.8452, lng: 77.6602 },
};

const CATEGORIES_DATA = {
  ROAD: {
    dept: "Roads & Infrastructure",
    photo: "/img/pothole.jpg",
    items: [
      { title: "Deep pothole at bus stop entry", desc: "Heavy BMTC buses bottoming out on 1.5ft crater right in front of passenger queue.", prio: "HIGH" },
      { title: "Broken road median divider slabs", desc: "Concrete median blocks displaced by vehicle impact lying across inner fast lane.", prio: "CRITICAL" },
      { title: "Cave-in near stormwater drain grate", desc: "Road surface sinking adjacent to drain inlet. Risk of collapse under truck wheel.", prio: "CRITICAL" },
      { title: "Damaged asphalt with sharp exposed gravel", desc: "Monsoon erosion stripped tar leaving slippery loose ballast causing two-wheeler slips.", prio: "MEDIUM" },
      { title: "Missing manhole lid on pedestrian walkway", desc: "Open 6ft drop into utility chamber right in the middle of sidewalk.", prio: "CRITICAL" },
      { title: "Speed breaker missing warning signs and paint", desc: "Unmarked unpainted speed breaker invisible at night causing abrupt braking accidents.", prio: "HIGH" },
    ],
  },
  STREET_LIGHT: {
    dept: "Electrical & Lighting",
    photo: "/img/streetlight.jpg",
    items: [
      { title: "Non-functional LED streetlights along school route", desc: "Entire 300-meter corridor dark after 6:30 PM. Children walking home from tuition unsafe.", prio: "HIGH" },
      { title: "Sparking junction box on pole #12", desc: "Short circuit flashes and popping sounds observed during evening drizzle.", prio: "CRITICAL" },
      { title: "Tilted streetlight pole leaning over cycle track", desc: "Vehicle collision bent base plate. Pole leaning at dangerous 25-degree angle.", prio: "HIGH" },
      { title: "Continuous day-burning street light wastage", desc: "Photocell timer relay stuck ON continuously for 2 weeks wasting municipal power.", prio: "LOW" },
    ],
  },
  WATER: {
    dept: "Water Supply & Drainage",
    photo: "/img/water.jpg",
    items: [
      { title: "Drinking water main line fracture", desc: "Pressurized clean potable water flooding lane and lowering pressure to 50 households.", prio: "HIGH" },
      { title: "Contaminated brown water from municipal taps", desc: "Suspicion of sewage cross-seepage into drinking main. Health hazard for residents.", prio: "CRITICAL" },
      { title: "Clogged drainage culvert causing knee-deep waterlogging", desc: "Plastic waste choking culvert throat. Rainwater overflowing onto service road.", prio: "HIGH" },
      { title: "Broken public tap fixture leaking constantly", desc: "Metal tap broken off public standpost. Continuous water waste onto the street.", prio: "MEDIUM" },
    ],
  },
  SANITATION: {
    dept: "Sanitation & Waste Management",
    photo: "/img/garbage.jpg",
    items: [
      { title: "Massive illegal construction debris dumping", desc: "Commercial trucks dumped 3 loads of plaster and tile rubble blocking lane width.", prio: "MEDIUM" },
      { title: "Overflowing municipal wet waste container", desc: "Secondary collection bin overflowing for 4 days. Strong odor and stray animal menace.", prio: "HIGH" },
      { title: "Unattended animal carcass on roadside", desc: "Deceased dog on pavement outside market complex. Immediate hygienic removal needed.", prio: "HIGH" },
      { title: "Door-to-door garbage collection vehicle missed for 5 days", desc: "Residents forced to accumulate household garbage due to route truck absence.", prio: "MEDIUM" },
    ],
  },
  ELECTRICITY: {
    dept: "Electrical & Lighting",
    photo: "/img/electricity.jpg",
    items: [
      { title: "Dangling low-tension electric wire near tree", desc: "Storm branch snapped secondary wire. Hanging at head height over pedestrian path.", prio: "CRITICAL" },
      { title: "Transformer oil leakage into soil", desc: "Cooling oil pooling at transformer base near vegetable vendor stalls.", prio: "HIGH" },
      { title: "Open feeder pillar box with live busbars exposed", desc: "Metal door latch broken off. Live 415V switchgear accessible to children.", prio: "CRITICAL" },
    ],
  },
  PARK: {
    dept: "Horticulture & Parks",
    photo: "/img/park.jpg",
    items: [
      { title: "Uprooted gulmohar tree blocking park walking track", desc: "Heavy rain brought down mature tree across jogger path and perimeter railing.", prio: "MEDIUM" },
      { title: "Vandalized park benches and open irrigation ditch", desc: "Cement benches smashed and 3-foot irrigation trench left unbarricaded.", prio: "LOW" },
    ],
  },
  GAS: {
    dept: "City Gas Utility",
    photo: "/img/gas.jpg",
    items: [
      { title: "Pungent mercaptan gas odor near residential meter box", desc: "Strong sulfur gas smell reported by security guard outside building entry.", prio: "CRITICAL" },
      { title: "Unmarked gas pipeline trench left open after excavation", desc: "Contractor excavated road without hazard barriers or steel plates.", prio: "HIGH" },
    ],
  },
  OTHER: {
    dept: "General Administration",
    photo: "/img/hero.jpg",
    items: [
      { title: "Hazardous oversized commercial billboard tilting in wind", desc: "Metal support truss rusted through. Billboard swaying precariously over traffic signal.", prio: "CRITICAL" },
      { title: "Abandoned commercial van occupying parking space for 6 months", desc: "Rusted vehicle without license plates gathering debris and obstructing visibility.", prio: "LOW" },
    ],
  },
};

async function main() {
  console.log("🚀 Generating supplementary analytical records...");

  const admin = await prisma.user.findFirst({ where: { role: "ADMIN" } });
  const engineers = await prisma.user.findMany({ where: { role: "ENGINEER" } });
  const citizens = await prisma.user.findMany({ where: { role: "USER" } });

  if (!admin || !engineers.length || !citizens.length) {
    console.error("Required user accounts missing. Run migrations/seeds first.");
    process.exit(1);
  }

  const now = Date.now();
  let createdCount = 0;

  // Generate 60 diverse issues across Aug, Sep, Oct, Nov 2026
  const categoriesList = Object.keys(CATEGORIES_DATA);
  const statuses = [
    "PENDING_APPROVAL",
    "PENDING_APPROVAL",
    "PENDING_APPROVAL",
    "OPEN",
    "OPEN",
    "ASSIGNED",
    "ASSIGNED",
    "IN_PROGRESS",
    "IN_PROGRESS",
    "IN_PROGRESS",
    "RESOLVED",
    "RESOLVED",
    "RESOLVED",
    "CLOSED",
    "CLOSED",
  ];

  for (let i = 0; i < 60; i++) {
    const ward = WARDS[i % WARDS.length];
    const coords = WARD_COORDS[ward] || { lat: 12.9716, lng: 77.5946 };
    const latJitter = (Math.random() - 0.5) * 0.015;
    const lngJitter = (Math.random() - 0.5) * 0.015;

    const catKey = categoriesList[i % categoriesList.length];
    const catData = CATEGORIES_DATA[catKey];
    const itemTemplate = catData.items[i % catData.items.length];

    const citizen = citizens[i % citizens.length];
    const engineer = engineers[i % engineers.length];
    const status = statuses[i % statuses.length];

    // Distribute creation dates between 3 days ago and 90 days ago (Aug to Nov)
    const daysAgo = Math.floor(Math.random() * 85) + 2;
    const createdAt = new Date(now - daysAgo * 86400000);

    let resolvedAt = null;
    let startedAt = null;
    let assignedAt = null;
    let approvedAt = null;
    let resolutionNote = null;

    if (status !== "PENDING_APPROVAL") {
      approvedAt = new Date(createdAt.getTime() + 3600000 * (2 + Math.random() * 8));
    }

    if (["ASSIGNED", "IN_PROGRESS", "RESOLVED", "CLOSED"].includes(status)) {
      assignedAt = new Date(approvedAt.getTime() + 3600000 * (4 + Math.random() * 12));
    }

    if (["IN_PROGRESS", "RESOLVED", "CLOSED"].includes(status)) {
      startedAt = new Date(assignedAt.getTime() + 3600000 * (6 + Math.random() * 24));
    }

    if (["RESOLVED", "CLOSED"].includes(status)) {
      // Average fix time 1 to 5 days
      const fixHours = Math.floor(Math.random() * 96) + 18;
      resolvedAt = new Date(startedAt.getTime() + 3600000 * fixHours);
      resolutionNote = `Physical repairs inspected and completed by ${engineer.name}. Photo proof uploaded to record.`;
    }

    const upvotes = Math.floor(Math.random() * 45) + (itemTemplate.prio === "CRITICAL" ? 15 : 2);

    const issue = await prisma.issue.create({
      data: {
        title: itemTemplate.title,
        description: itemTemplate.desc,
        category: catKey,
        location: `${ward} Main Corridor Sector ${((i * 3) % 7) + 1}`,
        ward,
        landmark: `Opposite Landmark Sector ${i + 1}`,
        latitude: +(coords.lat + latJitter).toFixed(6),
        longitude: +(coords.lng + lngJitter).toFixed(6),
        status,
        priority: itemTemplate.prio,
        upvotes,
        aiCategory: catKey,
        aiPriority: itemTemplate.prio,
        aiDepartment: catData.dept,
        userId: citizen.id,
        approvedById: approvedAt ? admin.id : null,
        approvedAt,
        assignedToId: assignedAt ? engineer.id : null,
        assignedAt,
        startedAt,
        resolvedAt,
        resolutionNote,
        createdAt,
        updatedAt: resolvedAt || startedAt || assignedAt || createdAt,
      },
    });

    // Attach sample photo
    await prisma.issueImage.create({
      data: {
        issueId: issue.id,
        url: catData.photo,
        createdAt,
      },
    });

    // Add status audit logs
    await prisma.issueStatusHistory.create({
      data: {
        issueId: issue.id,
        fromStatus: "NONE",
        toStatus: "PENDING_APPROVAL",
        changedById: citizen.id,
        note: "Issue reported by citizen with GPS location and photo.",
        createdAt,
      },
    });

    if (approvedAt) {
      await prisma.issueStatusHistory.create({
        data: {
          issueId: issue.id,
          fromStatus: "PENDING_APPROVAL",
          toStatus: "OPEN",
          changedById: admin.id,
          note: "Reviewed and approved onto city public map.",
          createdAt: approvedAt,
        },
      });
    }

    if (assignedAt) {
      await prisma.issueStatusHistory.create({
        data: {
          issueId: issue.id,
          fromStatus: "OPEN",
          toStatus: "ASSIGNED",
          changedById: admin.id,
          note: `Assigned to ward engineer ${engineer.name}.`,
          createdAt: assignedAt,
        },
      });
    }

    if (startedAt) {
      await prisma.issueStatusHistory.create({
        data: {
          issueId: issue.id,
          fromStatus: "ASSIGNED",
          toStatus: "IN_PROGRESS",
          changedById: engineer.id,
          note: "Engineer and field crew mobilized on site.",
          createdAt: startedAt,
        },
      });
    }

    if (resolvedAt) {
      await prisma.issueStatusHistory.create({
        data: {
          issueId: issue.id,
          fromStatus: "IN_PROGRESS",
          toStatus: "RESOLVED",
          changedById: engineer.id,
          note: resolutionNote,
          createdAt: resolvedAt,
        },
      });
    }

    if (status === "CLOSED") {
      await prisma.issueStatusHistory.create({
        data: {
          issueId: issue.id,
          fromStatus: "RESOLVED",
          toStatus: "CLOSED",
          changedById: citizen.id,
          note: "Citizen inspected resolution on site and verified closure ⭐⭐⭐⭐⭐",
          createdAt: new Date(resolvedAt.getTime() + 3600000 * 12),
        },
      });
    }

    createdCount++;
  }

  const total = await prisma.issue.count();
  const byStatus = await prisma.issue.groupBy({ by: ["status"], _count: { id: true } });

  console.log(`✅ Successfully added ${createdCount} analytical issues!`);
  console.log(`📊 Grand Total Issues in Database: ${total}`);
  console.log("Status Breakdown:", byStatus.map((s) => `${s.status}: ${s._count.id}`).join(" | "));
  process.exit(0);
}

main().catch((err) => {
  console.error("Failed to seed analytical data:", err);
  process.exit(1);
});
