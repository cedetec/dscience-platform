import express from "express";
import pool from "../db/postgres.js";
const router = express.Router();

// POST /api/login
router.post("/login", async (req, res) => {
  const { email, password } = req.body;

  try {
    // Buscar usuario en la tabla
    const result = await pool.query(
      "SELECT * FROM usuario WHERE email = $1",
      [email]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ ok: false, msg: "Usuario no encontrado" });
    }

    const user = result.rows[0];

    // 🔐 Por ahora validamos texto plano (luego se usa bcrypt)
    if (user.password !== password) {
      return res.status(401).json({ ok: false, msg: "Contraseña incorrecta" });
    }

    // Enviar respuesta exitosa
    res.json({
      ok: true,
      msg: "Login exitoso",
      user: {
        id: user.id,
        nombre: user.nombre,
        email: user.email,
        rol_id: user.rol_id,
      },
    });
  } catch (err) {
    console.error("Error en login:", err);
    res.status(500).json({ ok: false, msg: "Error interno del servidor" });
  }
});

export default router;
