import {
  findUserByUsername,
  findUserById,
} from "../database/repository/usersRepo";

import { getUserPermissions } from "../database/repository/permissionsRepo";

const PBKDF2_ITERATIONS = 600_000;
const HASH_ALGORITHM = "SHA-256";
const KEY_LENGTH = 256;
const FORMAT = "pbkdf2";

function bytesToBase64(bytes) {
  let binary = "";

  for (const byte of bytes) {
    binary += String.fromCharCode(byte);
  }

  return btoa(binary);
}

function base64ToBytes(value) {
  const binary = atob(value);

  return Uint8Array.from(
    binary,
    (char) => char.charCodeAt(0),
  );
}

function generateSalt() {
  return crypto.getRandomValues(
    new Uint8Array(16),
  );
}

async function deriveHash(
  password,
  salt,
  iterations,
) {
  const encoder = new TextEncoder();

  const passwordKey =
    await crypto.subtle.importKey(
      "raw",
      encoder.encode(password),
      "PBKDF2",
      false,
      ["deriveBits"],
    );

  const derivedBits =
    await crypto.subtle.deriveBits(
      {
        name: "PBKDF2",
        salt,
        iterations,
        hash: HASH_ALGORITHM,
      },
      passwordKey,
      KEY_LENGTH,
    );

  return new Uint8Array(derivedBits);
}

export async function hashPassword(password) {
  if (!password || typeof password !== "string") {
    throw new Error("Password is required");
  }

  const salt = generateSalt();

  const hash = await deriveHash(
    password,
    salt,
    PBKDF2_ITERATIONS,
  );

  return [
    FORMAT,
    PBKDF2_ITERATIONS,
    bytesToBase64(salt),
    bytesToBase64(hash),
  ].join("$");
}

export async function verifyPassword(
  password,
  storedHash,
) {
  if (
    !password ||
    typeof password !== "string" ||
    !storedHash ||
    typeof storedHash !== "string"
  ) {
    return false;
  }

  const parts = storedHash.split("$");

  if (parts.length !== 4) {
    return false;
  }

  const [
    format,
    iterationsString,
    saltBase64,
    hashBase64,
  ] = parts;

  if (format !== FORMAT) {
    return false;
  }

  const iterations = Number(iterationsString);

  if (
    !Number.isInteger(iterations) ||
    iterations <= 0
  ) {
    return false;
  }

  try {
    const salt = base64ToBytes(saltBase64);
    const expectedHash =
      base64ToBytes(hashBase64);

    const actualHash = await deriveHash(
      password,
      salt,
      iterations,
    );

    if (
      actualHash.length !==
      expectedHash.length
    ) {
      return false;
    }

    let difference = 0;

    for (
      let i = 0;
      i < actualHash.length;
      i++
    ) {
      difference |=
        actualHash[i] ^ expectedHash[i];
    }

    return difference === 0;
  } catch {
    return false;
  }
}

function buildAuthenticatedUser(
  user,
  permissions,
) {
  return {
    id: user.id,
    username: user.username,
    displayName: user.display_name,
    role: {
      id: user.role_id,
      key: user.role_key,
    },
    permissions,
  };
}

export async function login(
  username,
  password,
) {
  const normalizedUsername = username?.trim();

  if (!normalizedUsername || !password) {
    return {
      success: false,
      error: "Username and password are required",
    };
  }

  const user =
    await findUserByUsername(
      normalizedUsername,
    );

  if (!user) {
    return {
      success: false,
      error: "Invalid username or password",
    };
  }

  if (!user.is_active) {
    return {
      success: false,
      error: "This account is inactive",
    };
  }

  const validPassword =
    await verifyPassword(
      password,
      user.password_hash,
    );

  if (!validPassword) {
    return {
      success: false,
      error: "Invalid username or password",
    };
  }

  const permissions =
    await getUserPermissions(user.id);

  return {
    success: true,
    user: buildAuthenticatedUser(
      user,
      permissions,
    ),
  };
}

export async function getCurrentUser(id) {
  if (!id) {
    return null;
  }

  const user = await findUserById(id);

  if (!user || !user.is_active) {
    return null;
  }

  const permissions =
    await getUserPermissions(user.id);

  return buildAuthenticatedUser(
    user,
    permissions,
  );
}