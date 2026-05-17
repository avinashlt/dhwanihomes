import { type Request, type Response, type NextFunction } from "express";
import {
  getSessionToken,
  verifySessionToken,
  type AuthUser,
} from "../lib/auth";

declare global {
  namespace Express {
    interface User extends AuthUser {}

    interface Request {
      isAuthenticated(): this is AuthedRequest;

      user?: User | undefined;
    }

    export interface AuthedRequest {
      user: User;
    }
  }
}

export function authMiddleware(
  req: Request,
  _res: Response,
  next: NextFunction,
): void {
  req.isAuthenticated = function (this: Request) {
    return this.user != null;
  } as Request["isAuthenticated"];

  const token = getSessionToken(req);
  if (!token) {
    next();
    return;
  }

  const user = verifySessionToken(token);
  if (user) {
    req.user = user;
  }
  next();
}
