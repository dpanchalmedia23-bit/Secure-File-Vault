import { Router } from "express";
import { db, activityTable, filesTable, foldersTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";

const router = Router();

router.get("/activity", async (req, res) => {
  const { fileId, limit = "30" } = req.query as Record<string, string>;

  let query = db.select().from(activityTable).orderBy(desc(activityTable.createdAt)).limit(parseInt(limit));
  let activity = fileId
    ? await db.select().from(activityTable).where(eq(activityTable.fileId, fileId)).orderBy(desc(activityTable.createdAt)).limit(parseInt(limit))
    : await db.select().from(activityTable).orderBy(desc(activityTable.createdAt)).limit(parseInt(limit));

  const enriched = await Promise.all(
    activity.map(async (entry) => {
      let fileName: string | null = null;
      let folderName: string | null = null;
      if (entry.fileId) {
        const [file] = await db.select({ name: filesTable.name }).from(filesTable).where(eq(filesTable.id, entry.fileId));
        fileName = file?.name ?? null;
      }
      if (entry.folderId) {
        const [folder] = await db.select({ name: foldersTable.name }).from(foldersTable).where(eq(foldersTable.id, entry.folderId));
        folderName = folder?.name ?? null;
      }
      return { ...entry, fileName, folderName };
    })
  );

  res.json({ activity: enriched });
});

export default router;
