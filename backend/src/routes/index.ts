import { Router } from "express";
import { audioRoutes } from "./audioRoutes.js";
import { authRoutes } from "./authRoutes.js";
import { documentRoutes } from "./documentRoutes.js";

export const routes = Router();

routes.get("/health", (_req, res) => res.json({ status: "ok", service: "voicelens-api" }));
routes.use("/auth", authRoutes);
routes.use("/documents", documentRoutes);
routes.use("/audio", audioRoutes);
