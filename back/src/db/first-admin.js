import bcrypt from "bcrypt";
import pool from "./postgres.js";

// Se ejecuta por consola una sola vez, con la contraseña por entrada estándar.
const email = process.argv[2]?.trim();
const name = process.argv[3]?.trim();
try {
  if (!email?.includes("@") || !name || process.stdin.isTTY) {
    throw new Error("Indica correo, nombre y contraseña por entrada estándar.");
  }
  process.stdin.setEncoding("utf8");
  let password = "";
  for await (const chunk of process.stdin) password += chunk;
  password = password.replace(/\r?\n$/, "");
  if (password.trim().length < 12 || Buffer.byteLength(password) > 72) {
    throw new Error("Usa al menos 12 caracteres y como máximo 72 bytes.");
  }
  const hash = await bcrypt.hash(password, 12);
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    await client.query("LOCK TABLE usuario IN SHARE ROW EXCLUSIVE MODE");
    const inserted = await client.query(
      "INSERT INTO usuario (email, nombre, password, rol_id) SELECT $1,$2,$3,1 WHERE NOT EXISTS (SELECT 1 FROM usuario)",
      [email, name, hash]
    );
    if (!inserted.rowCount) throw new Error("Ya existen cuentas. Usa Administración de usuarios.");
    await client.query("COMMIT");
    console.error("Cuenta inicial creada.");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
} finally {
  await pool.end();
}
