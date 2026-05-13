import { Router } from "express";
import { db, foldersTable, filesTable } from "@workspace/db";
import { eq, sql, and, isNull } from "drizzle-orm";

const router = Router();

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substr(2, 9);
}

async function enrichFolder(folder: typeof foldersTable.$inferSelect) {
  const [fileCount] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(filesTable)
    .where(eq(filesTable.folderId, folder.id));
  const [subfolderCount] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(foldersTable)
    .where(eq(foldersTable.parentId, folder.id));
  let parentName: string | null = null;
  if (folder.parentId) {
    const [parent] = await db.select({ name: foldersTable.name }).from(foldersTable).where(eq(foldersTable.id, folder.parentId));
    parentName = parent?.name ?? null;
  }
  return {
    ...folder,
    fileCount: fileCount?.count ?? 0,
    subfolderCount: subfolderCount?.count ?? 0,
    parentName,
  };
}

router.get("/folders", async (req, res) => {
  const { parentId } = req.query as Record<string, string>;
  let folders;
  if (parentId) {
    folders = await db.select().from(foldersTable).where(eq(foldersTable.parentId, parentId));
  } else {
    folders = await db.select().from(foldersTable).where(isNull(foldersTable.parentId));
  }
  const enriched = await Promise.all(folders.map(enrichFolder));
  res.json({ folders: enriched });
});

router.post("/folders", async (req, res) => {
  const { name, parentId } = req.body;
  const id = generateId();
  const [folder] = await db.insert(foldersTable).values({ id, name, parentId: parentId ?? null }).returning();
  const enriched = await enrichFolder(folder);
  res.status(201).json(enriched);
});

router.get("/folders/:id", async (req, res): Promise<void> => {
  const [folder] = await db.select().from(foldersTable).where(eq(foldersTable.id, req.params.id));
  if (!folder) { res.status(404).json({ error: "Folder not found" }); return; }

  const subfolders = await db.select().from(foldersTable).where(eq(foldersTable.parentId, req.params.id));
  const files = await db.select().from(filesTable).where(eq(filesTable.folderId, req.params.id));

  let parentName: string | null = null;
  if (folder.parentId) {
    const [parent] = await db.select({ name: foldersTable.name }).from(foldersTable).where(eq(foldersTable.id, folder.parentId));
    parentName = parent?.name ?? null;
  }

  const enrichedSubfolders = await Promise.all(subfolders.map(enrichFolder));

  res.json({
    ...folder,
    parentName,
    subfolders: enrichedSubfolders,
    files: files.map(f => ({ ...f, folderName: folder.name, sharesCount: 0 })),
  });
});

router.put("/folders/:id", async (req, res): Promise<void> => {
  const { name, parentId } = req.body;
  const updates: Partial<typeof foldersTable.$inferInsert> = {};
  if (name !== undefined) updates.name = name;
  if (parentId !== undefined) updates.parentId = parentId;

  const [folder] = await db.update(foldersTable).set(updates).where(eq(foldersTable.id, req.params.id)).returning();
  if (!folder) { res.status(404).json({ error: "Folder not found" }); return; }
  const enriched = await enrichFolder(folder);
  res.json(enriched);
});

router.delete("/folders/:id", async (req, res): Promise<void> => {
  const [folder] = await db.delete(foldersTable).where(eq(foldersTable.id, req.params.id)).returning();
  if (!folder) { res.status(404).json({ error: "Folder not found" }); return; }
  res.status(204).send();
});

export default router;
