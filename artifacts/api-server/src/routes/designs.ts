import { Router, type IRouter, type Request, type Response } from "express";
import { and, desc, eq, max, count } from "drizzle-orm";
import { z } from "zod";
import { db, savedDesignsTable, type SavedDesign } from "@workspace/db";

const router: IRouter = Router();

const GenerateDesignBody = z.object({
  prompt: z.string().min(1).max(2000),
  roomType: z.string().max(128).optional(),
  style: z.string().max(128).optional(),
});

const SaveDesignBody = z.object({
  name: z.string().min(1).max(200),
  prompt: z.string().min(1).max(2000),
  imageUrl: z.string().min(1),
  roomType: z.string().max(128).optional(),
  style: z.string().max(128).optional(),
});

const DeleteDesignParams = z.object({
  id: z.coerce.number().int().positive(),
});

function serialize(d: SavedDesign) {
  return {
    id: d.id,
    name: d.name,
    prompt: d.prompt,
    roomType: d.roomType,
    style: d.style,
    imageUrl: d.imageData,
    createdAt: d.createdAt.toISOString(),
  };
}

router.get("/designs", async (req: Request, res: Response) => {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  const rows = await db
    .select()
    .from(savedDesignsTable)
    .where(eq(savedDesignsTable.userId, req.user.id))
    .orderBy(desc(savedDesignsTable.createdAt));
  res.json(rows.map(serialize));
});

router.get("/designs/recent", async (req: Request, res: Response) => {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  const rows = await db
    .select()
    .from(savedDesignsTable)
    .where(eq(savedDesignsTable.userId, req.user.id))
    .orderBy(desc(savedDesignsTable.createdAt))
    .limit(6);
  res.json(rows.map(serialize));
});

router.get("/designs/stats", async (req: Request, res: Response) => {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  const [row] = await db
    .select({
      total: count(savedDesignsTable.id),
      lastSavedAt: max(savedDesignsTable.createdAt),
    })
    .from(savedDesignsTable)
    .where(eq(savedDesignsTable.userId, req.user.id));
  res.json({
    total: Number(row?.total ?? 0),
    lastSavedAt: row?.lastSavedAt ? row.lastSavedAt.toISOString() : null,
  });
});

router.post("/designs", async (req: Request, res: Response) => {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  const parsed = SaveDesignBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid body" });
    return;
  }
  if (!parsed.data.imageUrl.startsWith("data:image/")) {
    res.status(400).json({ error: "imageUrl must be a data URL." });
    return;
  }
  const [row] = await db
    .insert(savedDesignsTable)
    .values({
      userId: req.user.id,
      name: parsed.data.name,
      prompt: parsed.data.prompt,
      roomType: parsed.data.roomType ?? null,
      style: parsed.data.style ?? null,
      imageData: parsed.data.imageUrl,
    })
    .returning();
  res.status(201).json(serialize(row));
});

router.delete("/designs/:id", async (req: Request, res: Response) => {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  const parsed = DeleteDesignParams.safeParse(req.params);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }
  const deleted = await db
    .delete(savedDesignsTable)
    .where(
      and(
        eq(savedDesignsTable.id, parsed.data.id),
        eq(savedDesignsTable.userId, req.user.id),
      ),
    )
    .returning();
  if (deleted.length === 0) {
    res.status(404).json({ error: "Design not found" });
    return;
  }
  res.status(204).end();
});

router.post("/designs/generate", async (req: Request, res: Response) => {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  const parsed = GenerateDesignBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid body" });
    return;
  }
  const { prompt, roomType, style } = parsed.data;

  const refinedPrompt = [
    "Photorealistic, high-end interior design photograph.",
    roomType ? `Room: ${roomType}.` : null,
    style ? `Style: ${style}.` : null,
    `Concept: ${prompt}.`,
    "Soft natural light, considered composition, magazine-quality, 35mm, warm tones, refined materials, no people, no text, no watermark.",
  ]
    .filter(Boolean)
    .join(" ");

  try {
    const { generateDesignImage } = await import("../lib/gemini");
    const image = await generateDesignImage(refinedPrompt);
    const dataUrl = `data:${image.mimeType};base64,${image.base64}`;

    res.json({
      imageUrl: dataUrl,
      prompt,
      roomType: roomType ?? null,
      style: style ?? null,
    });
  } catch (err) {
    req.log.error({ err }, "Design generation failed");
    res.status(500).json({ error: "Generation failed. Please try again." });
  }
});

export default router;
