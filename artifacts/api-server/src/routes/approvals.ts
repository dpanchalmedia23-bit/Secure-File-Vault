import { Router } from "express";
import { db, approvalsTable, filesTable, activityTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router = Router();

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substr(2, 9);
}

type Approver = {
  userId: string;
  name: string;
  status: "pending" | "approved" | "rejected";
  respondedAt?: string | null;
  comment?: string | null;
};

router.get("/approvals", async (req, res) => {
  const { status, fileId } = req.query as Record<string, string>;
  let approvals = await db.select().from(approvalsTable);
  if (status) approvals = approvals.filter(a => a.status === status);
  if (fileId) approvals = approvals.filter(a => a.fileId === fileId);

  const enriched = await Promise.all(
    approvals.map(async (approval) => {
      const [file] = await db.select({ name: filesTable.name }).from(filesTable).where(eq(filesTable.id, approval.fileId));
      return { ...approval, fileName: file?.name ?? "Unknown", approvers: approval.approvers as Approver[] };
    })
  );
  res.json({ approvals: enriched });
});

router.post("/approvals", async (req, res) => {
  const { fileId, title, description, approverIds, approverNames, dueDate, requestedBy, requestedByName } = req.body;
  const id = generateId();
  const approvers: Approver[] = (approverIds as string[]).map((uid: string, i: number) => ({
    userId: uid,
    name: (approverNames as string[])[i] ?? uid,
    status: "pending",
    respondedAt: null,
    comment: null,
  }));
  const [approval] = await db
    .insert(approvalsTable)
    .values({
      id,
      fileId,
      title,
      description: description ?? null,
      requestedBy,
      requestedByName,
      approvers,
      status: "pending",
      dueDate: dueDate ? new Date(dueDate) : null,
    })
    .returning();

  const [file] = await db.select({ name: filesTable.name }).from(filesTable).where(eq(filesTable.id, fileId));
  await db.insert(activityTable).values({
    id: generateId(),
    fileId,
    action: "approval_requested",
    performedBy: requestedBy,
    performedByName: requestedByName,
  });

  res.status(201).json({ ...approval, fileName: file?.name ?? "Unknown", approvers });
});

router.get("/approvals/:id", async (req, res): Promise<void> => {
  const [approval] = await db.select().from(approvalsTable).where(eq(approvalsTable.id, req.params.id));
  if (!approval) { res.status(404).json({ error: "Approval not found" }); return; }
  const [file] = await db.select({ name: filesTable.name }).from(filesTable).where(eq(filesTable.id, approval.fileId));
  res.json({ ...approval, fileName: file?.name ?? "Unknown", approvers: approval.approvers as Approver[] });
});

router.put("/approvals/:id", async (req, res): Promise<void> => {
  const { status, comments, approverId } = req.body;
  const [approval] = await db.select().from(approvalsTable).where(eq(approvalsTable.id, req.params.id));
  if (!approval) { res.status(404).json({ error: "Approval not found" }); return; }

  let approvers = approval.approvers as Approver[];
  if (approverId) {
    approvers = approvers.map(a =>
      a.userId === approverId
        ? { ...a, status: status as "approved" | "rejected", respondedAt: new Date().toISOString(), comment: comments ?? null }
        : a
    );
  }

  const allApproved = approvers.every(a => a.status === "approved");
  const anyRejected = approvers.some(a => a.status === "rejected");
  const overallStatus = status === "cancelled" ? "cancelled" : allApproved ? "approved" : anyRejected ? "rejected" : "pending";

  const [updated] = await db
    .update(approvalsTable)
    .set({ status: overallStatus, approvers, comments: comments ?? approval.comments })
    .where(eq(approvalsTable.id, req.params.id))
    .returning();

  const [file] = await db.select({ name: filesTable.name }).from(filesTable).where(eq(filesTable.id, approval.fileId));

  if (overallStatus === "approved" || overallStatus === "rejected") {
    await db.insert(activityTable).values({
      id: generateId(),
      fileId: approval.fileId,
      action: overallStatus,
      performedBy: approverId ?? "system",
      performedByName: approverId ?? "System",
    });
  }

  res.json({ ...updated, fileName: file?.name ?? "Unknown", approvers });
});

export default router;
