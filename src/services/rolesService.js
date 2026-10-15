import {
  listRoles,
  findRoleById,
  listPermissions,
  listPermissionsByRoleId,
  replaceRolePermissions,
} from "../database/repository/rolesRepo";

export async function getRoles() {
  return listRoles();
}

export async function getRoleById(roleId) {
  if (!roleId) {
    throw new Error("Role ID is required");
  }

  const role = await findRoleById(roleId);

  if (!role) {
    throw new Error("Role not found");
  }

  return role;
}

export async function getPermissions() {
  return listPermissions();
}

export async function getRolePermissions(roleId) {
  if (!roleId) {
    throw new Error("Role ID is required");
  }

  await getRoleById(roleId);

  return listPermissionsByRoleId(roleId);
}

export async function updateRolePermissions(
  roleId,
  permissionIds,
) {
  if (!roleId) {
    throw new Error("Role ID is required");
  }

  await getRoleById(roleId);

  if (!Array.isArray(permissionIds)) {
    throw new Error("Permissions must be an array");
  }

  const normalizedPermissionIds = [
    ...new Set(
      permissionIds
        .map(Number)
        .filter(Number.isInteger),
    ),
  ];

  const availablePermissions = await listPermissions();

  const availablePermissionIds = new Set(
    availablePermissions.map(
      (permission) => permission.id,
    ),
  );

  const hasInvalidPermission =
    normalizedPermissionIds.some(
      (permissionId) =>
        !availablePermissionIds.has(permissionId),
    );

  if (hasInvalidPermission) {
    throw new Error("Invalid permission selected");
  }

  await replaceRolePermissions(
    roleId,
    normalizedPermissionIds,
  );
}