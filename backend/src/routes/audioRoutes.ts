import { Router } from "express";
import { body, param } from "express-validator";
import { exportAudio, narrateAudio } from "../controllers/audioController.js";
import { asyncHandler } from "../middleware/asyncHandler.js";
import { requireAuth } from "../middleware/auth.js";
import { validateRequest } from "../middleware/error.js";

export const audioRoutes = Router();

audioRoutes.use(requireAuth);
audioRoutes.post(
  "/export/:documentId",
  param("documentId").isMongoId(),
  body("format").optional().isIn(["mp3", "wav"]),
  validateRequest,
  asyncHandler(exportAudio)
);
audioRoutes.post("/narrate", body("text").isString().isLength({ min: 1 }), validateRequest, asyncHandler(narrateAudio));
