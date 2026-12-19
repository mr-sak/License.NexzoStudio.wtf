
import crypto from "node:crypto";

function getCookie(req, name) {
  const cookies = (req.headers.cookie || "").split(";");

  for (const cookie of cookies) {
    const separator = cookie.indexOf("=");
    if (separator === -1) continue;

    const key = cookie.slice(0, separator).trim();
    const value = cookie.slice(separator + 1).trim();

    if (key === name) return value;
  }

  return null;
}

function createSession(secret, email) {
  const payload = Buffer.from(
    JSON.stringify({
      role: "admin",
      email,
      expires: Date.now() + 8 * 60 * 60 * 1000,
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

  const state = req.query.state;
  const savedState = getCookie(req, "nexzo_google_state");

  const clearStateCookie =
    "nexzo_google_state=; HttpOnly; Secure; SameSite=Lax; Path=/api/auth/google; Max-Age=0";

  if (!state || !savedState || state !== savedState) {
    res.setHeader("Set-Cookie", clearStateCookie);
    return res.status(400).send("Invalid login state. Please try again.");
  }

  if (req.query.error || !req.query.code) {
    res.setHeader("Set-Cookie", clearStateCookie);
    return res.status(400).send("Google login was cancelled.");
  }

  const {
    GOOGLE_CLIENT_ID,
    GOOGLE_CLIENT_SECRET,
    GOOGLE_REDIRECT_URI,
    GOOGLE_ADMIN_EMAIL,
    NEXZO_SESSION_SECRET,
  } = process.env;

  if (
    !GOOGLE_CLIENT_ID ||
    !GOOGLE_CLIENT_SECRET ||
    !GOOGLE_REDIRECT_URI ||
    !GOOGLE_ADMIN_EMAIL ||
    !NEXZO_SESSION_SECRET
  ) {
    res.setHeader("Set-Cookie", clearStateCookie);
    return res.status(503).send("Google login is not configured.");
  }

  try {
    const tokenResponse = await fetch(
      "https://oauth2.googleapis.com/token",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: new URLSearchParams({
          code: req.query.code,
          client_id: GOOGLE_CLIENT_ID,
          client_secret: GOOGLE_CLIENT_SECRET,
          redirect_uri: GOOGLE_REDIRECT_URI,
          grant_type: "authorization_code",
        }),
      }
    );

    if (!tokenResponse.ok) {
      res.setHeader("Set-Cookie", clearStateCookie);
      return res.status(401).send("Google authentication failed.");
    }

    const tokens = await tokenResponse.json();

    const userResponse = await fetch(
      "https://www.googleapis.com/oauth2/v3/userinfo",
      {
        headers: {
          Authorization: `Bearer ${tokens.access_token}`,
        },
      }
    );

    if (!userResponse.ok) {
      res.setHeader("Set-Cookie", clearStateCookie);
      return res.status(401).send("Could not verify Google account.");
    }

    const user = await userResponse.json();

    if (
      user.email_verified !== true ||
      user.email?.toLowerCase() !== GOOGLE_ADMIN_EMAIL.toLowerCase()
    ) {
      res.setHeader("Set-Cookie", clearStateCookie);
      return res.status(403).send("This Google account is not authorized.");
    }

    const session = createSession(NEXZO_SESSION_SECRET, user.email);

    res.setHeader("Set-Cookie", [
      clearStateCookie,
      `nexzo_admin_session=${session}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=28800`,
    ]);

    return res.redirect(302, "/");
  } catch {
    res.setHeader("Set-Cookie", clearStateCookie);
    return res.status(500).send("Login failed. Please try again.");
  }
}
