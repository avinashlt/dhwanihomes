import { db, projectsTable, type InsertProject } from "@workspace/db";
import { logger } from "./logger";

const SEED_PROJECTS: InsertProject[] = [
  {
    title: "Sundara House",
    summary: "A matte-black living room anchored by a champagne-veined stone hearth.",
    description:
      "A private residence in Bengaluru reimagined around quiet contrast. Smoked-oak panelling wraps the living room while a single slab of champagne-veined marble forms the hearth — the room's calm centre. Ivory bouclé seating, low brass lighting, and hand-loomed wool rugs round out the composition.",
    roomType: "Living Room",
    style: "Modern Luxe",
    location: "Bengaluru, India",
    year: 2024,
    heroImageUrl: "images/projects/living.png",
    galleryImageUrls: ["images/projects/living.png"],
    featured: true,
  },
  {
    title: "Maison Velvet",
    summary: "A cocooning master bedroom in deep charcoal velvet and warm gold.",
    description:
      "A serene master suite for a Mumbai sea-facing apartment. Walls in deep charcoal venetian plaster, a custom upholstered headboard in midnight velvet, and a brushed-brass canopy fixture overhead. Linen drapes filter Arabian Sea light into something softer.",
    roomType: "Bedroom",
    style: "Modern Luxe",
    location: "Mumbai, India",
    year: 2024,
    heroImageUrl: "images/projects/bedroom.png",
    galleryImageUrls: ["images/projects/bedroom.png"],
    featured: true,
  },
  {
    title: "The Atelier Kitchen",
    summary: "A working chef's kitchen finished in honed black stone and warm oak.",
    description:
      "Conceived as the heart of a Delhi farmhouse. A honed black-granite island, fluted oak cabinetry, and unlacquered brass hardware that will age with the family. Open shelving holds a curated collection of stoneware; the range hood is a single fold of blackened steel.",
    roomType: "Kitchen",
    style: "Modern Luxe",
    location: "New Delhi, India",
    year: 2024,
    heroImageUrl: "images/projects/kitchen.png",
    galleryImageUrls: ["images/projects/kitchen.png"],
    featured: true,
  },
  {
    title: "Table for Twelve",
    summary: "A formal dining room around a 14-foot raw-edge walnut table.",
    description:
      "A Jaipur residence designed for long, slow dinners. The room is built around a 14-foot raw-edge walnut table, lit by a procession of hand-blown amber-glass pendants. Walls are washed in warm ivory limewash; the floor is a herringbone of reclaimed teak.",
    roomType: "Dining Room",
    style: "Classic Indian Luxe",
    location: "Jaipur, India",
    year: 2023,
    heroImageUrl: "images/projects/dining.png",
    galleryImageUrls: ["images/projects/dining.png"],
    featured: false,
  },
  {
    title: "The Reading Room",
    summary: "A floor-to-ceiling library study in ebonised oak and oxblood leather.",
    description:
      "A private study and library for a writer's home in Goa. Floor-to-ceiling shelves in ebonised oak, a long desk in figured walnut, and a single oxblood leather wing chair under a brass library lamp. A room built for one — and for thinking slowly.",
    roomType: "Home Office",
    style: "Heritage Luxe",
    location: "Goa, India",
    year: 2023,
    heroImageUrl: "images/projects/office.png",
    galleryImageUrls: ["images/projects/office.png"],
    featured: false,
  },
  {
    title: "Stillwater Bath",
    summary: "A primary bath in honed Nero Marquina and unlacquered brass.",
    description:
      "A primary bath for a hill-station residence in Coonoor. Walls and floor in book-matched Nero Marquina, a freestanding stone tub, and a vanity in solid walnut with unlacquered brass tapware. A linen Roman blind softens the morning light.",
    roomType: "Bathroom",
    style: "Modern Luxe",
    location: "Coonoor, India",
    year: 2024,
    heroImageUrl: "images/projects/bathroom.png",
    galleryImageUrls: ["images/projects/bathroom.png"],
    featured: false,
  },
];

export async function seedProjectsIfEmpty(): Promise<void> {
  try {
    const existing = await db.select({ id: projectsTable.id }).from(projectsTable).limit(1);
    if (existing.length > 0) {
      logger.info("Projects already seeded; skipping.");
      return;
    }
    await db.insert(projectsTable).values(SEED_PROJECTS);
    logger.info({ count: SEED_PROJECTS.length }, "Seeded projects");
  } catch (err) {
    logger.error({ err }, "Failed to seed projects");
  }
}
