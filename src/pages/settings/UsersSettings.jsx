import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useTranslation } from "react-i18next";
import { useAuth } from "../../context/AuthContext";
import Alert from "../../components/ui/Alert";
import Badge from "../../components/ui/Badge";
import Button from "../../components/ui/Button";
import ConfirmDialog from "../../components/ui/ConfirmDialog";
import Input from "../../components/ui/Input";
import Modal from "../../components/ui/Modal";
import Select from "../../components/ui/Select";
import Skeleton from "../../components/ui/Skeleton";
import Table from "../../components/ui/Table";
import ManagePermissionsModal from "../../features/settings/components/ManagePermissionsModal";
import {
  PERMISSIONS,
  PERMISSION_GROUPS,
} from "../../constants/permissions";
import useUsers from "../../hooks/useUsers";
import useRoles from "../../hooks/useRoles";
import useUserPermissions from "../../hooks/useUserPermissions";

import styles from "./UsersSettings.module.css";




export default function UsersSettings() {
  const { t } = useTranslation("settings");
  const { can } = useAuth();
  const canManagePermissions = can(PERMISSIONS.PERMISSIONS.MANAGE);
  const {
    users,
    loading,
    error,
    totalCount,
    createUser,
    editUser,
    saving: userSaving,
    changeUserStatus,
    changeUserPassword,
  } = useUsers();

  const {
    roles,
    loading: rolesLoading,
    error: rolesError,
  } = useRoles();

  const [search, setSearch] = useState("");
  const [dialog, setDialog] = useState(null);
  const [pendingStatusChange, setPendingStatusChange] = useState(null);
  const [feedback, setFeedback] = useState("");
  const [operationError, setOperationError] = useState("");

  const searchInputRef = useRef(null);

  const permissionUserId =
    canManagePermissions &&
    (dialog?.type === "details" || dialog?.type === "permissions")
      ? dialog.user?.id ?? null
      : null;

  const {
    permissions: selectedUserPermissions,
    loading: permissionsLoading,
    saving: permissionsSaving,
    error: permissionsError,
    saveOverrides: persistOverrides,
  } = useUserPermissions(
    permissionUserId,
    Boolean(permissionUserId),
  );

  const managedPermissionKeys = useMemo(
    () => PERMISSION_GROUPS.flatMap((group) => group.permissions),
    [],
  );

  const visibleUsers = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();

    if (!query) return users;

    return users.filter(
      (user) =>
        user.displayName.toLocaleLowerCase().includes(query) ||
        user.username.toLocaleLowerCase().includes(query),
    );
  }, [users, search]);

  const activeCount = users.filter((user) => user.active).length;
  const inactiveCount = users.length - activeCount;

  function roleName(role) {
    return t(`users.management.roles.${role}`);
  }

  function showFeedback(message) {
    setFeedback(message);
    setOperationError("");
  }

  function getRequestError(error) {
    const detail = error.response?.data?.detail;

    if (typeof detail === "string") return detail;

    if (Array.isArray(detail)) {
      return detail.map((item) => item.msg).join(", ");
    }

    return error.message || "An unexpected error occurred";
  }

  async function saveUser(values) {
    try {
      if (dialog.user) {
        await editUser(dialog.user.id, {
          displayName: values.displayName,
          username: values.username,
          phone: values.phone,
          roleId: values.roleId,
        });

        showFeedback(t("users.management.feedback.updated"));
      } else {
        await createUser({
          displayName: values.displayName,
          username: values.username,
          phone: values.phone,
          roleId: values.roleId,
          password: values.password,
        });

        showFeedback(t("users.management.feedback.created"));
      }

      setDialog(null);
    } catch (error) {
      setOperationError(getRequestError(error));
    }
  }

  async function changeStatus() {
    if (!pendingStatusChange) return;

    const target = pendingStatusChange;

    try {
      await changeUserStatus(target.id, !target.active);

      showFeedback(
        target.active
          ? t("users.management.feedback.deactivated")
          : t("users.management.feedback.activated"),
      );

      setPendingStatusChange(null);
    } catch (error) {
      setOperationError(getRequestError(error));
    }
  }

  async function saveOverrides(overrides) {
    await persistOverrides(overrides, managedPermissionKeys);

    showFeedback(
      t("users.management.feedback.permissionsSaved"),
    );

    setDialog(null);
  }

  async function handlePasswordChanged(newPassword) {
    await changeUserPassword(dialog.user.id, newPassword);

    setDialog(null);

    showFeedback(
      t("users.management.feedback.passwordChanged"),
    );
  }

  const columns = [
    {
      key: "displayName",
      label: t("users.management.table.user"),
      sortable: true,
      render: (_, user) => (
        <button
          type="button"
          className={styles.userCell}
          onClick={() => setDialog({ type: "details", user })}
        >
          <span className={styles.avatar}>
            {getInitials(user.displayName)}
          </span>

          <span className={styles.userIdentity}>
            <strong>{user.displayName}</strong>
            <span>@{user.username}</span>
          </span>
        </button>
      ),
    },
    {
      key: "role",
      label: t("users.management.table.role"),
      sortable: true,
      render: (role) => (
        <Badge variant={roleBadgeVariant(role)}>
          {roleName(role)}
        </Badge>
      ),
    },
    {
      key: "active",
      label: t("users.management.table.status"),
      sortable: true,
      render: (active) => (
        <Badge variant={active ? "success" : "default"} dot>
          {t(active ? "users.status.active" : "users.status.inactive")}
        </Badge>
      ),
    },
    {
      key: "createdAtSort",
      label: t("users.management.table.created"),
      sortable: true,
      render: (_, user) => (
        <span className={styles.dateCell}>
          {user.createdAtSort || "—"}
        </span>
      ),
    },
    {
      key: "actions",
      label: t("users.management.table.actions"),
      align: "right",
      width: "72px",
      render: (_, user) => (
        <UserActionMenu
          trigger={<MoreIcon />}
          items={[
            {
              label: t("users.management.actions.view"),
              icon: <EyeIcon />,
              onClick: () => setDialog({ type: "details", user }),
            },
            {
              label: t("users.actions.edit"),
              icon: <EditIcon />,
              onClick: () => setDialog({ type: "edit", user }),
            },
            ...(canManagePermissions
              ? [
                  {
                    label: t("users.management.actions.permissions"),
                    icon: <ShieldIcon />,
                    onClick: () =>
                      setDialog({ type: "permissions", user }),
                  },
                ]
              : []),
            {
              label: t("users.actions.changePassword"),
              icon: <KeyIcon />,
              onClick: () => setDialog({ type: "password", user }),
            },
            { divider: true },
            {
              label: t(
                user.active
                  ? "users.actions.deactivate"
                  : "users.actions.activate",
              ),
              icon: user.active ? <PauseIcon /> : <CheckIcon />,
              danger: user.active,
              onClick: () => setPendingStatusChange(user),
            },
          ]}
        />
      ),
    },
  ];

  return (
    <section className={styles.page}>
      <header className={styles.header}>
        <div>
          <div className={styles.eyebrow}>
            <UsersIcon />
            {t("users.management.eyebrow")}
          </div>

          <h2 className={styles.title}>
            {t("users.management.title")}
          </h2>

          <p className={styles.description}>
            {t("users.management.description")}
          </p>
        </div>

        <Button
          variant="primary"
          leftIcon={<PlusIcon />}
          disabled={rolesLoading}
          onClick={() => setDialog({ type: "create", user: null })}
        >
          {t("users.actions.add")}
        </Button>
      </header>

      {feedback && (
        <Alert
          variant="success"
          title={t("users.management.feedback.title")}
          dismissible
          duration={4500}
          onDismiss={() => setFeedback("")}
        >
          {feedback}
        </Alert>
      )}

      {(error || rolesError || operationError) && (
        <Alert
          variant="danger"
          title={t("users.management.errors.title")}
        >
          {operationError || error || rolesError}
        </Alert>
      )}

      <div
        className={styles.stats}
        aria-label={t("users.management.stats.label")}
        aria-busy={loading}
      >
        {loading ? (
          Array.from({ length: 3 }, (_, index) => (
            <Skeleton key={index} variant="card" height={82} />
          ))
        ) : (
          <>
            <Stat
              label={t("users.management.stats.total")}
              value={totalCount}
              icon={<UsersIcon />}
              tone="blue"
            />

            <Stat
              label={t("users.management.stats.active")}
              value={activeCount}
              icon={<CheckIcon />}
              tone="green"
            />

            <Stat
              label={t("users.management.stats.inactive")}
              value={inactiveCount}
              icon={<PauseIcon />}
              tone="gray"
            />
          </>
        )}
      </div>

      <div className={styles.tableCard}>
        <div className={styles.tableHeader}>
          <div>
            <h3>{t("users.management.table.title")}</h3>
            <span>
              {t("users.management.table.count", {
                count: totalCount,
              })}
            </span>
          </div>

          <div className={styles.searchWrapper}>
            <Input
              ref={searchInputRef}
              className={styles.search}
              type="search"
              value={search}
              rightAction={
                <button
                  type="button"
                  onClick={() => searchInputRef.current?.focus()}
                  aria-label={t("users.search.ariaLabel")}
                >
                  <SearchIcon />
                </button>
              }
              aria-label={t("users.search.ariaLabel")}
              placeholder={t("users.search.placeholder")}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>
        </div>

        <Table
          columns={columns}
          data={visibleUsers}
          keyField="id"
          loading={loading}
          loadingRows={5}
          emptyMessage={
            search
              ? t("users.empty.search")
              : t("users.management.table.empty")
          }
        />
      </div>

      {(dialog?.type === "create" || dialog?.type === "edit") && (
        <UserFormModal 
          user={dialog.user}
          users={users}
          roles={roles}
          onClose={() => setDialog(null)}
          onSave={saveUser}
        />
      )}

      {dialog?.type === "details" && (
        <UserDetailsModal
          user={dialog.user}
          roleName={roleName}
          effectivePermissionCount={
            selectedUserPermissions?.effectivePermissions.length ?? null
          }
          permissionsLoading={permissionsLoading}
          permissionsError={permissionsError}
          canManagePermissions={canManagePermissions}
          onClose={() => setDialog(null)}
          onEdit={() => setDialog({ type: "edit", user: dialog.user })}
          onManagePermissions={() =>
            setDialog({ type: "permissions", user: dialog.user })
          }
        />
      )}

      {dialog?.type === "password" && (
        <ChangePasswordModal
          user={dialog.user}
          saving={userSaving}
          onClose={() => setDialog(null)}
          onChanged={handlePasswordChanged}
        />
      )}

      {dialog?.type === "permissions" && (
        selectedUserPermissions ? (
          <ManagePermissionsModal
            key={`${dialog.user.id}-${dialog.user.role}`}
            open
            user={dialog.user}
            rolePermissions={selectedUserPermissions.rolePermissions}
            overrides={selectedUserPermissions.overrides}
            saving={permissionsSaving}
            error={permissionsError}
            onClose={() => setDialog(null)}
            onSave={saveOverrides}
          />
        ) : (
          <Modal
            open
            onClose={() => setDialog(null)}
            title={t("users.management.permissions.title")}
          >
            {permissionsError ? (
              <Alert
                variant="danger"
                title={t("users.management.errors.title")}
              >
                {permissionsError}
              </Alert>
            ) : permissionsLoading ? (
              <div role="status" aria-label={t("common:loading")}>
                <Skeleton variant="card" height={180} />
              </div>
            ) : (
              <Alert
                variant="danger"
                title={t("users.management.errors.title")}
              >
                {t("users.management.errors.permissionsLoad")}
              </Alert>
            )}
          </Modal>
        )
      )}

      <ConfirmDialog
        open={!!pendingStatusChange}
        onClose={() => setPendingStatusChange(null)}
        onConfirm={changeStatus}
        title={t(
          pendingStatusChange?.active
            ? "users.management.confirm.deactivateTitle"
            : "users.management.confirm.activateTitle",
        )}
        description={t(
          pendingStatusChange?.active
            ? "users.management.confirm.deactivateDescription"
            : "users.management.confirm.activateDescription",
          { name: pendingStatusChange?.displayName },
        )}
        confirmText={t(
          pendingStatusChange?.active
            ? "users.actions.deactivate"
            : "users.actions.activate",
        )}
        confirmVariant={
          pendingStatusChange?.active ? "danger" : "primary"
        }
      />
    </section>
  );
}


