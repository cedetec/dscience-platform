import express from "express";
import usuariosRoutes from "./users.js";
import authRoutes from "./auth.js";
import ingestaRoutes from "./ingesta.js";
const router = express.Router();

router.use("/usuarios", usuariosRoutes);
router.use("/auth", authRoutes);
router.use("/ingesta", ingestaRoutes);
export default router;
