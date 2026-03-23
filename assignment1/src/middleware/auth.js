const jwt = require("jsonwebtoken");

function getJwtSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    // In dev we still want helpful errors rather than silent failure
    throw new Error("JWT_SECRET is not set in environment");
  }
  return secret;
}

function requireAuth(req, res, next) {
  try {
    const auth = req.headers.authorization || "";
    const [scheme, token] = auth.split(" ");

    if (scheme !== "Bearer" || !token) {
      return res.status(401).json({ msg: "Missing or invalid Authorization header" });
    }

    const payload = jwt.verify(token, getJwtSecret());
    req.auth = payload; // { sub: userId, username, email }
    return next();
  } catch (err) {
    return res.status(401).json({ msg: "Invalid or expired token" });
  }
}

module.exports = { requireAuth };

