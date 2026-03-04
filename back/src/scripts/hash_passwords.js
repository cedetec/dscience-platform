import bcrypt from "bcrypt";
import pool from "../db/postgres.js";

const run = async () => {
  const r = await pool.query("SELECT id, password FROM usuario");
  for (const u of r.rows) {
    // Heurística simple: si ya parece bcrypt ($2b$) lo saltas
    if (typeof u.password === "string" && u.password.startsWith("$2")) continue;

    const hash = await bcrypt.hash(String(u.password), 12);
    await pool.query("UPDATE usuario SET password = $1 WHERE id = $2", [hash, u.id]);
    console.log("hashed user", u.id);
  }
  process.exit(0);
};

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