function UserFormModal({ user, users, roles, onClose, onSave }) {
  const { t } = useTranslation("settings");

  const [values, setValues] = useState(() =>
    user
      ? {
          displayName: user.displayName,
          username: user.username,
          phone: user.phone ?? "",
          roleId: user.roleId,
          password: "",
        }
      : emptyUserForm(roles),
  );

  const [errors, setErrors] = useState({});
  const isEditing = Boolean(user);

  function updateField(field, value) {
    setValues((current) => ({
      ...current,
      [field]: value,
    }));

    setErrors((current) => ({
      ...current,
      [field]: "",
    }));
  }

  function submit(event) {
    event.preventDefault();

    const nextErrors = {};

    const displayName = values.displayName.trim();
    const username = values.username.trim();
    const phone = values.phone.trim();

    if (!displayName) {
      nextErrors.displayName = t(
        "users.management.validation.nameRequired",
      );
    }

    if (!username) {
      nextErrors.username = t(
        "users.management.validation.usernameRequired",
      );
    } else if (
      users.some(
        (item) =>
          item.id !== user?.id &&
          item.username.toLowerCase() === username.toLowerCase(),
      )
    ) {
      nextErrors.username = t(
        "users.management.validation.usernameTaken",
      );
    }

    if (phone && phone.length !== 10) {
      nextErrors.phone = t(
        "users.management.validation.phoneLength",
        { defaultValue: "Phone number must contain 10 characters" },
      );
    }

    if (!values.roleId || Number(values.roleId) <= 0) {
      nextErrors.roleId = t(
        "users.management.validation.roleRequired",
        { defaultValue: "Please select a role" },
      );
    }

    if (!isEditing && values.password.length < 8) {
      nextErrors.password = t(
        "users.management.validation.passwordLength",
      );
    }

    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) return;

    onSave({
      displayName,
      username,
      phone,
      roleId: Number(values.roleId),
      password: values.password,
    });
  }

  const roleOptions = roles.map((role) => ({
    value: String(role.id),
    label: t(`users.management.roles.${role.key}`, {
      defaultValue: role.name,
    }),
  }));

  const footer = (
    <>
      <Button variant="secondary" onClick={onClose}>
        {t("common:cancel")}
      </Button>

      <Button variant="primary" type="submit" form="user-form">
        {t(
          isEditing
            ? "users.management.form.save"
            : "users.management.form.create",
        )}
      </Button>
    </>
  );

  return (
    <Modal
      open
      onClose={onClose}
      title={t(
        isEditing
          ? "users.management.form.editTitle"
          : "users.management.form.createTitle",
      )}
      footer={footer}
    >
      <form
        id="user-form"
        className={styles.form}
        onSubmit={submit}
        noValidate
      >
        <p className={styles.modalIntro}>
          {t("users.management.form.description")}
        </p>

        <Input
          label={t("users.management.form.displayName")}
          placeholder={t(
            "users.management.form.displayNamePlaceholder",
          )}
          value={values.displayName}
          error={errors.displayName}
          required
          autoFocus
          onChange={(event) =>
            updateField("displayName", event.target.value)
          }
        />

        <Input
          label={t("users.management.form.username")}
          placeholder={t(
            "users.management.form.usernamePlaceholder",
          )}
          value={values.username}
          error={errors.username}
          required
          onChange={(event) =>
            updateField("username", event.target.value)
          }
        />

        <Input
          label={t("users.management.form.phone", {
            defaultValue: "Phone",
          })}
          placeholder={t(
            "users.management.form.phonePlaceholder",
            { defaultValue: "Enter phone number" },
          )}
          type="tel"
          value={values.phone}
          error={errors.phone}
          onChange={(event) =>
            updateField("phone", event.target.value)
          }
        />

        <Select
          label={t("users.management.form.role")}
          value={String(values.roleId ?? "")}
          options={roleOptions}
          onChange={(event) =>
            updateField("roleId", Number(event.target.value))
          }
        />

        {!isEditing && (
          <Input
            label={t("users.management.form.password")}
            type="password"
            placeholder={t(
              "users.management.form.passwordPlaceholder",
            )}
            value={values.password}
            error={errors.password}
            hint={t("users.management.form.passwordHint")}
            required
            onChange={(event) =>
              updateField("password", event.target.value)
            }
          />
        )}
      </form>
    </Modal>
  );
}


