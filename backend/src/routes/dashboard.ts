import { Router, type IRouter } from "express";
import { desc } from "drizzle-orm";
import { db, visitorPassesTable, complaintsTable } from "../db";
import { GetResidentDashboardQueryParams } from "../schemas";

const router: IRouter = Router();

router.get("/dashboard/resident", async (req, res): Promise<void> => {
  const query = GetResidentDashboardQueryParams.safeParse(req.query);
  if (!query.success) {
    res.status(400).json({ error: query.error.message });
    return;
  }

  const { flatNumber, residentId } = query.data;

  const allPasses = await db
    .select()
    .from(visitorPassesTable)
    .orderBy(desc(visitorPassesTable.createdAt));

  const allComplaints = await db
    .select()
    .from(complaintsTable)
    .orderBy(desc(complaintsTable.createdAt));

  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);

  let residentPasses = flatNumber
    ? allPasses.filter((p) => p.flatNumber.toLowerCase() === flatNumber.toLowerCase())
    : allPasses;

  let residentComplaints = flatNumber
    ? allComplaints.filter((c) => c.flatNumber.toLowerCase() === flatNumber.toLowerCase())
    : allComplaints;

  if (residentId) {
    residentComplaints = residentComplaints.filter((c) => c.residentId === residentId);
  }

  const activePasses = residentPasses.filter((p) => p.status === "Active" || p.status === "Entered").length;
  const visitorsToday = residentPasses.filter((p) => new Date(p.createdAt) >= todayStart).length;
  const activeComplaints = residentComplaints.filter((c) => c.status === "Open" || c.status === "In Progress").length;

  res.json({
    activePasses,
    visitorsToday,
    activeComplaints,
    recentPasses: residentPasses.slice(0, 5),
    recentComplaints: residentComplaints.slice(0, 5),
  });
});

router.get("/dashboard/admin", async (_req, res): Promise<void> => {
  const allPasses = await db
    .select()
    .from(visitorPassesTable)
    .orderBy(desc(visitorPassesTable.createdAt));

  const allComplaints = await db
    .select()
    .from(complaintsTable)
    .orderBy(desc(complaintsTable.createdAt));

  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);

  const openComplaints = allComplaints.filter((c) => c.status === "Open").length;
  const inProgressComplaints = allComplaints.filter((c) => c.status === "In Progress").length;
  const resolvedComplaints = allComplaints.filter((c) => c.status === "Resolved").length;
  const activeVisitors = allPasses.filter((p) => p.status === "Entered").length;
  const visitorsToday = allPasses.filter((p) => new Date(p.createdAt) >= todayStart).length;

  // Generate visitor trend for last 7 days
  const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const visitorTrend = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    d.setHours(0, 0, 0, 0);
    const nextDay = new Date(d);
    nextDay.setDate(nextDay.getDate() + 1);
    const count = allPasses.filter((p) => {
      const created = new Date(p.createdAt);
      return created >= d && created < nextDay;
    }).length;
    visitorTrend.push({ day: days[d.getDay()], count });
  }

  res.json({
    openComplaints,
    inProgressComplaints,
    resolvedComplaints,
    activeVisitors,
    visitorsToday,
    recentComplaints: allComplaints.slice(0, 5),
    recentVisitorLogs: allPasses.slice(0, 8),
    visitorTrend,
  });
});

router.get("/dashboard/guard", async (_req, res): Promise<void> => {
  const allPasses = await db
    .select()
    .from(visitorPassesTable)
    .orderBy(desc(visitorPassesTable.createdAt));

  const activeVisitorsNow = allPasses.filter((p) => p.status === "Entered").length;
  const recentScans = allPasses.filter((p) => p.guardAction !== null).slice(0, 10);

  res.json({
    activeVisitorsNow,
    recentScans,
  });
});

export default router;
