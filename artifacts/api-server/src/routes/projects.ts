import { Router, type IRouter, type Request, type Response } from "express";
import { and, desc, eq } from "drizzle-orm";
import { db, projectsTable, type Project } from "@workspace/db";
import {
  ListProjectsQueryParams,
  GetProjectParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

function serialize(project: Project) {
  return {
    id: project.id,
    title: project.title,
    summary: project.summary,
    description: project.description,
    roomType: project.roomType,
    style: project.style,
    location: project.location,
    year: project.year,
    heroImageUrl: project.heroImageUrl,
    galleryImageUrls: project.galleryImageUrls ?? [],
    featured: project.featured,
  };
}

router.get("/projects", async (req: Request, res: Response) => {
  const parsed = ListProjectsQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid query parameters" });
    return;
  }
  const { roomType, style } = parsed.data;
  const conditions = [] as ReturnType<typeof eq>[];
  if (roomType) conditions.push(eq(projectsTable.roomType, roomType));
  if (style) conditions.push(eq(projectsTable.style, style));

  const rows = await db
    .select()
    .from(projectsTable)
    .where(conditions.length ? and(...conditions) : undefined)
    .orderBy(desc(projectsTable.year), desc(projectsTable.id));
  res.json(rows.map(serialize));
});

router.get("/projects/featured", async (_req: Request, res: Response) => {
  const rows = await db
    .select()
    .from(projectsTable)
    .where(eq(projectsTable.featured, true))
    .orderBy(desc(projectsTable.year), desc(projectsTable.id));
  res.json(rows.map(serialize));
});

router.get("/projects/filters", async (_req: Request, res: Response) => {
  const rows = await db.select().from(projectsTable);
  const roomTypes = Array.from(new Set(rows.map((r) => r.roomType))).sort();
  const styles = Array.from(new Set(rows.map((r) => r.style))).sort();
  res.json({ roomTypes, styles });
});

router.get("/projects/:id", async (req: Request, res: Response) => {
  const parsed = GetProjectParams.safeParse(req.params);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid project id" });
    return;
  }
  const [row] = await db
    .select()
    .from(projectsTable)
    .where(eq(projectsTable.id, parsed.data.id));
  if (!row) {
    res.status(404).json({ error: "Project not found" });
    return;
  }
  res.json(serialize(row));
});

export default router;
