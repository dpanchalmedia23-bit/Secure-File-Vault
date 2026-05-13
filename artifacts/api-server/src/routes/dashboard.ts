import { Router } from "express";
import { db, filesTable, foldersTable, sharesTable, approvalsTable, activityTable } from "@workspace/db";
import { eq, sql, desc, gte } from "drizzle-orm";

const router = Router();

router.get("/dashboard/stats", async (req, res) => {
  const [{ totalFiles }] = await db.select({ totalFiles: sql<number>`count(*)::int` }).from(filesTable);
  const [{ totalFolders }] = await db.select({ totalFolders: sql<number>`count(*)::int` }).from(foldersTable);
  const [{ totalShares }] = await db.select({ totalShares: sql<number>`count(*)::int` }).from(sharesTable);
  const [{ pendingApprovals }] = await db
    .select({ pendingApprovals: sql<number>`count(*)::int` })
    .from(approvalsTable)
    .where(eq(approvalsTable.status, "pending"));

  const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
  const [{ recentUploads }] = await db
    .select({ recentUploads: sql<number>`count(*)::int` })
    .from(filesTable)
    .where(gte(filesTable.createdAt, oneDayAgo));

  const [{ storageUsed }] = await db.select({ storageUsed: sql<number>`coalesce(sum(size), 0)::int` }).from(filesTable);

  const filesByTypeRaw = await db
    .select({ type: filesTable.fileType, count: sql<number>`count(*)::int` })
    .from(filesTable)
    .groupBy(filesTable.fileType);

  const activity = await db.select().from(activityTable).orderBy(desc(activityTable.createdAt)).limit(10);

  res.json({
    totalFiles: totalFiles ?? 0,
    totalFolders: totalFolders ?? 0,
    totalShares: totalShares ?? 0,
    pendingApprovals: pendingApprovals ?? 0,
    recentUploads: recentUploads ?? 0,
    storageUsedBytes: storageUsed ?? 0,
    filesByType: filesByTypeRaw,
    recentActivity: activity.map(a => ({ ...a, fileName: null, folderName: null })),
  });
});

export default router;
