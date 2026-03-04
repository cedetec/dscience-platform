import express from "express";
import pool from "../db/postgres.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

const router = express.Router();

const ACCESS_SECRET = process.env.JWT_ACCESS_SECRET || "dev_secret_cambialo";
const ACCESS_TTL = process.env.JWT_ACCESS_TTL || "8h";

router.post("/login", async (req, res) => {
  const { email, password } = req.body;

  try {
    const result = await pool.query(
      "SELECT * FROM usuario WHERE email = $1",
      [email]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ ok: false, msg: "Usuario no encontrado" });
    }

    const user = result.rows[0];

    // ✅ Soporta usuarios antiguos (plain) y nuevos (bcrypt)
    const dbPass = String(user.password ?? "");
    let okPassword = false;

    if (dbPass.startsWith("$2")) {
      okPassword = await bcrypt.compare(String(password ?? ""), dbPass);
    } else {
      okPassword = dbPass === String(password ?? "");
    }

    if (!okPassword) {
      return res.status(401).json({ ok: false, msg: "Contraseña incorrecta" });
    }

    // ✅ Token (para que tu front lo guarde en localStorage)
    const token = jwt.sign(
      { sub: user.id, email: user.email, rol_id: user.rol_id, nombre: user.nombre },
      ACCESS_SECRET,
      { expiresIn: ACCESS_TTL }
    );

    return res.json({
      ok: true,
      msg: "Login exitoso",
      token,
      user: {
        id: user.id,
        nombre: user.nombre,
        email: user.email,
        rol_id: user.rol_id,
      },
    });

  } catch (err) {
    console.error("Error en login:", err);
    return res.status(500).json({ ok: false, msg: "Error interno del servidor" });
  }
});

export default router;