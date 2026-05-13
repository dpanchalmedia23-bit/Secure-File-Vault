import { Router } from "express";
import { db, filesTable, foldersTable, sharesTable } from "@workspace/db";
import { or, ilike, sql } from "drizzle-orm";

const router = Router();

router.get("/search", async (req, res): Promise<void> => {
  const { q, type = "all" } = req.query as Record<string, string>;
  if (!q) { res.status(400).json({ error: "Query parameter 'q' is required" }); return; }

  let files: (typeof filesTable.$inferSelect & { folderName: string | null; sharesCount: number })[] = [];
  let folders: (typeof foldersTable.$inferSelect & { fileCount: number; subfolderCount: number; parentName: string | null })[] = [];

  if (type === "all" || type === "files") {
    const rawFiles = await db.select().from(filesTable).where(ilike(filesTable.name, `%${q}%`)).limit(20);
    files = rawFiles.map(f => ({ ...f, folderName: null, sharesCount: 0 }));
  }

  if (type === "all" || type === "folders") {
    const rawFolders = await db.select().from(foldersTable).where(ilike(foldersTable.name, `%${q}%`)).limit(20);
    folders = rawFolders.map(f => ({ ...f, fileCount: 0, subfolderCount: 0, parentName: null }));
  }

  res.json({ files, folders, total: files.length + folders.length });
});

export default router;
