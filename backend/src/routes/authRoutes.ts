import { Router } from "express";
import { body } from "express-validator";
import { forgotPassword, googleLogin, login, me, signUp } from "../controllers/authController.js";
import { asyncHandler } from "../middleware/asyncHandler.js";
import { requireAuth } from "../middleware/auth.js";
import { authLimiter } from "../middleware/security.js";
import { validateRequest } from "../middleware/error.js";

export const authRoutes = Router();

authRoutes.post(
  "/signup",
  authLimiter,
  body("name").isString().trim().isLength({ min: 2 }),
  body("email").isEmail().normalizeEmail(),
  body("password").isLength({ min: 8 }),
  validateRequest,
  asyncHandler(signUp)
);

authRoutes.post("/login", authLimiter, body("email").isEmail().normalizeEmail(), body("password").isString(), validateRequest, asyncHandler(login));
authRoutes.post("/google", authLimiter, body("credential").isString(), validateRequest, asyncHandler(googleLogin));
authRoutes.post("/forgot-password", authLimiter, body("email").isEmail().normalizeEmail(), validateRequest, asyncHandler(forgotPassword));
authRoutes.get("/me", requireAuth, asyncHandler(me));
