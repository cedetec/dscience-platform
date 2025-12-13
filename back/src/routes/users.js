import express from "express";
import pool from "../db/postgres.js";

const router = express.Router();

// Obtener todos los usuarios
router.get("/", async (req, res) => {
  try {
    const result = await pool.query("SELECT usuario.id, usuario.nombre, email, created_at, rol.nombre AS rol FROM usuario JOIN rol ON usuario.rol_id = rol.id Order by id ASC;");
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Error al obtener usuarios" });
  }
});

// Crear usuario
router.post("/", async (req, res) => {
  const { nombre, email, rol } = req.body;
  try {
    const result = await pool.query(
      "INSERT INTO usuario ( nombre, email, rol_id, password) VALUES ($1, $2, $3, 1234) RETURNING *",
      [nombre, email, rol]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Error al crear usuario" });
  }
});

// Eliminar usuario
router.delete("/:id", async (req, res) => {
  try {
    await pool.query("DELETE FROM usuario WHERE id = $1", [req.params.id]);
    res.sendStatus(204);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Error al eliminar usuario" });
  }
});

// traer roles
router.get("/roles", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM rol ORDER BY id ASC");
    res.json(result.rows);
  } catch (err) {
    console.error("Error al obtener roles:", err);
    res.status(500).json({ error: "Error al obtener roles" });
  }
});

export default router;
