
import api from "../api/api";

export async function fetchRoles() {
  const { data } = await api.get("/roles/");

  return data.map((role) => ({
    id: role.id,
    name: role.name,
    key: String(role.name).trim().toLowerCase(),
    permissions: role.permissions ?? [],
  }));
}