function UserDetailsModal({
  user,
  roleName,
  effectivePermissionCount,
  permissionsLoading,
  permissionsError,
  canManagePermissions,
  onClose,
  onEdit,
  onManagePermissions,
}) {
  const { t } = useTranslation("settings");

  if (!user) return null;

  const footer = (
    <>
      <Button variant="secondary" onClick={onClose}>
        {t("common:close")}
      </Button>

      {canManagePermissions && (
        <Button
          variant="secondary"
          leftIcon={<ShieldIcon />}
          onClick={onManagePermissions}
        >
          {t("users.management.actions.permissions")}
        </Button>
      )}

      <Button
        variant="primary"
        leftIcon={<EditIcon />}
        onClick={onEdit}
      >
        {t("users.actions.edit")}
      </Button>
    </>
  );

  return (
    <Modal
      open
      onClose={onClose}
      title={t("users.management.details.title")}
      footer={footer}
    >
      <div className={styles.detailHeading}>
        <span className={`${styles.avatar} ${styles.avatarLarge}`}>
          {getInitials(user.displayName)}
        </span>

        <div>
          <strong>{user.displayName}</strong>
          <span>@{user.username}</span>
        </div>

        <Badge variant={user.active ? "success" : "default"} dot>
          {t(user.active ? "users.status.active" : "users.status.inactive")}
        </Badge>
      </div>

      <dl className={styles.detailList}>
        <div>
          <dt>{t("users.management.details.role")}</dt>
          <dd>
            <Badge variant={roleBadgeVariant(user.role)}>
              {roleName(user.role)}
            </Badge>
          </dd>
        </div>

        <div>
          <dt>{t("users.management.details.username")}</dt>
          <dd>@{user.username}</dd>
        </div>

        <div>
          <dt>
            {t("users.management.form.phone", {
              defaultValue: "Phone",
            })}
          </dt>
          <dd>{user.phone || "—"}</dd>
        </div>

        <div>
          <dt>{t("users.management.details.created")}</dt>
          <dd>{user.createdAt || "—"}</dd>
        </div>

        {canManagePermissions && (
          <div>
            <dt>{t("users.management.details.access")}</dt>
            <dd>
              {permissionsLoading
                ? t("common:loading", { defaultValue: "Loading..." })
                : permissionsError
                  ? "—"
                  : t("users.management.details.accessSummary", {
                      count: effectivePermissionCount ?? 0,
                    })}
            </dd>
          </div>
        )}

        <div>
          <dt>
            {t("users.management.password.updatedAt", {
              defaultValue: "Password updated",
            })}
          </dt>
          <dd>
            {user.passwordUpdatedAt
              ? user.passwordUpdatedAt
              : "—"}
          </dd>
        </div>
      </dl>

      <p className={styles.noPasswordNote}>
        <LockIcon />
        {t("users.management.details.passwordHidden")}
      </p>
    </Modal>
  );
}



