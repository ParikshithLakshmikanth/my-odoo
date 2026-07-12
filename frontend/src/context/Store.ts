import { createStore } from "solid-js/store";

export const API_BASE = "http://localhost:8000/api/v1";

// ─── Auth State ──────────────────────────────────────────────────────────────
export const [authStore, setAuthStore] = createStore({
  token: localStorage.getItem("transitops_token") as string | null,
  user: (() => {
    try { return JSON.parse(localStorage.getItem("transitops_user") || "null"); } catch { return null; }
  })() as any | null,
  isAuthenticated: !!localStorage.getItem("transitops_token"),
});

export const login = async (email: string, password: string) => {
  const res = await fetch(`${API_BASE}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.detail || "Login failed");
  localStorage.setItem("transitops_token", data.access_token);
  localStorage.setItem("transitops_user", JSON.stringify(data.user));
  setAuthStore({ token: data.access_token, user: data.user, isAuthenticated: true });
  return data;
};

export const logout = () => {
  localStorage.removeItem("transitops_token");
  localStorage.removeItem("transitops_user");
  setAuthStore({ token: null, user: null, isAuthenticated: false });
};

export const hasRole = (...roles: string[]) => {
  const role = authStore.user?.role;
  if (role === "admin") return true;
  return roles.includes(role);
};

// ─── App Data Store ───────────────────────────────────────────────────────────
export const [store, setStore] = createStore({
  drivers: [] as any[],
  vehicles: [] as any[],
  trips: [] as any[],
  maintenance: [] as any[],
  fuelLogs: [] as any[],
  expenses: [] as any[],
  dashboard: null as any,
  error: null as string | null,
});

export const clearError = () => setStore("error", null);

const authHeaders = () => ({
  "Content-Type": "application/json",
  Authorization: `Bearer ${authStore.token}`,
});

export const apiCall = async (url: string, options: RequestInit = {}) => {
  const res = await fetch(`${API_BASE}${url}`, {
    ...options,
    headers: { ...authHeaders(), ...(options.headers || {}) },
  });
  const data = await res.json();
  if (!res.ok) {
    setStore("error", data.detail || "An error occurred");
    throw new Error(data.detail || "Error");
  }
  return data;
};

export const apiFetch = async (url: string) => {
  const res = await fetch(`${API_BASE}${url}`, { headers: authHeaders() });
  if (!res.ok) return null;
  return res.json();
};

export const fetchAllData = async () => {
  try {
    const [drivers, vehicles, trips, maintenance, fuelLogs, expenses, dashboard] = await Promise.all([
      apiFetch("/drivers/"),
      apiFetch("/vehicles/"),
      apiFetch("/trips/"),
      apiFetch("/maintenance/"),
      apiFetch("/fuel-logs/"),
      apiFetch("/expenses/"),
      apiFetch("/analytics/dashboard"),
    ]);
    if (drivers) setStore("drivers", drivers);
    if (vehicles) setStore("vehicles", vehicles);
    if (trips) setStore("trips", trips);
    if (maintenance) setStore("maintenance", maintenance);
    if (fuelLogs) setStore("fuelLogs", fuelLogs);
    if (expenses) setStore("expenses", expenses);
    if (dashboard) setStore("dashboard", dashboard);
  } catch (err: any) {
    setStore("error", "Failed to load data from server.");
  }
};
