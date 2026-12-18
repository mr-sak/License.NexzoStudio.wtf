
async function request(url, options = {}) {
  const response = await fetch(url, {
    ...options,
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
  });

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(
      data?.detail || data?.error || `Request failed: ${response.status}`
    );
  }

  return data;
}

// Authentication
export const login = (password) =>
  request("/api/auth/login", {
    method: "POST",
    body: JSON.stringify({ password }),
  });

export const getSession = () =>
  request("/api/auth/me");

export const logout = () =>
  request("/api/auth/logout", {
    method: "POST",
  });

// Backend proxy
export const apiRequest = (path, options = {}) => {
  const cleanPath = path.replace(/^\/+/, "");

  return request(
    `/api/proxy/${cleanPath}`,
    options
  );
};

export const getHealth = () =>
  request("/health");

export const getAdminStatus = () =>
  apiRequest("/admin/status");

export const getLicenses = () =>
  apiRequest("/admin/licenses");

export const createLicense = (payload) =>
  apiRequest("/admin/licenses", {
    method: "POST",
    body: JSON.stringify(payload),
  });

export const revokeLicense = (payload) =>
  apiRequest("/admin/licenses/revoke", {
    method: "POST",
    body: JSON.stringify(payload),
  });