function ChangePasswordModal({
  user,
  saving,
  onClose,
  onChanged,
}) {
  const { t } = useTranslation("settings");

  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [error, setError] = useState("");

  async function submit(event) {
    event.preventDefault();
    setError("");

    if (password.length < 8) {
      setError(t("users.management.validation.passwordLength"));
      return;
    }

    if (password !== confirmation) {
      setError(t("users.management.validation.passwordMismatch"));
      return;
    }

    try {
      await onChanged(password);
    } catch (err) {
      const detail = err.response?.data?.detail;

      if (typeof detail === "string") {
        setError(detail);
      } else if (Array.isArray(detail)) {
        setError(detail.map((item) => item.msg).join(", "));
      } else {
        setError(
          t("users.management.password.saveError", {
            defaultValue: "Unable to change password. Please try again.",
          }),
        );
      }
    }
  }

  const footer = (
    <>
      <Button
        variant="secondary"
        onClick={onClose}
        disabled={saving}
      >
        {t("common:cancel")}
      </Button>

      <Button
        variant="primary"
        type="submit"
        form="password-form"
        disabled={saving}
      >
        {saving
          ? t("common:loading", { defaultValue: "Saving..." })
          : t("users.management.password.save")}
      </Button>
    </>
  );

  return (
    <Modal
      open
      onClose={onClose}
      title={t("users.management.password.title")}
      footer={footer}
    >
      {user && (
        <form
          id="password-form"
          className={styles.form}
          onSubmit={submit}
          noValidate
        >
          <div className={styles.passwordUser}>
            <span className={styles.avatar}>
              {getInitials(user.displayName)}
            </span>

            <span>
              <strong>{user.displayName}</strong>
              <small>@{user.username}</small>
            </span>
          </div>

          <Input
            label={t("users.management.password.newPassword")}
            type="password"
            value={password}
            error={error}
            hint={t("users.management.form.passwordHint")}
            required
            autoFocus
            disabled={saving}
            onChange={(event) => {
              setPassword(event.target.value);
              setError("");
            }}
          />

          <Input
            label={t("users.management.password.confirmPassword")}
            type="password"
            value={confirmation}
            required
            disabled={saving}
            onChange={(event) => setConfirmation(event.target.value)}
          />
        </form>
      )}
    </Modal>
  );
}


