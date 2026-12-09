const configuredApiBaseUrl = import.meta.env.VITE_API_BASE_URL?.trim();
const configuredSocketUrl = import.meta.env.VITE_SOCKET_URL?.trim();
const configuredIceServers = import.meta.env.VITE_ICE_SERVERS?.trim();

export const API_BASE_URL = (configuredApiBaseUrl || "/api/v1/users").replace(/\/+$/, "");
export const SOCKET_URL = configuredSocketUrl || undefined;
export const ICE_SERVERS = configuredIceServers
  ? JSON.parse(configuredIceServers)
  : [];

if (!Array.isArray(ICE_SERVERS)) {
  throw new Error("VITE_ICE_SERVERS must be a JSON array.");
}
