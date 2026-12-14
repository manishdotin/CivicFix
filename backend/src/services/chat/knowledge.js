/**
 * CivicFix Domain Knowledge Base
 * Categories, departments, workflows, FAQs, platform rules, and glossary.
 */

export const CATEGORIES = {
  ROAD: {
    label: "Road & Pavement",
    department: "Public Works Department",
    slaDays: 7,
    description: "Potholes, broken footpaths, damaged speed breakers, missing dividers, and road cave-ins.",
  },
  STREET_LIGHT: {
    label: "Street Light",
    department: "Electrical & Lighting Division",
    slaDays: 3,
    description: "Dead street lights, flickering bulbs, damaged lampposts, exposed wiring, and dark stretches.",
  },
  WATER: {
    label: "Water Supply & Drainage",
    department: "Water Supply & Sewerage Board",
    slaDays: 4,
    description: "Pipe bursts, drinking water shortages, open manholes, contaminated water, blocked storm drains.",
  },
  SANITATION: {
    label: "Sanitation & Garbage",
    department: "Sanitation & Waste Management Department",
    slaDays: 2,
    description: "Garbage overflow, missed doorstep collection, illegal waste dumping, dead animals, blocked sewage.",
  },
  ELECTRICITY: {
    label: "Electricity & Power",
    department: "City Electricity Supply Board",
    slaDays: 2,
    description: "Fallen live wires, sparking transformers, power outages, tilted electric poles, low hanging cables.",
  },
  PARK: {
    label: "Parks & Gardens",
    department: "Horticulture & Parks Division",
    slaDays: 10,
    description: "Broken playground equipment, fallen tree limbs, broken garden fences, dry lawns, unlit park paths.",
  },
  GAS: {
    label: "Gas & Pipeline",
    department: "City Gas Utility Department",
    slaDays: 1,
    description: "Gas leaks, pipeline construction trenches left open, damaged gas marker posts, gas odour.",
  },
  OTHER: {
    label: "Other Civic Issues",
    department: "City Administration & Municipal Council",
    slaDays: 7,
    description: "Abandoned vehicles, illegal encroachments, loud construction noise, collapsing hoardings.",
  },
};

export const DEPARTMENTS = [
  "Public Works Department",
  "Electrical & Lighting Division",
  "Water Supply & Sewerage Board",
  "Sanitation & Waste Management Department",
  "City Electricity Supply Board",
  "Horticulture & Parks Division",
  "City Gas Utility Department",
  "City Administration & Municipal Council",
];

export const WORKFLOW_STEPS = [
  {
    status: "PENDING_APPROVAL",
    label: "Pending Review",
    actor: "Citizen & Admin",
    description: "Citizen reports the issue with photo evidence and location. It remains in pending triage until verified by an Administrator.",
  },
  {
    status: "OPEN",
    label: "Approved & Public",
    actor: "Admin",
    description: "Administrator verifies legitimacy, confirms AI-suggested category/priority, and approves it onto the public feed and map.",
  },
  {
    status: "ASSIGNED",
    label: "Assigned to Ward Engineer",
    actor: "Admin & Engineer",
    description: "Admin assigns the approved issue to a specialized field engineer based on ward and department.",
  },
  {
    status: "IN_PROGRESS",
    label: "Work Started on Site",
    actor: "Ward Engineer",
    description: "Engineer arrives on site with crew and equipment and begins repair operations.",
  },
  {
    status: "RESOLVED",
    label: "Resolved & Verified",
    actor: "Ward Engineer",
    description: "Engineer completes work, writes a resolution note, attaches after-photo proof, and signs off. Citizen is notified.",
  },
  {
    status: "REJECTED",
    label: "Rejected",
    actor: "Admin",
    description: "Admin rejects duplicate, fraudulent, or out-of-jurisdiction issues with a required reason visible to the reporter.",
  },
];

