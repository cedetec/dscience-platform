import express from "express";
import pool from "../db/postgres.js";
import bcrypt from "bcrypt"; // 

const router = express.Router();

// Obtener todos los usuarios
router.get("/", async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT usuario.id, usuario.nombre, email, created_at, rol.nombre AS rol, usuario.rol_id FROM usuario JOIN rol ON usuario.rol_id = rol.id ORDER BY id ASC;"
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Error al obtener usuarios" });
  }
});

// Crear usuario
router.post("/", async (req, res) => {
  const { nombre, email, rol, password } = req.body;
  try {
    // Si no mandan contraseña, asignamos '1234' por defecto
    const passToHash = password ? password : "1234";
    const hashedPassword = await bcrypt.hash(passToHash, 10);

    const result = await pool.query(
      "INSERT INTO usuario (nombre, email, rol_id, password) VALUES ($1, $2, $3, $4) RETURNING id, nombre, email, rol_id, created_at",
      [nombre, email, rol, hashedPassword]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error("Error al crear usuario:", err);
    res.status(500).json({ error: "Error al crear usuario" });
  }
});

// Editar usuario
router.put("/:id", async (req, res) => {
  const { id } = req.params;
  const { nombre, email, rol, password } = req.body;

  try {
    let result;
    if (password && password.trim() !== "") {
      // Si enviaron contraseña, la actualizamos encriptada
      const hashedPassword = await bcrypt.hash(password, 10);
      result = await pool.query(
        "UPDATE usuario SET nombre = $1, email = $2, rol_id = $3, password = $4 WHERE id = $5 RETURNING id, nombre, email, rol_id",
        [nombre, email, rol, hashedPassword, id]
      );
    } else {
      // Si la contraseña está vacía, actualizamos solo el resto de los datos
      result = await pool.query(
        "UPDATE usuario SET nombre = $1, email = $2, rol_id = $3 WHERE id = $4 RETURNING id, nombre, email, rol_id",
        [nombre, email, rol, id]
      );
    }

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Usuario no encontrado" });
    }
    res.json(result.rows[0]);
  } catch (err) {
    console.error("Error al actualizar usuario:", err);
    res.status(500).json({ error: "Error al actualizar usuario" });
  }
});

// Eliminar usuario
router.delete("/:id", async (req, res) => {
  try {
    await pool.query("DELETE FROM usuario WHERE id = $1", [req.params.id]);
    res.sendStatus(204);
  } catch (err) {
    console.error("Error al eliminar usuario:", err);
    res.status(500).json({ error: "Error al eliminar usuario" });
  }
});

// Obtener roles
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