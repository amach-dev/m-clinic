import api from "../api/api";
import { formatDateTimeForClinic } from "../utils/dateUtils";

/**
 * Convert backend user response to the frontend user structure.
 */
function mapProfile(data) {
  return {
    id: data.id,
    username: data.user_name,
    displayName: data.display_name,
    phone: data.phone ?? "",

    roleId: data.role_id,
    roleName: data.role_name,

    active: data.is_active,
    createdAt: formatDateTimeForClinic(data.created_at),
    updatedAt: formatDateTimeForClinic(data.updated_at),
passwordUpdatedAt: formatDateTimeForClinic(data.password_updated_at),
  };
}

/**
 * Update the authenticated user's personal information.
 */
async function updateMyProfile(profileData) {
  const payload = {};

  if (profileData.displayName !== undefined) {
    payload.display_name = profileData.displayName.trim();
  }

  if (profileData.username !== undefined) {
    payload.user_name = profileData.username.trim();
  }

  if (profileData.phone !== undefined) {
    payload.phone = profileData.phone.trim() || null;
  }

  const { data } = await api.patch("/users/me", payload);

  return mapProfile(data);
}

/**
 * Change the authenticated user's password.
 */
async function updateMyPassword(newPassword) {
  const { data } = await api.patch("/users/me/password", {
    new_password: newPassword,
  });

  return mapProfile(data);
}

const profileService = {
  updateMyProfile,
  updateMyPassword,
};

export default profileService;