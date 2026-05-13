import { Router } from "express";
import { db, filesTable, foldersTable, sharesTable, activityTable } from "@workspace/db";
import { eq, sql, ilike, and, isNull } from "drizzle-orm";

const router = Router();

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substr(2, 9);
}

async function logActivity(data: {
  fileId?: string;
  action: string;
  performedBy: string;
  performedByName: string;
  metadata?: Record<string, unknown>;
}) {
  await db.insert(activityTable).values({
    id: generateId(),
    fileId: data.fileId,
    action: data.action,
    performedBy: data.performedBy,
    performedByName: data.performedByName,
    metadata: data.metadata ?? null,
  });
}

async function enrichFile(file: typeof filesTable.$inferSelect) {
  const [folder] = file.folderId
    ? await db.select({ name: foldersTable.name }).from(foldersTable).where(eq(foldersTable.id, file.folderId))
    : [null];
  const sharesCount = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(sharesTable)
    .where(eq(sharesTable.fileId, file.id));
  return {
    ...file,
    folderName: folder?.name ?? null,
    sharesCount: sharesCount[0]?.count ?? 0,
  };
}

router.get("/files", async (req, res) => {
  const { folderId, search, fileType, status, limit = "50", offset = "0" } = req.query as Record<string, string>;
  const conditions = [];
  if (folderId) conditions.push(eq(filesTable.folderId, folderId));
  else if (folderId === "") conditions.push(isNull(filesTable.folderId));
  if (fileType) conditions.push(eq(filesTable.fileType, fileType));
  if (status) conditions.push(eq(filesTable.status, status));
  if (search) conditions.push(ilike(filesTable.name, `%${search}%`));

  const files = await db
    .select()
    .from(filesTable)
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .limit(parseInt(limit))
    .offset(parseInt(offset));

  const [{ count }] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(filesTable)
    .where(conditions.length > 0 ? and(...conditions) : undefined);

  const enriched = await Promise.all(files.map(enrichFile));
  res.json({ files: enriched, total: count });
});

router.post("/files", async (req, res) => {
  const { name, fileType, mimeType, size, folderId, status, tags, uploadedBy, description, downloadUrl } = req.body;
  const id = generateId();
  const [file] = await db
    .insert(filesTable)
    .values({ id, name, fileType, mimeType, size: size ?? 0, folderId: folderId ?? null, status: status ?? "draft", tags: tags ?? [], uploadedBy, description: description ?? null, downloadUrl: downloadUrl ?? null })
    .returning();
  await logActivity({ fileId: id, action: "uploaded", performedBy: uploadedBy, performedByName: uploadedBy });
  const enriched = await enrichFile(file);
  res.status(201).json(enriched);
});

router.get("/files/:id", async (req, res): Promise<void> => {
  const [file] = await db.select().from(filesTable).where(eq(filesTable.id, req.params.id));
  if (!file) { res.status(404).json({ error: "File not found" }); return; }
  const enriched = await enrichFile(file);
  res.json(enriched);
});

router.put("/files/:id", async (req, res): Promise<void> => {
  const { name, folderId, status, tags, description } = req.body;
  const updates: Partial<typeof filesTable.$inferInsert> = {};
  if (name !== undefined) updates.name = name;
  if (folderId !== undefined) updates.folderId = folderId;
  if (status !== undefined) updates.status = status;
  if (tags !== undefined) updates.tags = tags;
  if (description !== undefined) updates.description = description;

  const [file] = await db.update(filesTable).set(updates).where(eq(filesTable.id, req.params.id)).returning();
  if (!file) { res.status(404).json({ error: "File not found" }); return; }
  await logActivity({ fileId: req.params.id, action: "renamed", performedBy: "system", performedByName: "System" });
  const enriched = await enrichFile(file);
  res.json(enriched);
});

router.delete("/files/:id", async (req, res): Promise<void> => {
  const [file] = await db.delete(filesTable).where(eq(filesTable.id, req.params.id)).returning();
  if (!file) { res.status(404).json({ error: "File not found" }); return; }
  await logActivity({ fileId: req.params.id, action: "deleted", performedBy: "system", performedByName: "System" });
  res.status(204).send();
});

export default router;
