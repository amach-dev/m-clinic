  import { useMemo, useState } from "react";
  import { useTranslation } from "react-i18next";

  import Button from "../../../components/ui/Button";
  import ConfirmDialog from "../../../components/ui/ConfirmDialog";
  import Alert from "../../../components/ui/Alert";
  import Modal from "../../../components/ui/Modal";
  import Select from "../../../components/ui/Select";
  import { PERMISSION_GROUPS } from "../../../constants/permissions";

  import styles from "./ManagePermissionsModal.module.css";

  const STATES = ["Inherit", "Allow", "Deny"];

  export default function ManagePermissionsModal({
    open,
    user,
    rolePermissions,
    overrides,
    saving = false,
    error = null,
    onClose,
    onSave,
  }) {
    const { t } = useTranslation("settings");
    const [draft, setDraft] = useState(() => buildStates(overrides));
    const [initial] = useState(() => buildStates(overrides));
    const [openGroups, setOpenGroups] = useState(() => new Set(
      PERMISSION_GROUPS.map((group) => group.key),
    ));
    const [confirmReset, setConfirmReset] = useState(false);

    const permissions = useMemo(
      () => PERMISSION_GROUPS.flatMap((group) => group.permissions),
      [],
    );
    const isDirty = permissions.some(
      (permission) => (draft[permission] ?? "Inherit") !== (initial[permission] ?? "Inherit"),
    );
    const counts = useMemo(
      () => permissions.reduce(
        (result, permission) => {
          const state = draft[permission] ?? "Inherit";
          result[state] += 1;
          return result;
        },
        { Inherit: 0, Allow: 0, Deny: 0 },
      ),
      [draft, permissions],
    );

    function getEffectiveState(permission) {
    const state = draft[permission] ?? "Inherit";

    if (state === "Allow") return true;
    if (state === "Deny") return false;

    return rolePermissions.includes(permission);
  }

    async function save() {
    const nextOverrides = Object.fromEntries(
      permissions
        .filter((permission) => draft[permission] !== "Inherit")
        .map((permission) => [
          permission,
          draft[permission],
        ]),
    );

    try {
      await onSave(nextOverrides);
    } catch {
      // Keep the modal open.
      // The Hook exposes the error to the user.
    }
  }

    function handleClose() {
      if (!saving) onClose();
    }

    function toggleGroup(key) {
      setOpenGroups((current) => {
        const next = new Set(current);
        if (next.has(key)) next.delete(key);
        else next.add(key);
        return next;
      });
    }

    if (!user) return null;

    const footer = (
      <>
        <Button
          variant="secondary"
          disabled={saving}
          onClick={onClose}
        >
          {t("common:cancel")}
        </Button>
        <Button
          variant="primary"
          disabled={!isDirty || saving}
          loading={saving}
          onClick={save}
        >
          {t("users.management.permissions.save")}
        </Button>
      </>
    );

    return (
      <>
        <Modal
          open={open}
          onClose={handleClose}
          title={t("users.management.permissions.title")}
          size="xl"
          footer={footer}
          closeOnOverlay={!saving}
          closeOnEscape={!saving}
          hideCloseButton={saving}
        >
          <div className={styles.content}>
            <div className={styles.heading}>
              <div className={styles.user}>
                <span className={styles.avatar}>{getInitials(user.displayName)}</span>
                <span>
                  <strong>{user.displayName}</strong>
                  <small>
                    @{user.username}
                    <span className={styles.roleDivider}>·</span>
                    {t(`users.management.roles.${user.role}`)}
                  </small>
                </span>
              </div>
              <p>{t("users.management.permissions.intro")}</p>
            </div>

            <div className={styles.summary}>
              <div className={styles.summaryText}>
                <strong>{t("users.management.permissions.summaryTitle")}</strong>
                <span>{t("users.management.permissions.summaryHint")}</span>
              </div>
              <div className={styles.counters}>
                <span className={styles.counterNeutral}>
                  <i />{t("users.management.permissions.inheritedCount", { count: counts.Inherit })}
                </span>
                <span className={styles.counterAllow}>
                  <i />{t("users.management.permissions.allowedCount", { count: counts.Allow })}
                </span>
                <span className={styles.counterDeny}>
                  <i />{t("users.management.permissions.deniedCount", { count: counts.Deny })}
                </span>
              </div>
            </div>

            <div className={styles.legend}>
              <span className={styles.legendInherited}>{t("users.management.permissions.states.inherit")}</span>
              <span className={styles.legendAllow}>{t("users.management.permissions.states.allow")}</span>
              <span className={styles.legendDeny}>{t("users.management.permissions.states.deny")}</span>
              <Button
                variant="ghost"
                size="sm"
                disabled={
                  saving ||
                  !permissions.some(
                    (permission) => draft[permission] !== "Inherit",
                  )
                }
                onClick={() => setConfirmReset(true)}
              >
                {t("users.management.permissions.resetAll")}
              </Button>
            </div>

            <div className={styles.groups}>
              {PERMISSION_GROUPS.map((group) => {
                const isOpen = openGroups.has(group.key);
                const customized = group.permissions.filter(
                  (permission) => draft[permission] !== "Inherit",
                ).length;

                return (
                  <section key={group.key} className={styles.group}>
                    <button
                      type="button"
                      className={styles.groupToggle}
                      aria-expanded={isOpen}
                      onClick={() => toggleGroup(group.key)}
                    >
                      <span className={`${styles.chevron} ${isOpen ? styles.chevronOpen : ""}`}>
                        <ChevronIcon />
                      </span>
                      <span className={styles.groupName}>
                        <strong>{t(`users.management.permissionGroups.${group.key}`)}</strong>
                        <small>
                          {t("users.management.permissions.groupCount", {
                            count: group.permissions.length,
                          })}
                        </small>
                      </span>
                      {customized > 0 && (
                        <span className={styles.customized}>
                          {t("users.management.permissions.customizedCount", {
                            count: customized,
                          })}
                        </span>
                      )}
                    </button>

                    {isOpen && (
                      <div className={styles.permissionList}>
                        {group.permissions.map((permission) => {
                          const state = draft[permission] ?? "Inherit";

                          const inheritedAllowed = rolePermissions.includes(permission);
                          const effectiveAllowed = getEffectiveState(permission);

                          const action = permission.split(".")[1];

                          return (
                            <div key={permission} className={styles.permissionRow}>
                              <span className={styles.permissionInfo}>
                                <strong>
                                  {t(
                                    `users.management.permissions.labels.${group.key}.${action}`,
                                  )}
                                </strong>

                                <small>
                                  {t(
                                    `users.management.permissions.roleStates.${
                                      inheritedAllowed ? "allowed" : "denied"
                                    }`,
                                  )}
                                </small>
                              </span>

                              <span className={styles.effective}>
                                <span
                                  className={
                                    effectiveAllowed
                                      ? styles.effectiveAllowed
                                      : styles.effectiveDenied
                                  }
                                >
                                  {t(
                                    state === "Allow"
                                      ? "users.management.permissions.customAllow"
                                      : state === "Deny"
                                        ? "users.management.permissions.customDeny"
                                        : `users.management.permissions.roleStates.${
                                            effectiveAllowed ? "allowed" : "denied"
                                          }`,
                                  )}
                                </span>
                              </span>

                              <Select
                                className={`${styles.stateSelect} ${styles[`select${state}`]}`}
                                aria-label={t(
                                  "users.management.permissions.selectAria",
                                  {
                                    permission: t(
                                      `users.management.permissions.labels.${group.key}.${action}`,
                                    ),
                                  },
                                )}
                                value={state}
                                options={STATES.map((value) => ({
                                  value,
                                  label: t(
                                    `users.management.permissions.states.${value.toLowerCase()}`,
                                  ),
                                }))}
                                disabled={
                                  saving
                                }
                                onChange={(event) =>
                                  setDraft((current) => ({
                                    ...current,
                                    [permission]: event.target.value,
                                  }))
                                }
                              />
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </section>
                );
              })}
            </div>
            {error && (
              <Alert
                variant="danger"
                title={t("users.management.errors.title")}
              >
                {typeof error === "string"
                  ? error
                  : "Unable to save permissions. Please try again."}
              </Alert>
            )}
          </div>
        </Modal>

        <ConfirmDialog
          open={confirmReset}
          onClose={() => setConfirmReset(false)}
          onConfirm={() => {
            setDraft(Object.fromEntries(permissions.map((permission) => [permission, "Inherit"])));
            setConfirmReset(false);
          }}
          title={t("users.management.permissions.resetTitle")}
          description={t("users.management.permissions.resetDescription")}
          confirmText={t("users.management.permissions.resetConfirm")}
          confirmVariant="danger"
        />
      </>
    );
  }

  function getInitials(name) {
    return name
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0])
      .join("")
      .toUpperCase();
  }

  function buildStates(overrides = {}) {
    return Object.fromEntries(
      PERMISSION_GROUPS.flatMap((group) =>
        group.permissions.map((permission) => [
          permission,
          overrides?.[permission] ?? "Inherit",
        ]),
      ),
    );
  }

  function ChevronIcon() {
    return (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="m8 10 4 4 4-4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
