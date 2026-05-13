import { Router, type IRouter } from "express";
import { eq, desc } from "drizzle-orm";
import { db, complaintsTable } from "../db";
import {
  ListComplaintsQueryParams,
  CreateComplaintBody,
  UpdateComplaintBody,
} from "../schemas";

const router: IRouter = Router();

function generateComplaintId(): string {
  const num = Math.floor(1000 + Math.random() * 9000);
  return `CMP-${num}`;
}

router.get("/complaints", async (req, res): Promise<void> => {
  const query = ListComplaintsQueryParams.safeParse(req.query);
  if (!query.success) {
    res.status(400).json({ error: query.error.message });
    return;
  }

  const { status, category, priority, search, residentId } = query.data;

  let complaints = await db
    .select()
    .from(complaintsTable)
    .orderBy(desc(complaintsTable.createdAt));

  if (status) {
    complaints = complaints.filter((c) => c.status === status);
  }
  if (category) {
    complaints = complaints.filter((c) => c.category === category);
  }
  if (priority) {
    complaints = complaints.filter((c) => c.priority === priority);
  }
  if (residentId) {
    complaints = complaints.filter((c) => c.residentId === residentId);
  }
  if (search) {
    const s = search.toLowerCase();
    complaints = complaints.filter(
      (c) =>
        c.complaintId.toLowerCase().includes(s) ||
        c.residentName.toLowerCase().includes(s) ||
        c.title.toLowerCase().includes(s) ||
        c.description.toLowerCase().includes(s)
    );
  }

  res.json(complaints);
});

router.post("/complaints", async (req, res): Promise<void> => {
  const parsed = CreateComplaintBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const data = parsed.data;
  const complaintId = generateComplaintId();
  const now = new Date().toISOString();
  const timeline = [{ status: "Open", timestamp: now, note: "Complaint submitted through the app" }];

  const [complaint] = await db
    .insert(complaintsTable)
    .values({
      complaintId,
      residentName: data.residentName,
      residentId: data.residentId ?? null,
      flatNumber: data.flatNumber,
      category: data.category,
      title: data.title,
      description: data.description,
      priority: data.priority,
      preferredVisitTime: data.preferredVisitTime ?? null,
      status: "Open",
      statusTimeline: timeline,
    })
    .returning();

  res.status(201).json(complaint);
});

router.get("/complaints/:complaintId", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.complaintId) ? req.params.complaintId[0] : req.params.complaintId;

  const [complaint] = await db
    .select()
    .from(complaintsTable)
    .where(eq(complaintsTable.complaintId, raw));

  if (!complaint) {
    const numId = parseInt(raw, 10);
    if (!isNaN(numId)) {
      const [byId] = await db
        .select()
        .from(complaintsTable)
        .where(eq(complaintsTable.id, numId));
      if (byId) {
        res.json(byId);
        return;
      }
    }
    res.status(404).json({ error: "Complaint not found" });
    return;
  }

  res.json(complaint);
});

router.patch("/complaints/:complaintId", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.complaintId) ? req.params.complaintId[0] : req.params.complaintId;

  const body = UpdateComplaintBody.safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ error: body.error.message });
    return;
  }

  const [existing] = await db
    .select()
    .from(complaintsTable)
    .where(eq(complaintsTable.complaintId, raw));

  if (!existing) {
    res.status(404).json({ error: "Complaint not found" });
    return;
  }

  const now = new Date().toISOString();
  const timeline = (existing.statusTimeline as Array<{ status: string; timestamp: string; note?: string; actor?: string }>) || [];

  const updates: Partial<typeof existing> = {};
  if (body.data.status && body.data.status !== existing.status) {
    updates.status = body.data.status;
    timeline.push({ status: body.data.status, timestamp: now, note: body.data.adminNote });
  }
  if (body.data.assignedPerson !== undefined) {
    updates.assignedPerson = body.data.assignedPerson;
    if (body.data.assignedPerson) {
      timeline.push({ status: updates.status ?? existing.status, timestamp: now, note: `Assigned to ${body.data.assignedPerson}` });
    }
  }
  if (body.data.adminNote !== undefined) {
    updates.adminNote = body.data.adminNote;
  }
  if (body.data.priority !== undefined) {
    updates.priority = body.data.priority;
  }

  const [updated] = await db
    .update(complaintsTable)
    .set({ ...updates, statusTimeline: timeline })
    .where(eq(complaintsTable.id, existing.id))
    .returning();

  res.json(updated);
});

export default router;
