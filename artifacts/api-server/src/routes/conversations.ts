import { Router, type IRouter, type Request, type Response } from "express";
import { db } from "@workspace/db";
import { conversationsTable, messagesTable, artworksTable } from "@workspace/db";
import { eq, and, desc } from "drizzle-orm";

const router: IRouter = Router();

router.get("/conversations", async (req: Request, res: Response): Promise<void> => {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  const userId = req.user.id;
  const rows = await db
    .select()
    .from(conversationsTable)
    .where(eq(conversationsTable.userId, userId))
    .orderBy(desc(conversationsTable.updatedAt));
  res.json({ conversations: rows });
});

router.post("/conversations", async (req: Request, res: Response): Promise<void> => {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  const userId = req.user.id;
  const { title } = req.body as { title?: string };
  const [conv] = await db
    .insert(conversationsTable)
    .values({ userId, title: title ?? "New conversation" })
    .returning();
  const messages = await db
    .select()
    .from(messagesTable)
    .where(eq(messagesTable.conversationId, conv.id))
    .orderBy(messagesTable.createdAt);
  res.json({ ...conv, messages });
});

router.get("/conversations/:id", async (req: Request, res: Response): Promise<void> => {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  const userId = req.user.id;
  const [conv] = await db
    .select()
    .from(conversationsTable)
    .where(and(eq(conversationsTable.id, req.params.id), eq(conversationsTable.userId, userId)));
  if (!conv) {
    res.status(404).json({ error: "Not found" });
    return;
  }
  const messages = await db
    .select()
    .from(messagesTable)
    .where(eq(messagesTable.conversationId, conv.id))
    .orderBy(messagesTable.createdAt);
  res.json({ ...conv, messages });
});

router.delete("/conversations/:id", async (req: Request, res: Response): Promise<void> => {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  const userId = req.user.id;
  await db
    .delete(conversationsTable)
    .where(and(eq(conversationsTable.id, req.params.id), eq(conversationsTable.userId, userId)));
  res.json({ success: true });
});

router.post("/conversations/:id/messages", async (req: Request, res: Response): Promise<void> => {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  const userId = req.user.id;
  const [conv] = await db
    .select()
    .from(conversationsTable)
    .where(and(eq(conversationsTable.id, req.params.id), eq(conversationsTable.userId, userId)));
  if (!conv) {
    res.status(404).json({ error: "Not found" });
    return;
  }
  const { role, text, previousResponseId } = req.body as {
    role: string;
    text: string;
    previousResponseId?: string | null;
  };
  const [msg] = await db
    .insert(messagesTable)
    .values({
      conversationId: conv.id,
      role,
      text,
      previousResponseId: previousResponseId ?? null,
    })
    .returning();
  await db
    .update(conversationsTable)
    .set({ updatedAt: new Date() })
    .where(eq(conversationsTable.id, conv.id));
  res.json(msg);
});

router.get("/artworks", async (req: Request, res: Response): Promise<void> => {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  const userId = req.user.id;
  const rows = await db
    .select()
    .from(artworksTable)
    .where(eq(artworksTable.userId, userId))
    .orderBy(desc(artworksTable.submittedAt));
  res.json({ artworks: rows });
});

router.post("/artworks", async (req: Request, res: Response): Promise<void> => {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  const userId = req.user.id;
  const { imageBase64, note } = req.body as { imageBase64: string; note?: string | null };
  if (!imageBase64) {
    res.status(400).json({ error: "imageBase64 is required" });
    return;
  }
  const [art] = await db
    .insert(artworksTable)
    .values({ userId, imageBase64, note: note ?? null })
    .returning();
  res.json(art);
});

export default router;
