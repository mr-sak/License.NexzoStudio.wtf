import crypto from "node:crypto";

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");

  const cookies = Object.fromEntries(
    (req.headers.cookie || "")
      .split(";")
      .map((item) => item.trim().split(/=(.*)/s).slice(0, 2))
  );

  const state = req.query.state;
  const savedState = cookies.nexzo_google_state;

  res.setHeader("Set-Cookie",
    "nexzo_google_state=; HttpOnly; Secure; SameSite=Lax; Path=/api/auth/google; Max-Age=0"
  );

  if (!state || !savedState || state !== savedState) {
    return res.status(400).send("Invalid login state. Please try again.");
  }

  if (req.query.error || !req.query.code) {
    return res.status(400).send("Google login was cancelled.");
  }

  const {
    GOOGLE_CLIENT_ID,
    GOOGLE_CLIENT_SECRET,
    GOOGLE_REDIRECT_URI,
    GOOGLE_ADMIN_EMAIL,
    NEXZO_SESSION_SECRET
  } = process.env;

  if (
    !GOOGLE_CLIENT_ID ||
    !GOOGLE_CLIENT_SECRET ||
    !GOOGLE_REDIRECT_URI ||
    !GOOGLE_ADMIN_EMAIL ||
    !NEXZO_SESSION_SECRET
  ) {
    return res.status(503).send("Google login is not configured.");
  }

  try {
    const tokenResponse = await fetch(
      "https://oauth2.googleapis.com/token",
      {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
          code: req.query.code,
          client_id: GOOGLE_CLIENT_ID,
          client_secret: GOOGLE_CLIENT_SECRET,
          redirect_uri: GOOGLE_REDIRECT_URI,
          grant_type: "authorization_code"
        })
      }
    );

    if (!tokenResponse.ok) {
      return res.status(401).send("Google authentication failed.");
    }

    const tokens = await tokenResponse.json();

    const userResponse = await fetch(
      "https://www.googleapis.com/oauth2/v3/userinfo",
      {
        headers: { Authorization: `Bearer ${tokens.access_token}` }
      }
    );

    if (!userResponse.ok) {
      return res.status(401).send("Could not verify Google account.");
    }

    const user = await userResponse.json();

    if (
      user.email_verified !== true ||
      user.email?.toLowerCase() !== GOOGLE_ADMIN_EMAIL.toLowerCase()
    ) {
      return res.status(403).send("This Google account is not authorized.");
    }

    const payload = Buffer.from(JSON.stringify({
      role: "admin",
      email: user.email,
      expires: Date.now() + 8 * 60 * 60 * 1000
    })).toString("base64url");

    const signature = crypto
      .createHmac("sha256", NEXZO_SESSION_SECRET)
      .update(payload)
      .digest("base64url");

    const session = `${payload}.${signature}`;

    res.setHeader("Set-Cookie",
      `nexzo_admin_session=${session}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=28800`
    );

    return res.redirect(302, "/");
  } catch {
    return res.status(500).send("Login failed. Please try again.");
  }
}
