
import crypto from "node:crypto";

const COOKIE_NAME = "nexzo_admin_session";
const SESSION_DURATION = 8 * 60 * 60; // 8 hours

function safeEqual(a, b) {
  const first = Buffer.from(a);
  const second = Buffer.from(b);

  return (
    first.length === second.length &&
    crypto.timingSafeEqual(first, second)
  );
}

function createSession(secret) {
  const payload = Buffer.from(
    JSON.stringify({
      role: "admin",
      expires: Date.now() + SESSION_DURATION * 1000,
    })
  ).toString("base64url");

  const signature = crypto
    .createHmac("sha256", secret)
    .update(payload)
    .digest("base64url");

  return `${payload}.${signature}`;
}

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");

  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const expectedOrigin = process.env.NEXZO_APP_ORIGIN;
  const origin = req.headers.origin;

  if (!expectedOrigin || origin !== expectedOrigin) {
    return res.status(403).json({ error: "Forbidden origin" });
  }

  const password = process.env.NEXZO_ADMIN_PASSWORD;
  const sessionSecret = process.env.NEXZO_SESSION_SECRET;

  if (!password || !sessionSecret) {
    return res.status(503).json({
      error: "Login configuration unavailable",
    });
  }

  let submitted;

  try {
    submitted =
      typeof req.body === "string"
        ? JSON.parse(req.body)
        : req.body;
  } catch {
    return res.status(400).json({ error: "Invalid request" });
  }

  if (
    !submitted ||
    typeof submitted.password !== "string" ||
    submitted.password.length > 256 ||
    !safeEqual(submitted.password, password)
  ) {
    return res.status(401).json({
      error: "Invalid login credentials",
    });
  }

  const session = createSession(sessionSecret);

  res.setHeader(
    "Set-Cookie",
    `${COOKIE_NAME}=${session}; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=${SESSION_DURATION}`
  );

  return res.status(200).json({
    success: true,
    message: "Login successful",
  });
}
