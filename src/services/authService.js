import api from "../api/api";
import { formatDateTimeForClinic } from "../utils/dateUtils";


function buildAuthenticatedUser(user) {
  return {
    id: user.id,

    // Personal information
    username: user.user_name,
    displayName: user.display_name,
    avatarUrl: user.avatar_url ?? "",
    phone: user.phone ?? "",

    // Account information
    roleId: user.role_id,
    roleName: user.role_name,
    active: user.is_active,
    createdAt: formatDateTimeForClinic(user.created_at),
    passwordUpdatedAt: formatDateTimeForClinic(
      user.password_updated_at,
    ),

    // Effective permissions returned by /auth/me
    permissions: Array.isArray(user.permissions)
      ? user.permissions
      : [],
  };
}


function getErrorMessage(error) {
  const detail = error.response?.data?.detail;

  if (typeof detail === "string") {
    return detail;
  }

  if (error.response?.status === 401) {
    return "Invalid username or password";
  }

  if (!error.response) {
    return "Unable to connect to the server";
  }

  return "Login failed. Please try again.";
}


export async function login(username, password) {
  const normalizedUsername = username?.trim();

  if (!normalizedUsername || !password) {
    return {
      success: false,
      error: "Username and password are required",
    };
  }

  try {
    const { data } = await api.post("/auth/login", {
      user_name: normalizedUsername,
      password,
    });

    const accessToken = data.access_token;
    const refreshToken = data.refresh_token;
    const tokenType = data.token_type || "bearer";

    if (!accessToken || !refreshToken) {
      return {
        success: false,
        error: "Authentication tokens were not returned",
      };
    }

    const user = await getCurrentUser(
      accessToken,
      tokenType,
    );

    if (!user) {
      return {
        success: false,
        error: "Unable to retrieve user information",
      };
    }

    return {
      success: true,
      accessToken,
      refreshToken,
      tokenType,
      user,
    };

  } catch (error) {
    return {
      success: false,
      error: getErrorMessage(error),
    };
  }
}


/**
 * Retrieve the authenticated user's information.
 */
export async function getCurrentUser(
  token,
  tokenType = "bearer",
) {
  const config = token
    ? {
        headers: {
          Authorization: `${tokenType} ${token}`,
        },
      }
    : undefined;

  const { data } = await api.get("/auth/me", config);

  return buildAuthenticatedUser(data);
}


/**
 * Proactively renew tokens when restoring a session
 * that has a Refresh Token but no Access Token.
 */
export async function refreshSession(refreshToken) {
  if (!refreshToken) {
    throw new Error("Refresh token is required");
  }

  const { data } = await api.post("/auth/refresh", {
    refresh_token: refreshToken,
  });

  if (!data.access_token || !data.refresh_token) {
    throw new Error("Invalid token refresh response");
  }

  return {
    accessToken: data.access_token,
    refreshToken: data.refresh_token,
    tokenType: data.token_type || "bearer",
  };
}


/**
 * Revoke the current login session on the backend.
 */
export async function logout(refreshToken) {
  if (!refreshToken) {
    return;
  }

  await api.post("/auth/logout", {
    refresh_token: refreshToken,
  });
}