function UserActionMenu({ trigger, items }) {
  const [open, setOpen] = useState(false);
  const [position, setPosition] = useState(null);
  const wrapperRef = useRef(null);
  const triggerRef = useRef(null);
  const menuRef = useRef(null);

  function updatePosition() {
    if (!triggerRef.current) return;

    const triggerRect = triggerRef.current.getBoundingClientRect();
    const menuWidth = menuRef.current?.offsetWidth ?? 224;
    const menuHeight = menuRef.current?.offsetHeight ?? 280;
    const padding = 8;
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;

    let left = triggerRect.right - menuWidth;
    left = Math.max(
      padding,
      Math.min(left, viewportWidth - menuWidth - padding),
    );

    let top = triggerRect.bottom + 4;
    if (
      top + menuHeight > viewportHeight - padding &&
      triggerRect.top - menuHeight - 4 >= padding
    ) {
      top = triggerRect.top - menuHeight - 4;
    }

    top = Math.max(
      padding,
      Math.min(top, viewportHeight - menuHeight - padding),
    );

    setPosition({ left, top });
  }

  useEffect(() => {
    if (!open) return;

    updatePosition();
    const measureFrame = window.requestAnimationFrame(updatePosition);

    function handleOutsideClick(event) {
      if (
        !wrapperRef.current?.contains(event.target) &&
        !menuRef.current?.contains(event.target)
      ) {
        setOpen(false);
      }
    }

    function handleEscape(event) {
      if (event.key === "Escape") setOpen(false);
    }

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);
    window.addEventListener("resize", updatePosition);
    window.addEventListener("scroll", updatePosition, true);

    return () => {
      window.cancelAnimationFrame(measureFrame);
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
      window.removeEventListener("resize", updatePosition);
      window.removeEventListener("scroll", updatePosition, true);
    };
  }, [open]);

  function toggleMenu() {
    if (!open) {
      setPosition(null);
    }
    setOpen((current) => !current);
  }

  function handleItemClick(item) {
    item.onClick?.();
    setOpen(false);
  }

  return (
    <div ref={wrapperRef} className={styles.actionMenuWrapper}>
      <button
        ref={triggerRef}
        type="button"
        className={styles.actionMenuTrigger}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={toggleMenu}
      >
        {trigger}
      </button>

      {open &&
        position &&
        createPortal(
          <div
            ref={menuRef}
            role="menu"
            className={styles.actionMenu}
            style={{ left: position.left, top: position.top }}
          >
            {items.map((item, index) =>
              item.divider ? (
                <div
                  key={`divider-${index}`}
                  className={styles.actionMenuDivider}
                  role="separator"
                />
              ) : (
                <button
                  key={`item-${index}`}
                  type="button"
                  role="menuitem"
                  className={`${styles.actionMenuItem} ${
                    item.danger ? styles.actionMenuItemDanger : ""
                  }`}
                  onClick={() => handleItemClick(item)}
                >
                  {item.icon && (
                    <span className={styles.actionMenuIcon}>
                      {item.icon}
                    </span>
                  )}
                  <span>{item.label}</span>
                </button>
              ),
            )}
          </div>,
          document.body,
        )}
    </div>
  );
}

