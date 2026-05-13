import { Router } from "express";
import { db, sharesTable, filesTable, activityTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";

const router = Router();

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substr(2, 9);
}

router.get("/shares", async (req, res) => {
  const { fileId } = req.query as Record<string, string>;
  const shares = fileId
    ? await db.select().from(sharesTable).where(eq(sharesTable.fileId, fileId))
    : await db.select().from(sharesTable);

  const enriched = await Promise.all(
    shares.map(async (share) => {
      const [file] = await db.select({ name: filesTable.name }).from(filesTable).where(eq(filesTable.id, share.fileId));
      return { ...share, fileName: file?.name ?? "Unknown" };
    })
  );
  res.json({ shares: enriched });
});

router.post("/shares", async (req, res) => {
  const { fileId, sharedWith, sharedWithName, permission, expiresAt } = req.body;
  const id = generateId();
  const [share] = await db
    .insert(sharesTable)
    .values({ id, fileId, sharedWith, sharedWithName, permission: permission ?? "view", expiresAt: expiresAt ? new Date(expiresAt) : null })
    .returning();

  const [file] = await db.select({ name: filesTable.name }).from(filesTable).where(eq(filesTable.id, fileId));
  await db.insert(activityTable).values({
    id: generateId(),
    fileId,
    action: "shared",
    performedBy: sharedWith,
    performedByName: sharedWithName,
    metadata: { permission },
  });

  res.status(201).json({ ...share, fileName: file?.name ?? "Unknown" });
});

router.delete("/shares/:id", async (req, res): Promise<void> => {
  const [share] = await db.delete(sharesTable).where(eq(sharesTable.id, req.params.id)).returning();
  if (!share) { res.status(404).json({ error: "Share not found" }); return; }
  res.status(204).send();
});

export default router;
