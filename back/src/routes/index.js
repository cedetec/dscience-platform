import express from "express";
import usuariosRoutes from "./users.js";
import authRoutes from "./auth.js";
import ingestaRoutes from "./ingesta.js";
import preprocessingRoutes from "./preprocessing.js";
import dockerRoutes from "./infradockers.js";
import { requireAuth } from "./middlewares/auth.js";
import assistantRoutes from "./assistant.js";

const router = express.Router();

router.use("/auth", authRoutes);
router.use("/assistant", assistantRoutes);

router.use(requireAuth);

router.use("/usuarios", usuariosRoutes);
router.use("/ingesta", ingestaRoutes);
router.use("/infra", dockerRoutes);
router.use("/preprocessing", preprocessingRoutes);

export default router;
