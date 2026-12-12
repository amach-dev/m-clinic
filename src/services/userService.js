
import api from "../api/api";
import {
  formatDateTime,
  formatDateTimeForClinic,
} from "../utils/dateUtils";

// --------------------------------------------------
// Data Adapters
// --------------------------------------------------

function normalizeRole(roleName) {
  return String(roleName ?? "").trim().toLowerCase();
}

function mapUser(data) {
  

  return {
    id: data.id,
    username: data.user_name,
    displayName: data.display_name,
    phone: data.phone ?? "",
    roleId: data.role_id,
    role: normalizeRole(data.role_name),
    roleName: data.role_name,
    active: data.is_active,
    createdAt: data.created_at? formatDateTimeForClinic(data.created_at) :null,
    createdAtSort: data.created_at? formatDateTime(data.created_at): null,
    updatedAt: data.updated_at,
    passwordUpdatedAt: data.password_updated_at
      ? formatDateTimeForClinic(data.password_updated_at)
      : null,
    overrides: {},
  };
}

function mapUserPermissions(data) {
  const overrides = Object.fromEntries(
    (data.overrides ?? [])
      .filter((item) => item.state === "Allow" || item.state === "Deny")
      .map((item) => [item.permission_key, item.state]),
  );

  return {
    userId: data.user_id,
    rolePermissions: data.role_permissions ?? [],
    overrides,
    effectivePermissions: data.effective_permissions ?? [],
  };
}

// --------------------------------------------------
// User Operations
// --------------------------------------------------

export async function fetchUserList({ page = 1, limit = 100 } = {}) {
  const { data } = await api.get("/users/", {
    params: { page, limit },
  });

  return {
    users: (data.items ?? []).map(mapUser),
    totalCount: data.total_count,
    totalPages: Math.ceil(data.total_count / data.limit),
    currentPage: data.page,
  };
}

export async function fetchUserOptions({ search, limit = 50 } = {}) {
  const params = {
    limit: Math.min(100, Math.max(1, Number(limit) || 50)),
  };

  if (search?.trim()) {
    params.search = search.trim();
  }

  const { data } = await api.get("/users/option", { params });

  return data.map((user) => ({
    id: user.id,
    username: user.user_name,
    displayName: user.display_name,
  }));
}

export async function getUserById(userId) {
  const { data } = await api.get(`/users/${userId}`);
  return mapUser(data);
}

export async function createUser(formData) {
  const payload = {
    user_name: formData.username.trim(),
    display_name: formData.displayName.trim(),
    phone: formData.phone?.trim() || null,
    password: formData.password,
    role_id: Number(formData.roleId),
    is_active: true,
  };

  const { data } = await api.post("/users/", payload);

  return mapUser(data);
}

export async function updateUser(userId, formData) {
  const payload = {};

  if ("username" in formData) {
    payload.user_name = formData.username.trim();
  }

  if ("displayName" in formData) {
    payload.display_name = formData.displayName.trim();
  }

  if ("phone" in formData) {
    payload.phone = formData.phone?.trim() || null;
  }

  if ("roleId" in formData) {
    payload.role_id = Number(formData.roleId);
  }

  const { data } = await api.patch(`/users/${userId}`, payload);

  return mapUser(data);
}

export async function updateUserStatus(userId, active) {
  const { data } = await api.patch(`/users/${userId}/status`, {
    is_active: active,
  });

  return mapUser(data);
}

export async function updateUserPassword(userId, newPassword) {
  const { data } = await api.patch(`/users/${userId}/password`, {
    new_password: newPassword,
  });

  return mapUser(data);
}

// --------------------------------------------------
// User Permissions
// --------------------------------------------------

export async function fetchUserPermissions(userId) {
  const { data } = await api.get(`/users/${userId}/permissions`);

  return mapUserPermissions(data);
}

export async function fetchMyPermissions() {
  const { data } = await api.get("/users/me/permissions");

  return mapUserPermissions(data);
}

export async function updateUserPermissions(userId, overrides) {
  const payload = {
    overrides: Object.entries(overrides ?? {})
      .filter(([, state]) => state !== "Inherit")
      .map(([permissionKey, state]) => {
        if (state !== "Allow" && state !== "Deny") {
          throw new Error(`Invalid permission state: ${state}`);
        }

        return {
          permission_key: permissionKey,
          is_allowed: state === "Allow",
        };
      }),
  };

  const { data } = await api.put(
    `/users/${userId}/permissions`,
    payload,
  );

  return mapUserPermissions(data);
}

export async function deleteUserPermissionOverride(userId, permissionKey) {
  const encodedKey = encodeURIComponent(permissionKey);

  const { data } = await api.delete(
    `/users/${userId}/permissions/${encodedKey}`,
  );

  return mapUserPermissions(data);
}