export const FAQS = [
  {
    keywords: ["what is civicfix", "what is this website", "about civicfix", "about this website", "tell me about this app", "what is this platform", "overview of website", "what does this site do", "civicfix platform"],
    question: "What is CivicFix?",
    answer: "🏢 **CivicFix** is an AI-assisted civic issue reporting and municipal resolution analytics platform for modern smart cities.\n\nKey capabilities of the website:\n• 📝 **Smart Grievance Reporting**: Report civic defects with photos, GPS coordinates, and real-time AI auto-categorization.\n• 🗺️ **[Interactive Dark Map](/map)**: Live Carto Dark Matter geospatial view with cluster markers, Heatmap layer, and Ward Hotspots.\n• 📊 **[Live City Analytics](/analytics)**: 5 real-time Recharts tracking category distribution, monthly trends, resolution velocity, and department performance.\n• ⚡ **7-Stage Transparent Workflow**: Track tickets from Reported → Approved → Assigned → In Progress → Resolved → Verified.\n• 🏆 **[Citizen Leaderboard](/dashboard?tab=leaderboard)**: Earn contribution points and unlock achievement badges for active civic participation.",
  },
  {
    keywords: ["how does this website work", "how to use this website", "user guide", "features of this website", "walkthrough", "how it works", "how to use this platform", "how does the site work", "how do i use this site"],
    question: "How does this website work?",
    answer: "Here is how CivicFix operates end-to-end:\n\n1. 🔍 **Browse & Inspect**: Anyone can inspect public complaints on the **[City Map](/map)** or view city-wide metrics on the **[Analytics Page](/analytics)**.\n2. 👤 **Sign In**: Log in as a **Citizen**, **Administrator**, or **Field Engineer** on the **[Login Page](/login)**.\n3. 📝 **Report Defects**: Citizens click **[+ Report Issue](/report)** or right-click any location on the Map. Our AI classifies category and urgency.\n4. 🛡️ **Admin Approval**: Municipal Admins review reports in the Pending Triage queue to filter spam, detect duplicates, and assign to field engineers.\n5. 🔧 **Field Repair**: Engineers accept work orders, set status to *In Progress*, execute repairs, and upload after-fix photo proof to mark *Resolved*.\n6. ⭐ **Citizen Verification**: The reporter inspects the fix, clicks *Verify Resolution*, rates the repair, and closes the ticket.",
  },
  {
    keywords: ["where are the graphs", "where are graphs", "how to see graphs", "city graphs", "charts on website", "show me graphs", "analytics page", "where to find charts", "show analytics", "where is the chart"],
    question: "Where are the graphs and analytics?",
    answer: "📊 All interactive city graphs are live and powered directly by the municipal SQLite database:\n\n• **[Dedicated City Analytics Page](/analytics)**: Features all 5 interactive Recharts:\n  1. 🥧 **Category Distribution** (Pie Chart)\n  2. 📊 **Monthly Report Statistics** (Bar Chart)\n  3. 📈 **Issue Resolution Trends** (Line Chart)\n  4. 🌊 **14-Day Weekly Influx** (Area Chart)\n  5. 🏢 **Department Performance & SLAs** (Horizontal Bar)\n\n• **[Homepage Live Graphs Section](/#live-analytics)**: Embedded live counters and charts for visitors without logging in.\n• **[Citizen Dashboard](/dashboard?tab=analytics)** & **[Admin Command Center](/admin?tab=analytics)**: Role-specific analytical views.",
  },
  {
    keywords: ["where is the map", "open map", "how to use map", "heatmap", "dark map", "map features", "show map", "map view", "city map"],
    question: "Where is the map and how do I use it?",
    answer: "🗺️ You can access the **[Interactive City Map](/map)** directly from the top navigation bar:\n\nKey Map Features:\n• 🌙 **Basemap Options**: Carto Dark Matter (default), OSM Streets, Satellite, and Clean Light.\n• 📍 **Color-Coded Pins**: Glow-bordered markers indicating category and status (Critical issues pulse red).\n• 🧩 **Marker Clustering**: Automatically groups dense complaints by neighborhood.\n• 🔥 **Heatmap Layer**: Toggle top-right to see issue density hot-zones.\n• ⭕ **Ward Boundary Rings**: Highlights sector complaint clusters.\n• 🎯 **Navigation Dock**: Custom zoom, reset to central Bengaluru, and *Fit All Issues* bounds.\n• 💡 **Right-Click to Report**: Citizens can right-click any point on the map to pin a new grievance.",
  },
  {
    keywords: ["what are the login passwords", "login passwords", "login credentials", "demo login", "test accounts", "how to login", "how to sign in", "admin password", "engineer password", "user password", "password and email", "login details", "sample accounts"],
    question: "What are the login emails and passwords?",
    answer: "🔑 You can log into CivicFix on the **[Login Page](/login)** using these verified accounts:\n\n• 👤 **Citizen (User)**:\n  Email: `user@civicfix.in` | Password: `user123`\n  *Reports issues, upvotes, verifies fixes, and earns leaderboard points.*\n\n• 🛡️ **Administrator (Admin)**:\n  Email: `admin@civicfix.in` | Password: `admin123`\n  *Approves pending issues, detects duplicates, assigns engineers, and exports CSV/PDF.*\n\n• 🔧 **Field Engineer**:\n  Email: `engineer@civicfix.in` | Password: `engineer123`\n  *Receives assigned work orders, starts work, and uploads photo proof to resolve.*\n\n*(You can also click the '⚡ Fill Demo Credentials' button on the login screen for instant 1-click access!)*",
  },
  {
    keywords: ["what categories can i report", "categories can i report", "which categories", "types of problems", "categories on website", "complaint categories", "issue categories", "available categories"],
    question: "What categories can I report?",
    answer: "CivicFix supports 8 canonical civic grievance categories:\n\n1. 🛣️ **Road & Pavement**: Potholes, broken footpaths, damaged speed breakers, missing median dividers.\n2. 💡 **Street Light**: Dark corridors, broken lampposts, flickering lights, exposed wires.\n3. 🚰 **Water & Drainage**: Pipeline bursts, dirty drinking water, low pressure, blocked drainage culverts.\n4. 🗑️ **Sanitation & Garbage**: Overflowing public bins, illegal debris dumping, uncollected waste, carcasses.\n5. ⚡ **Electricity & Power**: Sparking transformers, dangling power cables, open feeder pillar boxes.\n6. 🌳 **Parks & Gardens**: Broken children swings, uprooted trees, damaged park perimeter fences.\n7. 🔥 **Gas & Pipeline**: Gas smell/leaks, hazardous open pipeline trenches.\n8. 📍 **Other Civic Hazards**: Collapsing commercial hoardings, abandoned vehicles, civic hazards.",
  },
  {
    keywords: ["citizen verification", "how does citizen verification work", "verify resolution", "how to close an issue", "close ticket", "verified status", "verification process"],
    question: "How does citizen verification work?",
    answer: "⭐ When a field engineer resolves your grievance, it transitions to **RESOLVED** and photo proof is uploaded.\n\nTo verify and close the issue:\n1. Open your ticket on your **[Citizen Dashboard](/dashboard)** or issue detail page.\n2. Review the engineer's before-and-after photo comparison and completion notes.\n3. Click **'⭐ Verify Resolution'**.\n4. Add your satisfaction feedback and submit.\n5. The issue transitions to **CLOSED / VERIFIED**, and you receive **+15 Contribution Points** on the leaderboard!",
  },
  {
    keywords: ["leaderboard", "contribution points", "how to earn points", "badges", "rewards", "citizen rank", "points system"],
    question: "How does the Leaderboard and Points system work?",
    answer: "🏆 CivicFix rewards active citizens through the **[Citizen Leaderboard](/dashboard?tab=leaderboard)**:\n\n• **Earn Points**:\n  - 📝 **+10 Points** for reporting a verified civic issue.\n  - 👍 **+5 Points** for each upvote received from community members.\n  - ⭐ **+15 Points** for verifying an engineer's completed repair.\n\n• **Achievement Badges**:\n  - 🥉 *First Responder*: 1+ report submitted.\n  - 🥈 *Civic Champion*: 5+ reports submitted.\n  - 🥇 *City Guardian*: 10+ reports submitted.\n  - 💎 *Civic Legend*: 20+ verified community actions.\n\nYou can track your rank and badges anytime in your **[User Profile](/profile)**.",
  },
  {
    keywords: ["export reports", "download data", "csv export", "pdf report", "download csv", "export pdf", "download summary"],
    question: "How can I export or download municipal reports?",
    answer: "📑 Municipal Administrators can generate official reports directly from the **[Admin Panel > Export](/admin?tab=export)** tab:\n\n• **CSV Export**: Full raw data dump including issue IDs, categories, wards, GPS coordinates, submission timestamps, engineers, and resolution durations.\n• **PDF Executive Summary**: Printable PDF overview with status breakdowns, SLA compliance metrics, and department scorecards.",
  },
  {
    keywords: ["what is demo mode", "demo mode", "sample data", "bengaluru demo data", "demo toggle"],
    question: "What is Demo Mode on the map?",
    answer: "🧪 **Demo Mode** allows developers, city planners, and visitors to test the platform using a curated dataset of **25 realistic sample reports across Bengaluru** (Koramangala, Indiranagar, Whitefield, HSR Layout, etc.).\n\n• On the **[City Map](/map)**, use the top switcher to toggle:\n  - **All Data**: Live DB issues + 25 Demo samples.\n  - **Real Only**: Only authenticated database records.\n  - **Demo Only**: Only the sample demo dataset.\n• Demo records are marked with purple `[DEMO DATA]` badges and are never written to the production database.",
  },
  {
    keywords: ["how to report", "file complaint", "submit issue", "report problem", "post grievance"],
    question: "How do I report a civic issue?",
    answer: "1. Log in with your Citizen account.\n2. Click '+ Report Issue' in the top navigation or right-click any spot on the Map.\n3. Add title, description, location, ward, and upload photo evidence.\n4. Submit! Our AI will classify the urgency and department, and an admin will review and approve it.",
  },
  {
    keywords: ["approval process", "why pending", "who approves", "pending approval"],
    question: "How does the approval process work?",
    answer: "To prevent spam and false reports, every new issue starts as 'Pending Approval'. A municipal Administrator reviews the evidence, confirms the category and priority, and approves it to the public feed and map. If invalid, it is rejected with a written explanation.",
  },
  {
    keywords: ["roles", "who uses", "three logins", "role difference"],
    question: "What are the roles in CivicFix?",
    answer: "CivicFix has 3 distinct roles:\n• **Citizen (USER)**: Reports issues, upvotes, comments, and tracks progress.\n• **Administrator (ADMIN)**: Verifies reports, approves or rejects, assigns tasks to engineers, and manages users.\n• **Engineer (ENGINEER)**: Receives work orders, updates repair status from In Progress to Resolved, and uploads after-fix photos.",
  },
  {
    keywords: ["photo rules", "evidence", "image upload", "camera", "after photo"],
    question: "What are the rules for uploading photos?",
    answer: "You can upload up to 5 photos per issue (JPG, PNG, WEBP, GIF, max 5MB each). Clear, well-lit photos showing the exact defect and surroundings help engineers locate and fix the problem faster. When engineers resolve an issue, they upload an after-repair photo as proof.",
  },
  {
    keywords: ["timeline", "how long", "sla", "turnaround", "resolution time"],
    question: "How long does it take to fix an issue?",
    answer: "Resolution times vary by urgency:\n• Gas leaks / live electrical emergencies: Under 24 hours.\n• Sanitation & street lights: 2 to 3 days.\n• Water supply & drainage: 3 to 4 days.\n• Road resurfacing & civil works: 7 to 10 days.\nYou can track live milestones on your issue's status timeline.",
  },
  {
    keywords: ["privacy", "personal data", "phone number", "who can see"],
    question: "How is my privacy protected?",
    answer: "Public feeds and maps only display the issue title, category, ward, and location description. Your phone number and email are strictly private and never displayed to guests or other citizens.",
  },
  {
    keywords: ["duplicate", "same issue", "already reported"],
    question: "What happens if an issue is reported twice?",
    answer: "The Admin panel features an automated duplicate detection warning for reports in the same category within ~100 meters in the last 14 days. Admins can merge or reject duplicates to keep the public feed clean.",
  },
  {
    keywords: ["upvote", "vote", "support"],
    question: "Why should I upvote an issue?",
    answer: "Upvoting signals community impact to city officials. Issues with high upvote counts automatically receive boosted priority in the administrative dispatch queue.",
  },
  {
    keywords: ["helpline numbers", "emergency helpline", "emergency numbers", "who to call", "helpline", "emergency contact", "emergency phone"],
    question: "What are the official municipal emergency helpline numbers?",
    answer: "Here are the 24x7 official emergency desk numbers for Bengaluru:\n• ⚡ **BESCOM Electricity Emergencies**: Call **1912**\n• 💧 **BWSSB Water & Sewage Helpline**: Call **1916**\n• 🏢 **BBMP Central Control Room**: Call **1533** / 080-22660000\n• 🚒 **Fire & Rescue Service**: Call **101**\n• 🚓 **Police / Ambulance**: Call **112**\n• 🚦 **Traffic Police Control**: Call **103** / 080-22943030\nFor municipal dispatch, you can also report on CivicFix with Critical priority.",
  },
  {
    keywords: ["target sla", "sla deadlines", "deadline for each department", "department sla", "how many days for each", "timeline for each", "resolution timeline"],
    question: "What are the target SLA deadlines for each department?",
    answer: "CivicFix enforces the following statutory Service Level Agreements (SLAs):\n• ⚡ **City Gas & Pipeline**: 1 day (24 hours)\n• 💡 **Street Lighting Division**: 3 days\n• 🧹 **Sanitation & Waste Management**: 2 days\n• 💧 **Water Supply & Sewerage Board**: 4 days\n• 🔌 **Electricity Supply Board**: 2 days\n• 🚧 **Public Works Department (PWD)**: 7 days\n• 🌳 **Horticulture & Parks Division**: 10 days\n• 🏢 **General Administration**: 7 days\nIf an issue exceeds its SLA, it is automatically flagged for Administrative Escalation.",
  },
  {
    keywords: ["live power wire", "wire is sparking", "sparking wire", "transformer spark", "power wire", "sparking electric", "sparking", "electric wire"],
    question: "What should I do if a live power wire is sparking?",
    answer: "⚠️ **DANGER - HIGH VOLTAGE SAFETY STEPS**:\n1. **Keep a safe distance**: Stay at least 10 meters (33 feet) away from the wire or pole.\n2. **Do not touch**: Never touch metal fences, wet pavement, or vehicles in contact with the wire.\n3. **Call BESCOM 1912 immediately**: Request an emergency feeder shutdown for your sector.\n4. **Report as Critical**: File an emergency report on CivicFix so all nearby residents and ward engineers are notified.",
  },
  {
    keywords: ["how does ai detect duplicate", "detect duplicate", "duplicate complaints", "duplicate detection", "detect duplicate grievance"],
    question: "How does AI detect duplicate complaints?",
    answer: "CivicFix uses dual automated detection algorithms:\n• **Geo-Proximity**: Issues submitted within a 100-meter radius are grouped.\n• **Category & Semantic NLP**: Issue descriptions are matched using NLP similarity scoring against open complaints reported in the last 14 days.\nWhen a potential duplicate is detected, administrators can link or merge it with the primary ticket to avoid redundant work orders.",
  },
  {
    keywords: ["field engineers update", "engineers update", "work order status", "engineer update", "update work order", "engineers receive and update", "receive and update"],
    question: "How do field engineers receive and update work orders?",
    answer: "Assigned field engineers log into their Engineer Panel and can:\n1. Review assigned tickets sorted by SLA urgency and ward.\n2. Click 'Start Work' to transition status to **IN_PROGRESS**.\n3. Arrive on-site, complete physical repairs, and upload after-fix photo evidence.\n4. Add a resolution note and mark the ticket **RESOLVED**.\nThe citizen reporter receives an instant notification of completion.",
  },
  {
    keywords: ["life-safety", "urgent life-safety hazard", "report urgent", "safety hazard", "urgent hazard"],
    question: "How do I report an urgent life-safety hazard?",
    answer: "To report an urgent hazard (open manhole, cave-in, sparking transformer, gas leak):\n1. Click '+ Report Issue' or click on the City Map.\n2. In the priority dropdown, select **'Critical'**.\n3. Upload clear photos of the hazard and confirm the GPS coordinates.\n4. Critical issues trigger immediate top-of-queue alerts on the Admin dispatch panel and notify the on-call ward engineer.",
  },
];

export const GLOSSARY = {
  "ward": "Administrative territorial division of the city managed by a dedicated municipal ward office.",
  "sla": "Service Level Agreement — the target deadline by which a municipal department aims to resolve a reported grievance.",
  "ai triage": "Automated machine learning classification of issue text to determine category, priority level, and municipal routing department.",
  "status history": "An immutable audit trail recording every state change, timestamp, author, and note from creation to resolution.",
};
