import type { NextFunction, Request, Response } from "express";
import { User } from "../models/User.js";
import { findDemoUserById, isDatabaseConnected } from "../services/demoAuthService.js";
import { HttpError } from "../utils/httpError.js";
import { verifyToken } from "../utils/jwt.js";

declare global {
  namespace Express {
    interface Request {
      user?: any;
    }
  }
}

export async function requireAuth(req: Request, _res: Response, next: NextFunction) {
  try {
    const header = req.headers.authorization;
    const token = header?.startsWith("Bearer ") ? header.slice(7) : "";
    if (!token) throw new HttpError(401, "Authentication required");
    const payload = verifyToken(token);
    if (!isDatabaseConnected()) {
      const demoUser = await findDemoUserById(payload.sub);
      if (!demoUser) throw new HttpError(401, "Invalid token");
      req.user = demoUser;
      next();
      return;
    }

    const user = await User.findById(payload.sub);
    if (!user) throw new HttpError(401, "Invalid token");
    req.user = user;
    next();
  } catch (error) {
    next(error);
  }
}
