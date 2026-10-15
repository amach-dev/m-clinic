import {
  findUserByUsername,
  findUserById,
  listUsers,
  createUser as createUserRepo,
  updateUser as updateUserRepo,
  updateUserPassword,
  setUserActive,
  countActiveUsersByRoleKey,
} from "../database/repository/usersRepo";

import { getRoleById } from "./rolesService";
import { hashPassword } from "./authService";

const MIN_PASSWORD_LENGTH = 8;
const ADMIN_ROLE_KEY = "admin";

function validateUsername(username) {
  const normalizedUsername = username?.trim();

  if (!normalizedUsername) {
    throw new Error("Username is required");
  }

  if (normalizedUsername.length < 3) {
    throw new Error(
      "Username must be at least 3 characters",
    );
  }

  return normalizedUsername;
}

function validateDisplayName(displayName) {
  const normalizedDisplayName = displayName?.trim();

  if (!normalizedDisplayName) {
    throw new Error("Display name is required");
  }

  return normalizedDisplayName;
}

function validatePassword(password) {
  if (!password || typeof password !== "string") {
    throw new Error("Password is required");
  }

  if (password.length < MIN_PASSWORD_LENGTH) {
    throw new Error(
      `Password must be at least ${MIN_PASSWORD_LENGTH} characters`,
    );
  }
}

async function ensureUsernameAvailable(
  username,
  userId = null,
) {
  const existingUser =
    await findUserByUsername(username);

  if (!existingUser) {
    return;
  }

  if (userId && existingUser.id === userId) {
    return;
  }

  throw new Error("Username already exists");
}

async function isActiveAdmin(userId) {
  const user = await findUserById(userId);

  return Boolean(
    user &&
      user.is_active &&
      user.role_key === ADMIN_ROLE_KEY,
  );
}

async function countActiveAdmins() {
  return countActiveUsersByRoleKey(
    ADMIN_ROLE_KEY,
  );
}

export async function getUsers() {
  return listUsers();
}

export async function createUser({
  username,
  displayName,
  password,
  roleId,
}) {
  const normalizedUsername =
    validateUsername(username);

  const normalizedDisplayName =
    validateDisplayName(displayName);

  validatePassword(password);

  await getRoleById(roleId);

  await ensureUsernameAvailable(
    normalizedUsername,
  );

  const passwordHash =
    await hashPassword(password);

  return createUserRepo({
    username: normalizedUsername,
    displayName: normalizedDisplayName,
    passwordHash,
    roleId,
  });
}

export async function updateUser({
  id,
  username,
  displayName,
  roleId,
}) {
  if (!id) {
    throw new Error("User ID is required");
  }

  const normalizedUsername =
    validateUsername(username);

  const normalizedDisplayName =
    validateDisplayName(displayName);

  await getRoleById(roleId);

  await ensureUsernameAvailable(
    normalizedUsername,
    id,
  );

  await updateUserRepo({
    id,
    username: normalizedUsername,
    displayName: normalizedDisplayName,
    roleId,
  });
}

export async function changeUserPassword(
  userId,
  password,
) {
  if (!userId) {
    throw new Error("User ID is required");
  }

  validatePassword(password);

  const passwordHash =
    await hashPassword(password);

  await updateUserPassword(
    userId,
    passwordHash,
  );
}

export async function deactivateUser(userId) {
  if (!userId) {
    throw new Error("User ID is required");
  }

  const activeAdmin =
    await isActiveAdmin(userId);

  if (activeAdmin) {
    const adminCount =
      await countActiveAdmins();

    if (adminCount <= 1) {
      throw new Error(
        "The last active administrator cannot be deactivated",
      );
    }
  }

  await setUserActive(userId, false);
}

export async function activateUser(userId) {
  if (!userId) {
    throw new Error("User ID is required");
  }

  await setUserActive(userId, true);
}