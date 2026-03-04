import jwt from "jsonwebtoken";

const ACCESS_SECRET = process.env.JWT_ACCESS_SECRET;

export const requireAuth = (req, res, next) => {
  const h = req.headers.authorization || "";
  const token = h.startsWith("Bearer ") ? h.slice(7) : null;

  if (!token) return res.status(401).json({ ok: false, msg: "Falta token" });

  try {
    const payload = jwt.verify(token, ACCESS_SECRET);
    req.user = payload; // { sub, email, rol_id, nombre, iat, exp }
    return next();
  } catch (err) {
    return res.status(401).json({ ok: false, msg: "Token inválido o expirado" });
  }
};

// roles: lista de rol_id permitidos (ej: [1,2])
export const requireRole = (...roles) => {
  return (req, res, next) => {
    const rol = req.user?.rol_id;
    if (!rol) return res.status(401).json({ ok: false, msg: "No autenticado" });
    if (!roles.includes(rol)) {
      return res.status(403).json({ ok: false, msg: "No autorizado" });
    }
    return next();
  };
};
