import express from "express";
import usuariosRoutes from "./users.js";
import authRoutes from "./auth.js";
import ingestaRoutes from "./ingesta.js";
import preprocessingRoutes from "./preprocessing.js";
const router = express.Router();

router.use("/usuarios", usuariosRoutes);
router.use("/auth", authRoutes);
router.use("/ingesta", ingestaRoutes);
router.use("/preprocessing", preprocessingRoutes);
export default router;
