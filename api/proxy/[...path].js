
import crypto from "node:crypto";

const COOKIE_NAME = "nexzo_admin_session";

function getCookie(req, name) {
  const cookies = (req.headers.cookie || "").split(";");

  for (const item of cookies) {
    const [key, ...value] = item.trim().split("=");
    if (key === name) return value.join("=");
  }

  return "";
}

function verifySession(token, secret) {
  if (!token || !secret) return false;

  const parts = token.split(".");
  if (parts.length !== 2) return false;

  const [payload, signature] = parts;

  const expected = crypto
    .createHmac("sha256", secret)
    .update(payload)
    .digest("base64url");

  const a = Buffer.from(signature);
  const b = Buffer.from(expected);

  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return false;
  }

  try {
    const data = JSON.parse(
      Buffer.from(payload, "base64url").toString()
    );

    return data.role === "admin" &&
      Number.isFinite(data.expires) &&
      data.expires > Date.now();
  } catch {
    return false;
  }
}

const allowedRoutes = {
  "admin/status": ["GET"],
  "admin/licenses": ["GET", "POST"],
  "admin/licenses/revoke": ["POST"],
};

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");

  const origin = process.env.NEXZO_APP_ORIGIN;

  if (!origin) {
    return res.status(503).json({ error: "App origin not configured" });
  }

  if (req.method !== "GET" && req.headers.origin !== origin) {
    return res.status(403).json({ error: "Invalid origin" });
  }

  const sessionSecret = process.env.NEXZO_SESSION_SECRET;
  const token = getCookie(req, COOKIE_NAME);

  if (!verifySession(token, sessionSecret)) {
    return res.status(401).json({ error: "Authentication required" });
  }

  const pathParts = req.query.path;
  const path = Array.isArray(pathParts)
    ? pathParts.join("/")
    : "";

  const allowedMethods = allowedRoutes[path];

  if (!allowedMethods || !allowedMethods.includes(req.method)) {
    return res.status(404).json({ error: "Route not allowed" });
  }

  const baseUrl = process.env.NEXZO_API_BASE_URL;
  const adminKey = process.env.NEXZO_ADMIN_API_KEY;

  if (!baseUrl || !adminKey) {
    return res.status(503).json({ error: "Backend configuration unavailable" });
  }

  try {
    const options = {
      method: req.method,
      headers: {
        "X-Admin-Key": adminKey,
        "Accept": "application/json",
      },
      signal: AbortSignal.timeout(15000),
    };

    if (req.method === "POST") {
      options.headers["Content-Type"] = "application/json";
      options.body = JSON.stringify(req.body ?? {});
    }

    const response = await fetch(
      `${baseUrl.replace(/\/$/, "")}/${path}`,
      options
    );

    const result = await response.text();

    res.status(response.status);
    res.setHeader(
      "Content-Type",
      response.headers.get("content-type") || "application/json"
    );

    return res.send(result);
  } catch {
    return res.status(502).json({ error: "Could not reach license backend" });
  }
}

