import { hashPassword } from "./authService";

import {
  hasUsers as repoHasUsers,
  getRoleByKey,
} from "../database/repository/bootstrapRepo";

import {
  findUserByUsername,
  createUser,
} from "../database/repository/usersRepo";

const ADMIN_ROLE_KEY = "admin";
const MIN_PASSWORD_LENGTH = 8;

export async function hasUsers() {
  return repoHasUsers();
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

  if (
    !password ||
    password.length < MIN_PASSWORD_LENGTH
  ) {
    throw new Error(
      `Password must be at least ${MIN_PASSWORD_LENGTH} characters`,
    );
  }

  const alreadyInitialized = await repoHasUsers();

  if (alreadyInitialized) {
    throw new Error(
      "The application is already initialized",
    );
  }

  const existingUser =
    await findUserByUsername(normalizedUsername);

  if (existingUser) {
    throw new Error("Username already exists");
  }

  const adminRole =
    await getRoleByKey(ADMIN_ROLE_KEY);

  if (!adminRole) {
    throw new Error("Admin role was not found");
  }

  const passwordHash =
    await hashPassword(password);

  const newUserId = await createUser({
    username: normalizedUsername,
    displayName: normalizedDisplayName,
    passwordHash,
    roleId: adminRole.id,
  });

  return {
    id: newUserId,
    username: normalizedUsername,
    displayName: normalizedDisplayName,
    role: {
      id: adminRole.id,
      key: adminRole.key,
    },
  };
}