import { ConversationContext } from "./context.js";
import { extractEntities, classifyIntent } from "./intents.js";
import * as queries from "./queries.js";
import * as formatters from "./formatter.js";
import { FAQS, CATEGORIES } from "./knowledge.js";
import prisma from "../../config/prisma.js";

/**
 * Main Chat Processing Pipeline
 * @param {string} rawMessage - Message text
 * @param {object} user - Authenticated user object or null (guest)
 * @param {Array} history - Previous conversation turns (up to 6)
 */
export async function processChatMessage(rawMessage = "", user = null, history = []) {
  const message = (rawMessage || "").trim();

  // Cap message length for safety and denial-of-service protection
  if (message.length > 500) {
    return {
      reply: "Please keep your message within 500 characters so I can assist you effectively.",
      intent: "error",
      data: null,
    };
  }

  // Build conversation context
  const context = new ConversationContext(history);

  // Extract entities and classify intent
  const entities = extractEntities(message, context);
  const { primaryIntent } = classifyIntent(message, entities, user);

  // 1. Single Issue Lookup (with privacy check)
  if (primaryIntent === "single_issue" || primaryIntent === "single_issue_history") {
    // Guest privacy rule: guests cannot view single issue details
    if (!user) {
      return {
        reply: "🔒 Single issue details, timelines, and reporter information require logging in. Please log in to view specific complaint details, or ask for general ward/category statistics.",
        intent: "privacy_restricted",
        data: {
          suggestions: ["How many issues are open?", "How many are solved?", "Issues in Koramangala"],
        },
      };
    }

    const issue = await queries.getIssueWithHistory(entities.issueId, user);
    return formatters.formatSingleIssue(issue, primaryIntent === "single_issue_history");
  }

  // 2. Comparisons
  if (primaryIntent === "compare_wards" && entities.compareWards) {
    const comparison = await queries.compareWards(entities.compareWards[0], entities.compareWards[1]);
    return formatters.formatWardComparison(comparison);
  }

  if (primaryIntent === "month_comparison") {
    const trend = await queries.getMonthlyTrendComparison();
    return formatters.formatMonthlyTrend(trend);
  }

  // 3. User's Own Issues
  if (primaryIntent === "my_issues") {
    if (!user) {
      return {
        reply: "🔒 You need to log in to see your submitted complaints. Once logged in, ask 'my issues' or check your Profile page.",
        intent: "privacy_restricted",
        data: { suggestions: ["How many open issues?", "How to report?"] },
      };
    }
    const myCounts = await queries.getStatusCounts({ userId: user.id });
    return formatters.formatStatusCounts(myCounts, entities, `for your reported complaints`);
  }

  // 4. Engineer Workload
  if (primaryIntent === "engineer_workload") {
    if (!user || user.role === "USER") {
      return {
        reply: "Engineer workload assignment data is restricted to municipal staff and administrators.",
        intent: "privacy_restricted",
      };
    }
    if (user.role === "ENGINEER") {
      const myWork = await queries.getStatusCounts({ assignedToId: user.id });
      return formatters.formatStatusCounts(myWork, entities, `for your assigned workload`);
    }
    // Admin sees all engineers
    const workloads = await queries.getEngineerWorkloads();
    const reply = `👷 **Ward Engineer Workload Summary**:\n` +
      workloads.map((e) => `• **${e.name}** (${e.department || e.ward || "Field"}): ${e.activeTotal} active (${e.assigned} assigned, ${e.inProgress} in progress, ${e.resolved} resolved)`).join("\n");
    return {
      reply,
      intent: "engineer_workload",
      data: { cardType: "workloads", workloads },
    };
  }

  // 4b. Engineers Directory & All Logins
  if (primaryIntent === "engineers_directory") {
    const engineers = await prisma.user.findMany({
      where: { role: "ENGINEER" },
      select: { id: true, name: true, email: true, ward: true, department: true, phone: true },
      orderBy: { id: "asc" },
    });

    const reply =
      `👷 **Official Municipal Field Engineers Logins & Directory**:\n\n` +
      `All engineer accounts use default password: \`engineer123\`\n\n` +
      engineers
        .map(
          (e, idx) =>
            `${idx + 1}. **${e.name}**\n` +
            `   • 📧 **Email**: \`${e.email}\`\n` +
            `   • 🔑 **Password**: \`engineer123\`\n` +
            `   • 🏛️ **Department**: ${e.department || "Field Engineering"}\n` +
            `   • 📍 **Assigned Ward**: ${e.ward || "Bengaluru Metro"}\n` +
            `   • 📞 **Contact**: ${e.phone || "On File"}`
        )
        .join("\n\n") +
      `\n\n👉 *You can log in directly at the [Login Page](/login?role=ENGINEER) using any of these credentials to access the Engineer Field Workspace.*`;

    return {
      reply,
      intent: "engineers_directory",
      data: {
        cardType: "engineers",
        engineers: engineers.map((e) => ({ ...e, password: "engineer123" })),
        suggestions: ["What is this project?", "How many issues are open?", "Busiest ward right now"],
      },
    };
  }

  // 4c. All Demo Logins (Admin, Engineers, Citizen)
  if (primaryIntent === "all_logins") {
    const engineers = await prisma.user.findMany({
      where: { role: "ENGINEER" },
      select: { name: true, email: true, department: true, ward: true },
      orderBy: { id: "asc" },
    });

    const reply =
      `🔐 **CivicFix Demo Login Credentials (All Roles)**:\n\n` +
      `### 1. 🛡️ Municipal Administrator\n` +
      `• **Email**: \`admin@civicfix.in\`\n` +
      `• **Password**: \`admin123\`\n` +
      `• **Workspace**: Centralized triage, bulk approvals, dispatching, activity audit, CSV & PDF export at **[/admin](/admin)**.\n\n` +
      `### 2. 👷 Ward Field Engineers\n` +
      `*(All engineer passwords: \`engineer123\`)*\n` +
      engineers
        .map(
          (e) =>
            `• **${e.name}** (\`${e.email}\`) – ${e.department || "Operations"}, ${e.ward || "City"}`
        )
        .join("\n") +
      `\n• **Workspace**: Field work orders, SLA timers, before/after proof upload at **[/engineer](/engineer)**.\n\n` +
      `### 3. 👤 Verified Citizen\n` +
      `• **Email**: \`user@civicfix.in\`\n` +
      `• **Password**: \`user123\`\n` +
      `• **Workspace**: File grievances with AI triage, track timeline, upvote, earn badges & points at **[/dashboard](/dashboard)**.\n\n` +
      `👉 *Click [Login](/login) to sign in or use the 1-click demo buttons!*`;

    return {
      reply,
      intent: "all_logins",
      data: {
        cardType: "logins",
        suggestions: ["All engineers logins", "What is this project?", "How many issues are open?"],
      },
    };
  }

  // 4d. Complete Project Overview
  if (primaryIntent === "project_overview") {
    const [counts, topWards, topCats] = await Promise.all([
      queries.getStatusCounts({}),
      queries.getTopWards({}, 3),
      queries.getTopCategories({}, 3),
    ]);

    const reply =
      `🏛️ **About CivicFix – AI-Assisted Civic Grievance & Resolution Platform**:\n\n` +
      `CivicFix is a full-stack municipal management and citizen grievance redressal platform engineered for metropolitan cities like Bengaluru.\n\n` +
      `### 🚀 Core Modules & Features:\n` +
      `1. **Citizen Portal** (\`/dashboard\` & \`/report\`):\n` +
      `   • Snap photos and auto-capture GPS coordinates.\n` +
      `   • Real-time AI classification of category, priority, and department.\n` +
      `   • AI duplicate detection radar (~100m proximity check) to prevent spam.\n` +
      `   • Community upvoting and 7-stage resolution verification timeline.\n` +
      `   • Citizen Leaderboard & Achievement Badges.\n\n` +
      `2. **Admin Command Center** (\`/admin\`):\n` +
      `   • Centralized pending report triage with single & bulk approvals.\n` +
      `   • Work order dispatch to specialized field engineers.\n` +
      `   • SLA overdue monitoring & department performance tracking.\n` +
      `   • System activity audit trails and CSV / printable PDF report exports.\n\n` +
      `3. **Engineer Field Workspace** (\`/engineer\`):\n` +
      `   • Dedicated task queue with category SLA countdowns.\n` +
      `   • On-site status transitions (\`ASSIGNED → IN_PROGRESS → RESOLVED\`).\n` +
      `   • Before-and-after photo evidence uploads and signed completion receipts.\n\n` +
      `4. **Smart Dark Map & Analytics** (\`/map\` & \`/analytics\`):\n` +
      `   • Leaflet dark map with color-coded pins, cluster markers, and density heatmap.\n` +
      `   • 5 interactive Recharts graphs with date range filters and clickable elements.\n\n` +
      `5. **AI Civic Assistant** (Right here!):\n` +
      `   • Grounded directly in live SQLite records to answer queries on complaints, wards, SLAs, and performance without hallucination.\n\n` +
      `### 📊 Live Municipal Stats:\n` +
      `• **Total Grievances**: **${counts.total}** (${counts.open} open, ${counts.inProgress} under repair, ${counts.resolved} resolved)\n` +
      `• **Top Wards**: ${topWards.map((w) => `${w.ward} (${w.count})`).join(", ")}\n` +
      `• **Top Categories**: ${topCats.map((c) => `${CATEGORIES[c.category]?.label || c.category} (${c.count})`).join(", ")}\n\n` +
      `👉 *Ask me anything about any module, specific issue numbers, or ward statistics!*`;

    return {
      reply,
      intent: "project_overview",
      data: {
        cardType: "project_info",
        suggestions: ["All engineers logins", "How many issues are open?", "Show average fix time", "How to report an issue"],
      },
    };
  }

  // 4e. Urgent & High-Priority Grievance Queue
  if (primaryIntent === "urgent_issues_list") {
    const list = await queries.getUrgentIssues(entities, 5);
    if (!list.length) {
      return {
        reply: "🎉 Great news! There are currently **no urgent or critical unresolved issues** recorded in the database.",
        intent: "urgent_issues_list",
        data: { cardType: "quick_actions", suggestions: ["Show all open issues", "How many issues are open?", "Average fix time"] },
      };
    }
    const lines = list.map((i, idx) =>
      `${idx + 1}. **[Issue #${i.id}](/issues/${i.id})**: **${i.title}**\n` +
      `   • 🚨 **Priority**: \`${i.priority}\` | 🏷️ **Category**: ${CATEGORIES[i.category]?.label || i.category}\n` +
      `   • 📍 **Location**: ${i.location}${i.ward ? ` (${i.ward})` : ""}\n` +
      `   • 👷 **Assignee**: ${i.assignedEngineer} | 📊 **Status**: \`${i.status}\``
    );
    return {
      reply: `🚨 **Urgent & High-Priority Grievances Requiring Immediate Action** (${list.length} listed):\n\n${lines.join("\n\n")}\n\n👉 *Click any issue link above to inspect evidence photos or dispatch field teams.*`,
      intent: "urgent_issues_list",
      data: { cardType: "issue_list", suggestions: ["Recommend what to fix first", "Show all open issues", "Department performance"] },
    };
  }

  // 4f. Open Grievances Listing
  if (primaryIntent === "list_open_issues") {
    const list = await queries.listIssues({ ...entities, status: "OPEN" }, 5);
    if (!list.length) {
      return {
        reply: "No open issues found matching your specified filters.",
        intent: "list_open_issues",
      };
    }
    const lines = list.map((i, idx) =>
      `${idx + 1}. **[Issue #${i.id}](/issues/${i.id})**: **${i.title}**\n` +
      `   • 🏷️ **Category**: ${CATEGORIES[i.category]?.label || i.category} | ⚡ **Priority**: \`${i.priority}\`\n` +
      `   • 📍 **Location**: ${i.location}${i.ward ? ` (${i.ward})` : ""} | 👍 **Upvotes**: ${i.upvotes}`
    );
    return {
      reply: `📋 **Active Open Grievances in Database** (Showing latest ${list.length}):\n\n${lines.join("\n\n")}\n\n👉 *Visit the **[Interactive Map](/map)** or **[Issues Explorer](/issues)** to inspect all tickets.*`,
      intent: "list_open_issues",
      data: { cardType: "issue_list", suggestions: ["Which issues are urgent?", "Average fix time", "Top wards"] },
    };
  }

  // 4g. Category-specific complaints listing
  if (primaryIntent === "search_issues_by_category") {
    const cat = entities.category || "ROAD";
    const catLabel = CATEGORIES[cat]?.label || cat;
    const list = await queries.listIssues({ category: cat }, 5);
    if (!list.length) {
      return {
        reply: `No complaints found recorded for category **${catLabel}**.`,
        intent: "search_issues_by_category",
      };
    }
    const lines = list.map((i, idx) =>
      `${idx + 1}. **[Issue #${i.id}](/issues/${i.id})**: **${i.title}**\n` +
      `   • 📊 **Status**: \`${i.status}\` | ⚡ **Priority**: \`${i.priority}\`\n` +
      `   • 📍 **Location**: ${i.location}${i.ward ? ` (${i.ward})` : ""}`
    );
    return {
      reply: `🔍 **Complaints filed under ${catLabel}** (Showing ${list.length} recent):\n\n${lines.join("\n\n")}\n\n👉 *View all matching reports at **[/issues?category=${cat}](/issues?category=${cat})**.*`,
      intent: "search_issues_by_category",
      data: { cardType: "issue_list", suggestions: ["Show all open issues", "Average fix time", "How to report an issue"] },
    };
  }

  // 4h. Latest Reports
  if (primaryIntent === "latest_issues") {
    const list = await queries.listIssues(entities, 5);
    const lines = list.map((i, idx) =>
      `${idx + 1}. **[Issue #${i.id}](/issues/${i.id})**: **${i.title}**\n` +
      `   • 🏷️ **Category**: ${CATEGORIES[i.category]?.label || i.category} | 📊 **Status**: \`${i.status}\`\n` +
      `   • 📍 **Location**: ${i.location}${i.ward ? ` (${i.ward})` : ""} | 🕒 **Reported**: ${new Date(i.createdAt).toLocaleDateString("en-IN")}`
    );
    return {
      reply: `🕒 **Latest Registered Civic Complaints** (Showing ${list.length} newest):\n\n${lines.join("\n\n")}\n\n👉 *You can monitor live real-time complaints on the **[Live Map](/map)**.*`,
      intent: "latest_issues",
      data: { cardType: "issue_list", suggestions: ["Which issues are urgent?", "How many issues are open?", "Report an issue"] },
    };
  }

  // 4i. Administrator Operational Attention Queue
  if (primaryIntent === "admin_attention") {
    const { pendingApproval, unassignedOpen } = await queries.getAdminAttentionQueue(5);
    const pendingLines = pendingApproval.length
      ? pendingApproval.map((p) => `• **[#${p.id}](/issues/${p.id})**: ${p.title} (${p.ward || "City"} · \`${p.priority}\`)`).join("\n")
      : "• *None awaiting approval at this time.*";
    const unassignedLines = unassignedOpen.length
      ? unassignedOpen.map((u) => `• **[#${u.id}](/issues/${u.id})**: ${u.title} (${CATEGORIES[u.category]?.label || u.category} · \`${u.priority}\`)`).join("\n")
      : "• *All approved open tickets have been dispatched.*";

    return {
      reply: `🛡️ **Administrator Operational Attention Queue**:\n\n` +
        `**1. Awaiting Approval / Verification (${pendingApproval.length} pending)**:\n${pendingLines}\n\n` +
        `**2. Unassigned Open Work Orders (${unassignedOpen.length} tickets)**:\n${unassignedLines}\n\n` +
        `👉 *Open the **[Admin Control Panel](/admin)** to execute one-click approvals, rejections, or engineer assignments.*`,
      intent: "admin_attention",
      data: { cardType: "quick_actions", suggestions: ["Pending approval count", "All engineers logins", "Department performance"] },
    };
  }

  // 4j. Smart Triage Recommendations
  if (primaryIntent === "smart_recommendations") {
    const recs = await queries.getSmartRecommendations();
    let reply = `💡 **CivicFix AI Smart Triage & City Action Recommendations**:\n\n` +
      `1. 🚨 **Immediate Life-Safety Hazards**:\n`;
    if (recs.criticals.length) {
      reply += recs.criticals.map((c) => `   • **[#${c.id}](/issues/${c.id})**: ${c.title} (${c.ward || "City"})`).join("\n") + "\n";
    } else {
      reply += "   • *No critical life hazards pending immediate intervention.*\n";
    }
    reply += `\n2. 👥 **High Citizen Priority (Upvoted Complaints)**:\n`;
    if (recs.highVotes.length) {
      reply += recs.highVotes.map((h) => `   • **[#${h.id}](/issues/${h.id})**: ${h.title} (👍 ${h.upvotes} upvotes)`).join("\n") + "\n";
    } else {
      reply += "   • *Citizen upvote threshold is currently balanced.*\n";
    }
    reply += `\n3. 📍 **Recurrent Problem Hotspots**:\n`;
    if (recs.repeats.length) {
      reply += recs.repeats.slice(0, 2).map((r) => `   • **${r.location}** (${r.ward}): ${r.count} repeat complaints recorded`).join("\n") + "\n";
    } else {
      reply += "   • *No severe recurrent clustering detected this week.*\n";
    }
    reply += `\n🎯 **Recommendation**: Dispatch field engineers to the critical tickets first, then bundle repairs around recurring hotspot locations to save travel time.`;

    return {
      reply,
      intent: "smart_recommendations",
      data: { cardType: "quick_actions", suggestions: ["Which issues are urgent?", "Average fix time", "Department performance"] },
    };
  }

  // 4k. Explanation of Priority Scoring
  if (primaryIntent === "explain_priority") {
    return {
      reply: `⚡ **How CivicFix AI Determines Complaint Priority & Urgency**:\n\n` +
        `CivicFix evaluates each complaint through a multi-factor triage algorithm:\n\n` +
        `1. **Hazard NLP Scoring**:\n` +
        `   • 🚨 **CRITICAL (Score ~92)**: Life-safety hazards including live/sparking electrical wires, sinkholes, gas leaks, structure collapse, and burst water mains.\n` +
        `   • 🟠 **HIGH (Score ~76)**: Major infrastructure outages including unlit transit roads, drinking water cutoffs, sewage overflows, and severe road craters.\n` +
        `   • 🟡 **MEDIUM (Score ~50)**: Standard maintenance including non-functional park equipment, minor littering, and faded road dividers.\n` +
        `   • 🟢 **LOW (Score ~32)**: General cosmetic grievances or brief non-urgent notices.\n\n` +
        `2. **Community Signal Boost**:\n` +
        `   • Tickets gaining **≥10 community upvotes** are automatically promoted to **HIGH**.\n` +
        `   • Tickets gaining **≥25 upvotes** are escalated to **CRITICAL** for mandatory municipal escalation.\n\n` +
        `3. **Aging SLA Backlog Boost**:\n` +
        `   • Medium tickets unresolved after 30 days are automatically bumped to High priority.`,
      intent: "explain_priority",
      data: { cardType: "quick_actions", suggestions: ["Which issues are urgent?", "Recommend what to fix first", "SLA timelines"] },
    };
  }

  // 4l. Technologies & Architecture
  if (primaryIntent === "tech_stack") {
    return {
      reply: `🛠️ **CivicFix System Architecture & Technology Stack**:\n\n` +
        `• **Frontend**: React 18, Vite, Tailwind CSS with Liquid Glassmorphism 2.0 design system, Framer Motion animations, Lucide React icons.\n` +
        `• **Mapping**: Leaflet + React-Leaflet with Carto Dark theme, cluster markers, and HTML5 Canvas density heatmaps.\n` +
        `• **Analytics**: Recharts (Pie, Bar, Line, Area, Horizontal Bar) with responsive date filtering and interactive drill-down navigation.\n` +
        `• **Backend REST API**: Node.js, Express.js, JWT Authentication with role-based access control (Citizen, Engineer, Admin), Helmet security, express-rate-limit.\n` +
        `• **Database & ORM**: SQLite + Prisma ORM (270+ Bangalore municipal complaint records, 5 field engineers, status audit logs).\n` +
        `• **AI & NLP Engine**: Dual-layer architecture combining deterministic local Levenshtein NLP + live SQL analytics with optional Google Gemini 1.5 Flash generative synthesis.`,
      intent: "tech_stack",
      data: { cardType: "quick_actions", suggestions: ["What is the main objective?", "Show open issues", "All engineers logins"] },
    };
  }

  // 4m. Main Objective & Problem Statement
  if (primaryIntent === "project_purpose") {
    return {
      reply: `🎯 **CivicFix – Main Objective & Problem Solved**:\n\n` +
        `### The Problem:\n` +
        `In metropolitan cities like Bengaluru, civic grievances (potholes, streetlights, garbage, water leaks) frequently suffer from:\n` +
        `• Fragmented reporting channels with zero transparency.\n` +
        `• Duplicate reports clogging municipal inboxes.\n` +
        `• Unaccountable delays with missing before-and-after resolution proof.\n\n` +
        `### The CivicFix Solution:\n` +
        `CivicFix bridges citizens and city engineers through an end-to-end transparent workflow:\n` +
        `• **AI Auto-Classification & Duplicate Radar**: Automatically routes reports to the right department and prevents duplicate tickets within 100 meters.\n` +
        `• **Accountable 7-Stage Workflow**: \`REPORTED → PENDING → APPROVED → ASSIGNED → IN_PROGRESS → RESOLVED → VERIFIED\`.\n` +
        `• **Mandatory Photographic Proof**: Field engineers must upload verified "after" repair photos before closing work orders.\n` +
        `• **Citizen Verification & Gamification**: Citizens confirm repairs and earn civic points and badges on the municipal leaderboard.`,
      intent: "project_purpose",
      data: { cardType: "quick_actions", suggestions: ["What technologies are used?", "Show all open issues", "How to report an issue"] },
    };
  }

  // 5. Counts: Open, Being Fixed (In Progress), Solved (Resolved), Pending, Rejected, Overview
  if (
    primaryIntent === "count_open" ||
    primaryIntent === "count_in_progress" ||
    primaryIntent === "count_resolved" ||
    primaryIntent === "count_pending" ||
    primaryIntent === "count_rejected" ||
    primaryIntent === "counts_overview" ||
    primaryIntent === "ward_overview" ||
    primaryIntent === "category_overview"
  ) {
    // Guest privacy rule: pending & rejected numbers are administrative
    if (!user && (primaryIntent === "count_pending" || primaryIntent === "count_rejected")) {
      return {
        reply: "🔒 Pending verification and rejected statistics are restricted to Municipal Administrators.",
        intent: "privacy_restricted",
      };
    }

    const counts = await queries.getStatusCounts(entities);

    // Optional LLM enhancement if key configured
    const llmResult = await tryLLMEnhancement(message, counts, entities);
    if (llmResult) {
      return {
        reply: llmResult,
        intent: primaryIntent,
        data: formatters.formatStatusCounts(counts, entities).data,
      };
    }

    return formatters.formatStatusCounts(counts, entities);
  }

  // 6. Resolution Metrics
  if (primaryIntent === "resolution_metrics") {
    const metrics = await queries.getResolutionMetrics(entities);
    return formatters.formatResolutionMetrics(metrics, entities);
  }

  // 7. Oldest Unresolved & Backlog
  if (primaryIntent === "oldest_unresolved") {
    if (message.toLowerCase().includes("backlog") || message.toLowerCase().includes("buckets")) {
      const buckets = await queries.getBacklogBuckets(entities);
      return formatters.formatBacklogBuckets(buckets);
    }
    const oldest = await queries.getOldestUnresolved(entities);
    return formatters.formatOldestUnresolved(oldest);
  }

  // 8. Top Wards, Categories & Department Performance
  if (primaryIntent === "top_wards") {
    const topWards = await queries.getTopWards(entities, 5);
    return formatters.formatTopWards(topWards, entities);
  }

  if (primaryIntent === "department_performance") {
    const depts = await queries.getDepartmentOverview();
    return formatters.formatDepartmentOverview(depts);
  }

  if (primaryIntent === "top_categories") {
    const topCats = await queries.getTopCategories(entities, 5);
    return formatters.formatTopCategories(topCats, entities);
  }

  if (primaryIntent === "repeat_hotspots") {
    const repeats = await queries.getRepeatProblemLocations(entities);
    if (!repeats.length) {
      return { reply: "No recurring problem hotspots detected at this time.", intent: "repeat_hotspots" };
    }
    const reply = `🔁 **Recurring Problem Hotspots**:\n` +
      repeats.map((r, i) => `${i + 1}. **${r.location}** (${r.ward || "City"}): ${r.count} complaints (${r.categories.join(", ")})`).join("\n");
    return {
      reply,
      intent: "repeat_hotspots",
      data: { cardType: "hotspots", hotspots: repeats },
    };
  }

  // 9. Emergency & Hazard Protocols
  const lowerMsg = message.toLowerCase();
  const isEmergency = /(live wire|electric shock|sparking|gas leak|cylinder leak|burst pipe|open manhole|sinkhole|tree collapse|falling tree|flooding|flood hazard|dangerous)/i.test(lowerMsg);
  if (isEmergency && !primaryIntent.startsWith("faq_")) {
    return {
      reply: `🚨 **EMERGENCY HAZARD NOTICE**:\n\n` +
        `If you are observing an active life-safety hazard, please **stay clear** and contact official municipal emergency desks immediately:\n` +
        `• ⚡ **BESCOM Electricity Emergencies**: Call **1912**\n` +
        `• 💧 **BWSSB Water & Sewage Helpline**: Call **1916**\n` +
        `• 🏢 **BBMP Central Disaster Control**: Call **1533** / 080-22660000\n` +
        `• 🚒 **Fire & Emergency Services**: Call **101**\n` +
        `• 🚓 **Police / Ambulance**: Call **112**\n\n` +
        `To dispatch field engineers via CivicFix, please click **[+ Report Issue](/report)** immediately with **Priority: Critical** so admins receive instant alert notifications.`,
      intent: "emergency",
      data: {
        cardType: "emergency_helplines",
        suggestions: ["How to report an issue", "Issues in Koramangala", "Show active complaints"],
      },
    };
  }

  // 9b. Master Website Directory & FAQs
  if (primaryIntent === "all_website_queries") {
    const counts = await queries.getStatusCounts({});
    const reply =
      `🌐 **CivicFix Master Website Directory & Frequently Asked Questions**:\n\n` +
      `Here is everything you can ask me and explore on the CivicFix platform:\n\n` +
      `### 1. 🔑 **Login Credentials & Access**\n` +
      `• **Citizen**: \`user@civicfix.in\` / \`user123\` ([Dashboard](/dashboard))\n` +
      `• **Admin**: \`admin@civicfix.in\` / \`admin123\` ([Admin Panel](/admin))\n` +
      `• **Engineer**: \`engineer@civicfix.in\` / \`engineer123\` ([Engineer Panel](/engineer))\n` +
      `• 👉 *Visit the [Login Page](/login) to sign in or use the 1-click Demo Fill buttons.*\n\n` +
      `### 2. 📊 **Graphs & Interactive Analytics**\n` +
      `• Live 5 Recharts graphs on the **[City Analytics Page](/analytics)**:\n` +
      `  - 🥧 Category Distribution Pie Chart\n` +
      `  - 📊 Monthly Report Statistics (7-month breakdown)\n` +
      `  - 📈 Resolution Velocity Trend Line\n` +
      `  - 🌊 14-Day Weekly Influx Area Chart\n` +
      `  - 🏢 Department Performance & SLA Compliance\n` +
      `• Also embedded directly on the **[Homepage Live Analytics Section](/#analytics)**.\n\n` +
      `### 3. 🗺️ **Smart Dark Geospatial Map**\n` +
      `• View complaints on the **[Interactive City Map](/map)** featuring Carto Dark Matter, Heatmap density layer, clustered markers, and 25 Bengaluru sample points in **Demo Mode**.\n\n` +
      `### 4. 📝 **Report & Citizen Workflows**\n` +
      `• Click **[+ Report Issue](/report)** to log grievances with auto GPS & AI category triage.\n` +
      `• Track 7-stage workflow: *Reported → Approved → Assigned → In Progress → Resolved → Verified*.\n` +
      `• Earn points & badges on the **[Citizen Leaderboard](/dashboard?tab=leaderboard)**.\n\n` +
      `### 5. 📑 **Administrative Tools & Export**\n` +
      `• Triage pending queue, detect duplicates, dispatch ward engineers, and export CSV/PDF reports at **[/admin](/admin)**.\n\n` +
      `### 💡 **Common Questions You Can Ask Me**:\n` +
      `• *"Where are the graphs?"*\n` +
      `• *"What are the login passwords?"*\n` +
      `• *"Where is the map and how do I use it?"*\n` +
      `• *"What categories can I report?"*\n` +
      `• *"How does citizen verification work?"*\n` +
      `• *"How many issues are open right now?"*\n` +
      `• *"What is the average fix time?"*\n` +
      `• *"Official municipal emergency helpline numbers"*\n\n` +
      `📊 **Live Database Snapshot**: **${counts.total} complaints recorded** across 12 wards and 8 categories.`;

    return {
      reply,
      intent: "all_website_queries",
      data: {
        cardType: "website_guide",
        suggestions: [
          "Where are the graphs?",
          "What are the login passwords?",
          "Where is the map?",
          "What categories can I report?",
          "How many issues are open?",
          "All engineers logins",
        ],
      },
    };
  }

  // 10. Platform FAQs & Rules
  const FAQ_INTENT_MAP = {
    faq_about: "What is CivicFix?",
    faq_how_it_works: "How does this website work?",
    faq_where_graphs: "Where are the graphs and analytics?",
    faq_where_map: "Where is the map and how do I use it?",
    faq_credentials: "What are the login emails and passwords?",
    faq_categories: "What categories can I report?",
    faq_verification: "How does citizen verification work?",
    faq_leaderboard: "How does the Leaderboard and Points system work?",
    faq_export: "How can I export or download municipal reports?",
    faq_demo_mode: "What is Demo Mode on the map?",
    faq_helplines: "What are the official municipal emergency helpline numbers?",
    faq_sla: "What are the target SLA deadlines for each department?",
    faq_sparking_wire: "What should I do if a live power wire is sparking?",
    faq_duplicate: "How does AI detect duplicate complaints?",
    faq_engineer_workflow: "How do field engineers receive and update work orders?",
    faq_urgent_hazard: "How do I report an urgent life-safety hazard?",
    faq_report: "How do I report a civic issue?",
    faq_approval: "How does the approval process work?",
    faq_roles: "What are the roles in CivicFix?",
    faq_photos: "What are the rules for uploading photos?",
    faq_privacy: "How is my privacy protected?",
  };

  if (FAQ_INTENT_MAP[primaryIntent]) {
    const matched = FAQS.find((f) => f.question === FAQ_INTENT_MAP[primaryIntent]);
    if (matched) return formatters.formatFAQ(matched);
  }

  for (const faq of FAQS) {
    if (faq.keywords.some((kw) => lowerMsg.includes(kw))) {
      return formatters.formatFAQ(faq);
    }
  }

  if (primaryIntent.startsWith("faq_")) {
    const faqItem = FAQS.find((f) => f.keywords.some((kw) => lowerMsg.includes(kw))) || FAQS[0];
    return formatters.formatFAQ(faqItem);
  }

  // 11. Greetings & Thanks
  if (primaryIntent === "greeting") {
    return formatters.formatGreeting(user);
  }

  if (primaryIntent === "thanks") {
    return {
      reply: "You're very welcome! Feel free to ask about open complaints, ward rankings, Google Maps directions, or resolution SLAs anytime.",
      intent: "thanks",
      data: {
        suggestions: ["How many issues are open?", "Issues in Koramangala", "Average fix time"],
      },
    };
  }

  // 12. Intelligent Keyword & Database Grounded Fallback
  // When a user writes in words, synthesize project-related knowledge and database records
  try {
    const [liveStats, topCategory] = await Promise.all([
      queries.getStatusCounts({}),
      queries.getTopCategories({}, 1),
    ]);

    const topCatName = CATEGORIES[topCategory[0]?.category]?.label || "Road Damage & Potholes";
    const topCatCount = topCategory[0]?.count || 0;

    // Extract significant search words from the user's message
    const searchWords = lowerMsg
      .replace(/[^a-z0-9\s]/g, " ")
      .split(/\s+/)
      .filter((w) => w.length > 2 && !["what", "when", "where", "which", "how", "the", "and", "for", "are", "you", "tell", "give", "show", "with", "this", "that", "like", "write", "words", "can", "have"].includes(w));

    // Check specific project knowledge topics
    const topicAnswers = [];

    if (lowerMsg.includes("engineer") || lowerMsg.includes("login") || lowerMsg.includes("credential")) {
      topicAnswers.push(
        `👷 **Engineer Accounts & Logins**:\n` +
        `• 5 Field Engineers are registered: **Engineer Suresh** (\`engineer@civicfix.in\`), **Eng. Rajesh Rao** (\`engineer.water@civicfix.in\`), **Eng. Deepa Hegde** (\`engineer.sanitation@civicfix.in\`), **Eng. Kiran Kumar** (\`engineer.electric@civicfix.in\`), and **Eng. Priya Nair** (\`engineer.pwd@civicfix.in\`).\n` +
        `• All share default password: \`engineer123\`\n` +
        `• Access the Field Workspace at **[/engineer](/engineer)**.`
      );
    }

    if (lowerMsg.includes("map") || lowerMsg.includes("heatmap") || lowerMsg.includes("gps") || lowerMsg.includes("pin")) {
      topicAnswers.push(
        `🗺️ **Smart Dark Map Module**:\n` +
        `• Features a modern dark basemap (Carto Dark Matter, Satellite, OSM, Light).\n` +
        `• Color-coded category pins, dynamic marker clustering, and a live toggleable **Heatmap layer**.\n` +
        `• Filter by status, priority, ward, or search locations at **[/map](/map)**.`
      );
    }

    if (lowerMsg.includes("analytics") || lowerMsg.includes("chart") || lowerMsg.includes("graph") || lowerMsg.includes("trend") || lowerMsg.includes("kpi")) {
      topicAnswers.push(
        `📊 **Interactive Analytics Module**:\n` +
        `• 5 interactive Recharts graphs: Category Distribution Pie, Monthly Report Bar, Issue Resolution Trend Line, 14-Day Weekly Area, and Department Performance Horizontal Bar.\n` +
        `• Real-time date range filters (7D, 30D, 90D, custom) and clickable chart elements at **[/analytics](/analytics)**.`
      );
    }

    if (lowerMsg.includes("duplicate") || lowerMsg.includes("radar") || lowerMsg.includes("spam")) {
      topicAnswers.push(
        `🔍 **AI Duplicate Detection Radar**:\n` +
        `• Automatically checks incoming reports against active complaints within a ~100m GPS radius filed in the last 14 days.\n` +
        `• Scores category, ward, GPS distance, and text similarity to alert admins and avoid duplicate dispatching.`
      );
    }

    if (lowerMsg.includes("badge") || lowerMsg.includes("point") || lowerMsg.includes("leaderboard") || lowerMsg.includes("score") || lowerMsg.includes("rank")) {
      topicAnswers.push(
        `🏆 **Citizen Gamification & Badges**:\n` +
        `• Earn **+10 pts** for filing a complaint, **+25 pts** when verified resolved, and **+3 pts** per community upvote.\n` +
        `• Unlock achievement badges (*Civic Pioneer*, *Active Citizen*, *Ward Guardian*, *Civic Champion*, *Impact Maker*) on the **[Citizen Leaderboard](/dashboard?tab=leaderboard)**.`
      );
    }

    if (lowerMsg.includes("export") || lowerMsg.includes("pdf") || lowerMsg.includes("csv") || lowerMsg.includes("receipt")) {
      topicAnswers.push(
        `📑 **Reporting & Export System**:\n` +
        `• Administrators can export full active and archive datasets to CSV.\n` +
        `• Engineers and admins can generate printable PDF executive summaries and official signed work completion receipts.`
      );
    }

    if (lowerMsg.includes("sla") || lowerMsg.includes("deadline") || lowerMsg.includes("turnaround")) {
      topicAnswers.push(
        `⏱️ **Department SLAs**:\n` +
        `• Gas/Pipeline: **1 day** | Sanitation & Waste: **2 days** | Electricity: **2 days** | Street Lights: **3 days** | Water Supply: **4 days** | Roads: **7 days** | Parks: **10 days**.`
      );
    }

    // Search database issues matching words
    let matchingIssues = [];
    if (searchWords.length > 0) {
      const orClauses = searchWords.slice(0, 3).map((w) => ({
        OR: [
          { title: { contains: w } },
          { location: { contains: w } },
          { description: { contains: w } },
        ],
      }));

      matchingIssues = await prisma.issue.findMany({
        where: { OR: orClauses.map((c) => c.OR).flat() },
        take: 3,
        select: { id: true, title: true, status: true, ward: true, category: true },
        orderBy: { upvotes: "desc" },
      });
    }

    let reply = "";
    if (topicAnswers.length > 0) {
      reply = `Here is what I found in the **CivicFix Project** related to your query:\n\n` +
        topicAnswers.join("\n\n");
    } else {
      reply = `Here are all details and answers regarding the **CivicFix Platform** and live city records:\n\n` +
        `CivicFix is an AI-assisted municipal grievance resolution platform featuring:\n` +
        `• 👤 **Citizen Workspace**: AI triage reporting, photo proof, tracking timeline, upvoting & badges at **[/dashboard](/dashboard)**.\n` +
        `• 🛡️ **Admin Console**: Pending queue review, duplicate radar, engineer dispatch, audit logs & CSV/PDF exports at **[/admin](/admin)**.\n` +
        `• 👷 **Engineer Workspace**: Work orders, category SLA countdowns, before/after proof & completion sign-off at **[/engineer](/engineer)**.\n` +
        `• 🗺️ **Smart Dark Map**: Clustered pins & density heatmaps across 12 Bengaluru wards at **[/map](/map)**.\n` +
        `• 📊 **Interactive Analytics**: 5 Recharts graphs with date range filters & live SQLite data at **[/analytics](/analytics)**.`;
    }

    if (matchingIssues.length > 0) {
      reply += `\n\n📌 **Matching Database Records**:\n` +
        matchingIssues.map((iss) => `• [Issue #${iss.id}](/issues/${iss.id}): **${iss.title}** (${iss.status} · ${iss.ward || "City"})`).join("\n");
    }

    reply += `\n\n📈 **Live Database Snapshot**: **${liveStats.total} total complaints** (${liveStats.open} open, ${liveStats.inProgress} active repairs, ${liveStats.resolved} resolved). Top category: **${topCatName}** (${topCatCount}).\n\n` +
      `💡 *Try asking: "All engineers logins", "What is this project?", "How many issues are open?", "Average fix time", or "How to report an issue".*`;

    return {
      reply,
      intent: "smart_overview",
      data: {
        cardType: "status_bar",
        suggestions: [
          "All engineers logins",
          "What is this project?",
          "How many issues are open?",
          "Show average fix time",
        ],
      },
    };
  } catch {
    return formatters.formatFallback();
  }
}

