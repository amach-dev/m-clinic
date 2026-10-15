import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";

import Alert from "../../components/ui/Alert";
import Button from "../../components/ui/Button";
import Card from "../../components/ui/Card";
import Can from "../../components/auth/Can";

import {
  RolesProvider,
  useRolesContext,
} from "../../context/RolesContext";

import styles from "./RolesSettings.module.css";

const GROUP_ORDER = [
  "dashboard",
  "patients",
  "appointments",
  "visits",
  "prescriptions",
  "labOrders",
  "billing",
  "reports",
  "users",
  "settings",
];

export default function RolesSettings() {
  return (
    <RolesProvider>
      <RolesSettingsContent />
    </RolesProvider>
  );
}

function RolesSettingsContent() {
  const { t } = useTranslation("settings");

  const {
    roles,
    permissions,
    selectedRole,
    rolePermissionIds,
    loading,
    loadingPermissions,
    saving,
    error,
    success,
    loadRole,
    loadRolePermissions,
    updateRolePermissions,
    reload,
    clearError,
    clearStatus,
  } = useRolesContext();

  const [selectedRoleId, setSelectedRoleId] = useState(null);
  const [draftPermissionIds, setDraftPermissionIds] = useState([]);

  useEffect(() => {
    if (
      roles.length > 0 &&
      !roles.some((role) => role.id === selectedRoleId)
    ) {
      setSelectedRoleId(roles[0].id);
    }
  }, [roles, selectedRoleId]);

  useEffect(() => {
    if (selectedRoleId) {
      Promise.all([
        loadRole(selectedRoleId),
        loadRolePermissions(selectedRoleId),
      ]).catch(() => {
        // Error is already handled by RolesContext.
      });
    }
  }, [selectedRoleId, loadRole, loadRolePermissions]);

  useEffect(() => {
    setDraftPermissionIds(rolePermissionIds.map(Number));
  }, [rolePermissionIds]);

  const getRoleLabel = (roleKey) => {
    if (!roleKey) {
      return "";
    }

    return t(`roles.names.${roleKey}`, {
      defaultValue: roleKey,
    });
  };

  const getRoleDescription = (roleKey) => {
    if (!roleKey) {
      return "";
    }

    return t(`roles.descriptions.${roleKey}`, {
      defaultValue: "",
    });
  };

  const getPermissionLabel = (permissionKey) => {
    if (!permissionKey) {
      return "";
    }

    const [group, action] = permissionKey.split(".");

    if (!group || !action) {
      return permissionKey;
    }

    return t(
      `roles.permissions.labels.${group}.${action}`,
      {
        defaultValue: permissionKey,
      },
    );
  };

  const getPermissionDescription = (permissionKey) => {
    if (!permissionKey) {
      return "";
    }

    const [group, action] = permissionKey.split(".");

    if (!group || !action) {
      return "";
    }

    return t(
      `roles.permissions.descriptions.${group}.${action}`,
      {
        defaultValue: "",
      },
    );
  };

  const groupedPermissions = useMemo(() => {
    const groups = new Map();

    permissions.forEach((permission) => {
      const [group] = permission.key.split(".");

      if (!groups.has(group)) {
        groups.set(group, []);
      }

      groups.get(group).push(permission);
    });

    return GROUP_ORDER.filter((group) =>
      groups.has(group),
    ).map((group) => ({
      key: group,
      label: t(`roles.groups.${group}`, {
        defaultValue: capitalize(group),
      }),
      permissions: groups.get(group),
    }));
  }, [permissions, t]);

  const draftSet = useMemo(
    () => new Set(draftPermissionIds),
    [draftPermissionIds],
  );

  const originalSet = useMemo(
    () => new Set(rolePermissionIds.map(Number)),
    [rolePermissionIds],
  );

  const isDirty =
    draftPermissionIds.length !== rolePermissionIds.length ||
    draftPermissionIds.some(
      (id) => !originalSet.has(Number(id)),
    );

  function handleRoleSelect(roleId) {
    if (
      roleId === selectedRoleId ||
      loadingPermissions ||
      saving
    ) {
      return;
    }

    clearStatus();
    clearError();
    setSelectedRoleId(roleId);
  }

  function togglePermission(permissionId) {
    clearStatus();

    setDraftPermissionIds((current) => {
      const next = new Set(current);

      if (next.has(permissionId)) {
        next.delete(permissionId);
      } else {
        next.add(permissionId);
      }

      return [...next];
    });
  }

  function toggleGroup(groupPermissions) {
    clearStatus();

    const groupIds = groupPermissions.map(
      (permission) => permission.id,
    );

    const allSelected = groupIds.every((id) =>
      draftSet.has(id),
    );

    setDraftPermissionIds((current) => {
      const next = new Set(current);

      if (allSelected) {
        groupIds.forEach((id) => next.delete(id));
      } else {
        groupIds.forEach((id) => next.add(id));
      }

      return [...next];
    });
  }

  async function handleSave() {
    if (!selectedRoleId || !isDirty) {
      return;
    }

    clearStatus();

    try {
      await updateRolePermissions(
        selectedRoleId,
        draftPermissionIds,
      );
    } catch {
      // Error is already handled by RolesContext.
    }
  }

  if (loading) {
    return (
      <div className={styles.state}>
        <p>{t("roles.loading")}</p>
      </div>
    );
  }

  if (roles.length === 0) {
    return (
      <div className={styles.page}>
        <header className={styles.header}>
          <div>
            <h2 className={styles.title}>
              {t("roles.title")}
            </h2>

            <p className={styles.description}>
              {t("roles.description")}
            </p>
          </div>
        </header>

        <Card>
          <Card.Body>
            <div className={styles.empty}>
              {t("roles.empty")}
            </div>
          </Card.Body>
        </Card>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div>
          <h2 className={styles.title}>
            {t("roles.title")}
          </h2>

          <p className={styles.description}>
            {t("roles.description")}
          </p>
        </div>
      </header>

      {error && (
        <Alert
          variant="danger"
          title={t("roles.errors.loadOrSave")}
        >
          <div className={styles.errorContent}>
            <span>{error}</span>

            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={reload}
              disabled={loading || saving}
            >
              {t("roles.actions.retry")}
            </Button>
          </div>
        </Alert>
      )}

      {success && (
        <Alert
          variant="success"
          title={t("roles.success.title")}
          duration={3000}
        >
          {t("roles.success.description")}
        </Alert>
      )}

      <div
        className={styles.roleTabs}
        role="tablist"
        aria-label={t("roles.tabs.ariaLabel")}
      >
        {roles.map((role) => {
          const active = role.id === selectedRoleId;

          return (
            <button
              key={role.id}
              type="button"
              role="tab"
              aria-selected={active}
              className={`${styles.roleTab} ${
                active ? styles.roleTabActive : ""
              }`}
              onClick={() => handleRoleSelect(role.id)}
              disabled={loadingPermissions || saving}
            >
              <span className={styles.roleTabName}>
                {getRoleLabel(role.key)}
              </span>

              <span className={styles.roleTabCount}>
                {Number(role.user_count ?? 0)}{" "}
                {t("roles.tabs.users")}
              </span>
            </button>
          );
        })}
      </div>

      <Card className={styles.permissionsCard}>
        <Card.Header>
          <div className={styles.permissionsHeader}>
            <div>
              <Card.Title>
                {selectedRole
                  ? getRoleLabel(selectedRole.key)
                  : t("roles.permissions.title")}
              </Card.Title>

              {selectedRole?.key && (
                <p className={styles.roleDescription}>
                  {getRoleDescription(selectedRole.key)}
                </p>
              )}
            </div>

            <div className={styles.permissionSummary}>
              {draftPermissionIds.length}{" "}
              {t("roles.permissions.summary.of")}{" "}
              {permissions.length}{" "}
              {t(
                "roles.permissions.summary.permissions",
              )}
            </div>
          </div>
        </Card.Header>

        <Card.Body className={styles.permissionsBody}>
          {loadingPermissions ? (
            <div className={styles.state}>
              <p>{t("roles.loadingPermissions")}</p>
            </div>
          ) : (
            <div className={styles.permissionGroups}>
              {groupedPermissions.map((group) => {
                const groupIds = group.permissions.map(
                  (permission) => permission.id,
                );

                const selectedCount = groupIds.filter((id) =>
                  draftSet.has(id),
                ).length;

                const allSelected =
                  selectedCount === groupIds.length;

                return (
                  <section
                    key={group.key}
                    className={styles.permissionGroup}
                  >
                    <div
                      className={
                        styles.permissionGroupHeader
                      }
                    >
                      <div>
                        <h3
                          className={
                            styles.permissionGroupTitle
                          }
                        >
                          {group.label}
                        </h3>

                        <span
                          className={
                            styles.permissionGroupCount
                          }
                        >
                          {selectedCount}{" "}
                          {t(
                            "roles.permissions.summary.of",
                          )}{" "}
                          {groupIds.length}{" "}
                          {t(
                            "roles.permissions.summary.selected",
                          )}
                        </span>
                      </div>

                      <Can permission="settings.manage">
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() =>
                            toggleGroup(group.permissions)
                          }
                          disabled={saving}
                        >
                          {allSelected
                            ? t(
                                "roles.actions.clearAll",
                              )
                            : t(
                                "roles.actions.selectAll",
                              )}
                        </Button>
                      </Can>
                    </div>

                    <div className={styles.permissionList}>
                      {group.permissions.map((permission) => {
                        const label = getPermissionLabel(
                          permission.key,
                        );

                        const description =
                          getPermissionDescription(
                            permission.key,
                          );

                        return (
                          <label
                            key={permission.id}
                            className={styles.permissionItem}
                          >
                            <input
                              type="checkbox"
                              checked={draftSet.has(
                                permission.id,
                              )}
                              onChange={() =>
                                togglePermission(
                                  permission.id,
                                )
                              }
                              disabled={saving}
                            />

                            <span
                              className={
                                styles.permissionContent
                              }
                            >
                              <span
                                className={
                                  styles.permissionKey
                                }
                              >
                                {label}
                              </span>

                              {description && (
                                <span
                                  className={
                                    styles.permissionDescription
                                  }
                                >
                                  {description}
                                </span>
                              )}
                            </span>
                          </label>
                        );
                      })}
                    </div>
                  </section>
                );
              })}
            </div>
          )}
        </Card.Body>

        {!loadingPermissions && (
          <div className={styles.footer}>
            <Can permission="settings.manage">
              <Button
                type="button"
                variant="ghost"
                disabled={saving || !isDirty}
                onClick={() =>
                  setDraftPermissionIds(
                    rolePermissionIds.map(Number),
                  )
                }
              >
                {t("roles.actions.reset")}
              </Button>
            </Can>

            <Can permission="settings.manage">
              <Button
                type="button"
                variant="primary"
                loading={saving}
                disabled={!isDirty}
                onClick={handleSave}
              >
                {t("roles.actions.saveChanges")}
              </Button>
            </Can>
          </div>
        )}
      </Card>
    </div>
  );
}

function capitalize(value) {
  return value
    ? value.charAt(0).toUpperCase() + value.slice(1)
    : "";
}