function Stat({ label, value, icon, tone }) {
  return (
    <div className={styles.stat}>
      <span className={`${styles.statIcon} ${styles[`tone${tone}`]}`} aria-hidden="true">
        {icon}
      </span>
      <span className={styles.statCopy}>
        <span>{label}</span>
        <strong>{value}</strong>
      </span>
    </div>
  );
}

function emptyUserForm(roles = []) {
  const defaultRole =
    roles.find((role) => role.key === "receptionist") ?? roles[0];

  return {
    displayName: "",
    username: "",
    phone: "",
    roleId: defaultRole?.id ?? "",
    password: "",
  };
}

function getInitials(name) {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

function roleBadgeVariant(role) {
  return role === "admin" ? "primary" : role === "doctor" ? "info" : "default";
}

function Icon({ children, size = 18, ...props }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      {children}
    </svg>
  );
}

function UsersIcon() {
  return <Icon><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" /></Icon>;
}
function PlusIcon() {
  return <Icon><path d="M12 5v14M5 12h14" /></Icon>;
}
function SearchIcon() {
  return <Icon><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></Icon>;
}
function MoreIcon() {
  return <Icon><circle cx="5" cy="12" r="1" /><circle cx="12" cy="12" r="1" /><circle cx="19" cy="12" r="1" /></Icon>;
}
function EyeIcon() {
  return <Icon><path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6Z" /><circle cx="12" cy="12" r="2.5" /></Icon>;
}
function EditIcon() {
  return <Icon><path d="m15 5 4 4M4 20l4-.8L19 8a2.1 2.1 0 0 0-3-3L5 16l-1 4Z" /></Icon>;
}
function ShieldIcon() {
  return <Icon><path d="M12 3 20 6v5c0 5-3.4 8.5-8 10-4.6-1.5-8-5-8-10V6l8-3Z" /><path d="m9 12 2 2 4-4" /></Icon>;
}
function KeyIcon() {
  return <Icon><circle cx="8" cy="15" r="4" /><path d="m11 12 9-9M16 7l2 2M13 10l2 2" /></Icon>;
}
function PauseIcon() {
  return <Icon><circle cx="12" cy="12" r="9" /><path d="M10 9v6M14 9v6" /></Icon>;
}
function CheckIcon() {
  return <Icon><path d="m5 12 4 4L19 6" /></Icon>;
}
function LockIcon() {
  return <Icon size={16}><rect x="4" y="10" width="16" height="11" rx="2" /><path d="M8 10V7a4 4 0 0 1 8 0v3" /></Icon>;
}
