import { Router, type IRouter, type Request, type Response } from "express";
import { and, desc, eq, max, count } from "drizzle-orm";
import { db, savedDesignsTable, type SavedDesign } from "@workspace/db";
import {
  SaveDesignBody,
  DeleteDesignParams,
  GenerateDesignBody,
} from "@workspace/api-zod";
import { ObjectStorageService } from "../lib/objectStorage";
import { generateDesignImage } from "../lib/gemini";

const router: IRouter = Router();
const objectStorage = new ObjectStorageService();

function serialize(d: SavedDesign) {
  return {
    id: d.id,
    name: d.name,
    prompt: d.prompt,
    roomType: d.roomType,
    style: d.style,
    imageUrl: `/api/storage${d.objectPath}`,
    createdAt: d.createdAt.toISOString(),
  };
}

function extractObjectPathFromImageUrl(imageUrl: string): string | null {
  // Expected: /api/storage/objects/<id>  -> /objects/<id>
  const marker = "/api/storage";
  const idx = imageUrl.indexOf(marker);
  if (idx === -1) return null;
  const rest = imageUrl.slice(idx + marker.length);
  if (!rest.startsWith("/objects/")) return null;
  return rest;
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
  const objectPath = extractObjectPathFromImageUrl(parsed.data.imageUrl);
  if (!objectPath) {
    res.status(400).json({ error: "Invalid imageUrl" });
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
      objectPath,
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
    const image = await generateDesignImage(refinedPrompt);

    // Upload to private object storage
    const uploadUrl = await objectStorage.getObjectEntityUploadURL();
    const buffer = Buffer.from(image.base64, "base64");
    const putRes = await fetch(uploadUrl, {
      method: "PUT",
      headers: { "Content-Type": image.mimeType },
      body: buffer,
    });
    if (!putRes.ok) {
      throw new Error(`Upload failed: ${putRes.status}`);
    }
    const objectPath = await objectStorage.trySetObjectEntityAclPolicy(uploadUrl, {
      owner: req.user.id,
      visibility: "private",
    });

    res.json({
      imageUrl: `/api/storage${objectPath}`,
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
