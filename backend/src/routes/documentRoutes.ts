import { Router } from "express";
import { body, param } from "express-validator";
import { createDocument, deleteDocument, listDocuments, updateDocument, uploadDocumentFile } from "../controllers/documentController.js";
import { asyncHandler } from "../middleware/asyncHandler.js";
import { requireAuth } from "../middleware/auth.js";
import { upload } from "../middleware/security.js";
import { validateRequest } from "../middleware/error.js";

export const documentRoutes = Router();

documentRoutes.use(requireAuth);
documentRoutes.get("/", asyncHandler(listDocuments));
documentRoutes.post(
  "/",
  body("title").isString().trim().isLength({ min: 1 }),
  body("type").isIn(["image", "pdf", "scan", "clipboard"]),
  body("text").isString().isLength({ min: 1 }),
  body("confidence").optional().isNumeric(),
  validateRequest,
  asyncHandler(createDocument)
);
documentRoutes.post("/upload", upload.single("file"), asyncHandler(uploadDocumentFile));
documentRoutes.patch("/:id", param("id").isString().trim().isLength({ min: 1 }), validateRequest, asyncHandler(updateDocument));
documentRoutes.delete("/:id", param("id").isString().trim().isLength({ min: 1 }), validateRequest, asyncHandler(deleteDocument));
