import express from "express";
import usuariosRoutes from "./users.js";
import authRoutes from "./auth.js";

const router = express.Router();

router.use("/usuarios", usuariosRoutes);
router.use("/auth", authRoutes);

export default router;
