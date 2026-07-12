import { createStore } from "solid-js/store";

const API_BASE = "http://localhost:8000/api/v1";

export const [store, setStore] = createStore({
  drivers: [],
  vehicles: [],
  trips: [],
  maintenance: [],
  error: null as string | null
});

export const clearError = () => setStore("error", null);

export const fetchAllData = async () => {
  try {
    const [dRes, vRes, tRes, mRes] = await Promise.all([
      fetch(`${API_BASE}/drivers/`),
      fetch(`${API_BASE}/vehicles/`),
      fetch(`${API_BASE}/trips/`),
      fetch(`${API_BASE}/maintenance/`)
    ]);
    
    if (dRes.ok) setStore("drivers", await dRes.json());
    if (vRes.ok) setStore("vehicles", await vRes.json());
    if (tRes.ok) setStore("trips", await tRes.json());
    if (mRes.ok) setStore("maintenance", await mRes.json());
  } catch (err: any) {
    setStore("error", "Failed to connect to backend server.");
  }
};

export const apiCall = async (url: string, options: RequestInit) => {
  try {
    const res = await fetch(`${API_BASE}${url}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...options.headers
      }
    });
    
    const data = await res.json();
    if (!res.ok) {
      setStore("error", data.detail || "An error occurred");
      throw new Error(data.detail);
    }
    return data;
  } catch (err: any) {
    if (!store.error) setStore("error", err.message || "Network error");
    throw err;
  }
};
