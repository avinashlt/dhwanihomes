import { Router, type IRouter, type Request, type Response } from "express";
import { z } from "zod";
import {
  clearSessionCookie,
  getStaticCredentials,
  setSessionCookie,
  signSessionToken,
  type AuthUser,
} from "../lib/auth";

const router: IRouter = Router();

const LoginBody = z.object({
  username: z.string().min(1).max(128),
  password: z.string().min(1).max(256),
});

router.get("/auth/user", (req: Request, res: Response) => {
  const user = req.isAuthenticated() ? req.user : null;
  const payload = user
    ? {
        id: user.id,
        email: null,
        firstName: user.username,
        lastName: null,
        profileImageUrl: null,
      }
    : null;
  res.json({ user: payload });
});

router.post("/auth/login", (req: Request, res: Response) => {
  const parsed = LoginBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Username and password are required." });
    return;
  }
  const expected = getStaticCredentials();
  if (
    parsed.data.username !== expected.username ||
    parsed.data.password !== expected.password
  ) {
    res.status(401).json({ error: "Invalid username or password." });
    return;
  }

  const user: AuthUser = {
    id: parsed.data.username,
    username: parsed.data.username,
  };
  const token = signSessionToken(user);
  setSessionCookie(res, token);
  res.json({
    user: {
      id: user.id,
      email: null,
      firstName: user.username,
      lastName: null,
      profileImageUrl: null,
    },
  });
});

router.post("/auth/logout", (_req: Request, res: Response) => {
  clearSessionCookie(res);
  res.json({ success: true });
});

export default router;
