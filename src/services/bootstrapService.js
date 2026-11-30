import api from "../api/api";

const MIN_PASSWORD_LENGTH = 8;

function getErrorMessage(error, fallback) {
  const detail = error.response?.data?.detail;

  if (typeof detail === "string") {
    return detail;
  }

  if (Array.isArray(detail)) {
    return detail.map((item) => item.msg).join(", ");
  }

  return fallback;
}

export async function hasUsers() {
  try {
    const { data } = await api.get("/auth/setup-status");

    return !data.setup_required;
  } catch (error) {
    throw new Error(
      getErrorMessage(error, "Failed to check application setup status.")
    );
  }
}

export async function createFirstAdmin({
  username,
  displayName,
  password,
}) {
  const normalizedUsername = username?.trim();
  const normalizedDisplayName = displayName?.trim();

  if (!normalizedUsername) {
    throw new Error("Username is required");
  }

  if (!normalizedDisplayName) {
    throw new Error("Display name is required");
  }

  if (!password || password.length < MIN_PASSWORD_LENGTH) {
    throw new Error(
      `Password must be at least ${MIN_PASSWORD_LENGTH} characters`
    );
  }

  try {
    const { data } = await api.post("/auth/setup", {
      user_name: normalizedUsername,
      display_name: normalizedDisplayName,
      password,
    });

    return data;
  } catch (error) {
    throw new Error(
      getErrorMessage(error, "Failed to create initial admin account.")
    );
  }
}