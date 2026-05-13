import { Router, type IRouter } from "express";
import { eq, desc } from "drizzle-orm";
import { db, visitorPassesTable } from "../db";
import {
  ListVisitorPassesQueryParams,
  CreateVisitorPassBody,
  UpdateVisitorPassStatusBody,
} from "../schemas";

const router: IRouter = Router();

function generatePassId(): string {
  const num = Math.floor(10000 + Math.random() * 90000);
  return `SST-${new Date().getFullYear()}-${num}`;
}

router.get("/visitor-passes", async (req, res): Promise<void> => {
  const query = ListVisitorPassesQueryParams.safeParse(req.query);
  if (!query.success) {
    res.status(400).json({ error: query.error.message });
    return;
  }

  const { status, flatNumber, search } = query.data;

  let passes = await db
    .select()
    .from(visitorPassesTable)
    .orderBy(desc(visitorPassesTable.createdAt));

  // Auto-expire passes where validUntil has passed and status is Active/Entered
  const now = new Date();
  passes = await Promise.all(
    passes.map(async (p) => {
      if (
        (p.status === "Active" || p.status === "Entered" || p.status === "Exited") &&
        new Date(p.validUntil) < now
      ) {
        const timeline = (p.activityTimeline as Array<{ event: string; timestamp: string; actor?: string }>) || [];
        timeline.push({ event: "Pass Expired", timestamp: now.toISOString() });
        const [updated] = await db
          .update(visitorPassesTable)
          .set({ status: "Expired", activityTimeline: timeline })
          .where(eq(visitorPassesTable.id, p.id))
          .returning();
        return updated;
      }
      return p;
    })
  );

  if (status) {
    passes = passes.filter((p) => p.status === status);
  }
  if (flatNumber) {
    passes = passes.filter((p) =>
      p.flatNumber.toLowerCase().includes(flatNumber.toLowerCase())
    );
  }
  if (search) {
    const s = search.toLowerCase();
    passes = passes.filter(
      (p) =>
        p.visitorName.toLowerCase().includes(s) ||
        p.passId.toLowerCase().includes(s) ||
        p.residentName.toLowerCase().includes(s) ||
        (p.vehicleNumber || "").toLowerCase().includes(s)
    );
  }

  res.json(passes);
});

router.post("/visitor-passes", async (req, res): Promise<void> => {
  const parsed = CreateVisitorPassBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const data = parsed.data;
  const passId = generatePassId();
  const now = new Date().toISOString();
  const timeline = [{ event: "Pass Created", timestamp: now }];

  const [pass] = await db
    .insert(visitorPassesTable)
    .values({
      passId,
      visitorName: data.visitorName,
      visitorMobile: data.visitorMobile,
      residentName: data.residentName,
      residentMobile: data.residentMobile,
      flatNumber: data.flatNumber,
      wing: data.wing ?? "",
      purpose: data.purpose,
      vehicleNumber: data.vehicleNumber ?? null,
      numberOfVisitors: data.numberOfVisitors,
      validFrom: data.validFrom,
      validUntil: data.validUntil,
      status: "Active",
      activityTimeline: timeline,
      createdBy: data.createdBy ?? null,
    })
    .returning();

  res.status(201).json(pass);
});

router.get("/visitor-passes/:passId", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.passId) ? req.params.passId[0] : req.params.passId;

  const [pass] = await db
    .select()
    .from(visitorPassesTable)
    .where(eq(visitorPassesTable.passId, raw));

  if (!pass) {
    // Try by numeric id as fallback
    const numId = parseInt(raw, 10);
    if (!isNaN(numId)) {
      const [byId] = await db
        .select()
        .from(visitorPassesTable)
        .where(eq(visitorPassesTable.id, numId));
      if (byId) {
        res.json(byId);
        return;
      }
    }
    res.status(404).json({ error: "Visitor pass not found" });
    return;
  }

  res.json(pass);
});

router.patch("/visitor-passes/:passId", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.passId) ? req.params.passId[0] : req.params.passId;

  const body = UpdateVisitorPassStatusBody.safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ error: body.error.message });
    return;
  }

  const [existing] = await db
    .select()
    .from(visitorPassesTable)
    .where(eq(visitorPassesTable.passId, raw));

  if (!existing) {
    res.status(404).json({ error: "Visitor pass not found" });
    return;
  }

  const { action, guardName } = body.data;
  const now = new Date().toISOString();
  const timeline = (existing.activityTimeline as Array<{ event: string; timestamp: string; actor?: string }>) || [];
  let newStatus = existing.status;
  const updates: Partial<typeof existing> = {};

  if (action === "approve_entry") {
    if (existing.status !== "Active" && existing.status !== "Exited") {
      res.status(400).json({ error: `Cannot approve entry for pass with status: ${existing.status}` });
      return;
    }
    newStatus = "Entered";
    updates.entryTime = now;
    timeline.push({ event: "Entry Approved", timestamp: now, actor: guardName ?? "Guard" });
  } else if (action === "mark_exit") {
    if (existing.status !== "Entered") {
      res.status(400).json({ error: `Cannot mark exit for pass with status: ${existing.status}` });
      return;
    }
    newStatus = "Exited";
    updates.exitTime = now;
    timeline.push({ event: "Exit Marked", timestamp: now, actor: guardName ?? "Guard" });
  } else if (action === "deny_entry") {
    if (existing.status === "Cancelled" || existing.status === "Expired") {
      res.status(400).json({ error: `Cannot deny entry for pass with status: ${existing.status}` });
      return;
    }
    timeline.push({ event: "Entry Denied", timestamp: now, actor: guardName ?? "Guard" });
  } else if (action === "cancel") {
    if (existing.status === "Cancelled" || existing.status === "Expired") {
      res.status(400).json({ error: `Pass is already ${existing.status}` });
      return;
    }
    newStatus = "Cancelled";
    timeline.push({ event: "Pass Cancelled", timestamp: now });
  }

  const [updated] = await db
    .update(visitorPassesTable)
    .set({ ...updates, status: newStatus, guardAction: action, activityTimeline: timeline })
    .where(eq(visitorPassesTable.id, existing.id))
    .returning();

  res.json(updated);
});

export default router;
