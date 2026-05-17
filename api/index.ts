import app from "../artifacts/api-server/src/app";
import { seedProjectsIfEmpty } from "../artifacts/api-server/src/lib/seed";

let seeded = false;
async function ensureSeeded() {
  if (seeded) return;
  seeded = true;
  try {
    await seedProjectsIfEmpty();
  } catch {
    seeded = false;
  }
}

export default async function handler(req: unknown, res: unknown) {
  await ensureSeeded();
  return (app as unknown as (req: unknown, res: unknown) => unknown)(req, res);
}

export const config = {
  api: {
    bodyParser: false,
  },
};