/**
 * Multi-provider LLM Enhancement (Gemini API & OpenAI)
 * strictly grounded in compact database snapshot. Never invent numbers.
 */
async function tryLLMEnhancement(message, liveStats, entities) {
  // 1. Check Gemini API key
  const geminiKey = process.env.GEMINI_API_KEY;
  if (geminiKey) {
    try {
      const prompt = `You are the CivicFix Municipal AI Assistant.
Answer the citizen's question strictly using this live data snapshot from the municipal database:
${JSON.stringify({ liveStats, entities })}
Never fabricate numbers, dates, or wards. Be helpful, concise, and friendly. Answer in crisp Markdown with emojis.
Citizen Question: "${message}"`;

      const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${geminiKey}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
        }),
      });

      if (res.ok) {
        const json = await res.json();
        const text = json.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
        if (text) return text;
      }
    } catch {}
  }

  // 2. Check OpenAI API key
  const openAiKey = process.env.OPENAI_API_KEY;
  if (openAiKey) {
    try {
      const systemPrompt = `You are the CivicFix Municipal Assistant.
Answer the citizen's question strictly using this live data snapshot from the municipal database:
${JSON.stringify({ liveStats, entities })}
Never fabricate numbers, dates, or wards. If the data is not in the snapshot, state that politely. Be concise and friendly.`;

      const res = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${openAiKey}`,
        },
        body: JSON.stringify({
          model: "gpt-4o-mini",
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: message },
          ],
          max_tokens: 350,
          temperature: 0.2,
        }),
      });

      if (res.ok) {
        const json = await res.json();
        return json.choices?.[0]?.message?.content?.trim() || null;
      }
    } catch {}
  }

  return null; // Gracefully fallback to deterministic reasoning engine
}
