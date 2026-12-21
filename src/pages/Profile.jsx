import { useMemo, useState, useEffect } from "react";
import { useTranslation } from "react-i18next";

import Alert from "../components/ui/Alert";
import Avatar from "../components/ui/Avatar";
import Badge from "../components/ui/Badge";
import Button from "../components/ui/Button";
import Card from "../components/ui/Card";
import Input from "../components/ui/Input";
import Modal from "../components/ui/Modal";

import { useAuth } from "../context/AuthContext";
import useProfile from "../hooks/useProfile";
import { PERMISSION_GROUPS } from "../constants/permissions";

import styles from "./Profile.module.css";

const EMPTY_PERMISSIONS = [];
const PERMISSION_GROUP_ORDER = PERMISSION_GROUPS.map((group) => group.key);

function getInitials(name) {
  return (
    name
      ?.split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0])
      .join("")
      .toUpperCase() || "U"
  );
}

function groupPermissions(permissions = []) {
  const groups = new Map();

  for (const permission of permissions) {
    const [module, ...actionParts] = permission.split(".");
    const action = actionParts.join(".");

    if (!module || !action) {
      continue;
    }

    if (!groups.has(module)) {
      groups.set(module, []);
    }

    groups.get(module).push(action);
  }

  return [...groups.entries()].sort(([moduleA], [moduleB]) => {
    const indexA = PERMISSION_GROUP_ORDER.indexOf(moduleA);
    const indexB = PERMISSION_GROUP_ORDER.indexOf(moduleB);

    if (indexA === -1 && indexB === -1) {
      return moduleA.localeCompare(moduleB);
    }

    if (indexA === -1) {
      return 1;
    }

    if (indexB === -1) {
      return -1;
    }

    return indexA - indexB;
  });
}

export default function Profile() {
  const { t } = useTranslation("profile");
  const { user } = useAuth();

  const {
    profileSaving,
    passwordSaving,
    profileError,
    passwordError,
    saveProfile,
    changePassword,
    clearProfileError,
    clearPasswordError,
  } = useProfile();

  // ----------------------------------------
  // Personal information
  // ----------------------------------------

  const [profile, setProfile] = useState({
    displayName: user?.displayName ?? "",
    username: user?.username ?? "",
    phone: user?.phone ?? "",
  });

  const [profileSuccess, setProfileSuccess] = useState(false);
  const [profileValidation, setProfileValidation] = useState({});
  const [profileModalOpen, setProfileModalOpen] = useState(false);

  // Keep the form synchronized with the authenticated user.
  useEffect(() => {
    setProfile({
      displayName: user?.displayName ?? "",
      username: user?.username ?? "",
      phone: user?.phone ?? "",
    });
  }, [
    user?.displayName,
    user?.username,
    user?.phone,
  ]);

  const isProfileDirty =
    profile.displayName !== (user?.displayName ?? "") ||
    profile.username !== (user?.username ?? "") ||
    profile.phone !== (user?.phone ?? "");

  function updateProfileField(field, value) {
    setProfileSuccess(false);
    setProfileValidation((current) => ({
      ...current,
      [field]: undefined,
    }));
    clearProfileError();

    setProfile((current) => ({
      ...current,
      [field]: value,
    }));
  }

  function handleCancelProfile() {
    setProfile({
      displayName: user?.displayName ?? "",
      username: user?.username ?? "",
      phone: user?.phone ?? "",
    });

    setProfileSuccess(false);
    setProfileValidation({});
    clearProfileError();
    setProfileModalOpen(false);
  }

  function openProfileModal() {
    setProfile({
      displayName: user?.displayName ?? "",
      username: user?.username ?? "",
      phone: user?.phone ?? "",
    });
    setProfileValidation({});
    setProfileSuccess(false);
    clearProfileError();
    setProfileModalOpen(true);
  }


  function closeProfileModal() {
    if (!profileSaving) {
      handleCancelProfile();
    }
  }

  async function handleSaveProfile(event) {
    event.preventDefault();

    const nextValidation = {};

    if (!profile.displayName.trim()) {
      nextValidation.displayName = t("validation.displayNameRequired");
    }

    if (!profile.username.trim()) {
      nextValidation.username = t("validation.usernameRequired");
    }

    if (profile.phone && profile.phone.trim().length !== 10) {
      nextValidation.phone = t("validation.phoneLength");
    }

    if (Object.keys(nextValidation).length > 0) {
      setProfileValidation(nextValidation);
      return;
    }

    const result = await saveProfile(profile);

    setProfileSuccess(result.success);

    if (result.success) {
      setProfileModalOpen(false);
    }
  }

  // ----------------------------------------
  // Password
  // ----------------------------------------

  const [password, setPassword] = useState({
    newPassword: "",
    confirmPassword: "",
  });

  const [passwordSuccess, setPasswordSuccess] = useState(false);
  const [passwordModalOpen, setPasswordModalOpen] = useState(false);

  const passwordsMatch =
    password.newPassword === password.confirmPassword;

  const isPasswordValid =
    password.newPassword.length >= 8 &&
    password.confirmPassword.length >= 8 &&
    passwordsMatch;

  function updatePasswordField(field, value) {
    setPasswordSuccess(false);
    clearPasswordError();

    setPassword((current) => ({
      ...current,
      [field]: value,
    }));
  }

  async function handleChangePassword(event) {
    event.preventDefault();

    if (!isPasswordValid) {
      return;
    }

    const result = await changePassword(password.newPassword);

    if (result.success) {
      setPassword({
        newPassword: "",
        confirmPassword: "",
      });

      setPasswordSuccess(true);
      setPasswordModalOpen(false);
    }
  }

  function closePasswordModal() {
    if (!passwordSaving) {
      setPasswordModalOpen(false);
    }
  }

  // ----------------------------------------
  // Effective permissions
  // ----------------------------------------

  const permissions = user?.permissions ?? EMPTY_PERMISSIONS;

  const groupedPermissions = useMemo(
    () => groupPermissions(permissions),
    [permissions],
  );

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <h1 className="page-header__title">
          {t("title")}
        </h1>

        <p className="page-header__subtitle">
          {t("description")}
        </p>
      </header>

      {/* Feedback */}
      {profileSuccess && (
        <Alert
          variant="success"
          title={t("feedback.successTitle")}
          dismissible
          duration={5000}
        >
          {t("feedback.successMessage")}
        </Alert>
      )}

      {passwordSuccess && (
        <Alert
          variant="success"
          title={t("password.successTitle")}
          dismissible
          duration={5000}
        >
          {t("password.successMessage")}
        </Alert>
      )}

      {/* Unified profile information */}
      <Card className={styles.profileCard}>
        <Card.Body className={styles.profileCardBody}>
          <div className={styles.profileLayout}>
            <aside className={styles.profileAside}>
              <div className={styles.avatarWrap}>
                <Avatar
                  src={user?.avatarUrl || undefined}
                  size="xl"
                  
                  fallback={getInitials(user?.displayName)}
                  alt={user?.displayName ?? ""}
                  className={styles.profileAvatar}
                />
              </div>

              <div className={styles.asideIdentity}>
                <h2>{user?.displayName || "—"}</h2>
                <p>{user?.roleName || "—"}</p>
                
              </div>

              <div className={styles.asideActions}>
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => {
                    setPassword({
                      newPassword: "",
                      confirmPassword: "",
                    });
                    setPasswordSuccess(false);
                    clearPasswordError();
                    setPasswordModalOpen(true);
                  }}
                >
                  {t("actions.changePassword")}
                </Button>
              </div>
            </aside>

            <main className={styles.profileContent}>
              <section className={styles.profileSection}>
                <div className={styles.sectionHeader}>
                  <div>
                    <h3>{t("personalTitle")}</h3>
                    <p>{t("personalDescription")}</p>
                  </div>

                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={openProfileModal}
                  >
                    {t("actions.edit")}
                  </Button>
                </div>

                <dl className={styles.personalDetails}>
                  <div>
                    <dt>{t("fields.displayName")}</dt>
                    <dd>{user?.displayName || "—"}</dd>
                  </div>
                  <div>
                    <dt>{t("fields.username")}</dt>
                    <dd>{user?.username ? `@${user.username}` : "—"}</dd>
                  </div>
                  <div>
                    <dt>{t("fields.phone")}</dt>
                    <dd>{user?.phone || "—"}</dd>
                  </div>
                </dl>
              </section>

              <div className={styles.profileDivider} />

              <section className={styles.profileSection}>
                <div className={styles.sectionHeader}>
                  <div>
                    <h3>{t("accountTitle")}</h3>
                    <p>{t("accountDescription")}</p>
                  </div>
                </div>

                <dl className={styles.accountDetails}>
                  <div>
                    <dt>{t("fields.role")}</dt>
                    <dd>{user?.roleName || "—"}</dd>
                  </div>
                  <div>
                    <dt>{t("fields.createdAt")}</dt>
                    <dd>{user?.createdAt || "—"}</dd>
                  </div>
                  <div>
                    <dt>{t("fields.passwordUpdatedAt")}</dt>
                    <dd>{user?.passwordUpdatedAt || "—"}</dd>
                  </div>
                </dl>
              </section>

              <div className={styles.profileDivider} />

              <section className={styles.profileSection}>
                <div className={styles.sectionHeader}>
                  <div>
                    <h3>{t("permissions.title")}</h3>
                    <p>{t("permissions.description")}</p>
                  </div>
                  <Badge variant="primary">
                    {t("permissions.count", { count: permissions.length })}
                  </Badge>
                </div>

                {groupedPermissions.length === 0 ? (
                  <p className={styles.emptyState}>
                    {t("permissions.empty")}
                  </p>
                ) : (
                  <div className={styles.permissionGroups}>
                    {groupedPermissions.map(([module, actions]) => (
                      <div
                        className={styles.permissionGroup}
                        key={module}
                      >
                        <div className={styles.permissionGroupHeader}>
                          <h3>
                            {t(`permissions.groups.${module}`, {
                              defaultValue: t("permissions.actions.unknown"),
                            })}
                          </h3>
                          <Badge variant="default" size="sm">
                            {actions.length}
                          </Badge>
                        </div>

                        <ul className={styles.permissionList}>
                          {actions.map((action) => (
                            <li
                              key={`${module}.${action}`}
                              className={styles.permissionItem}
                            >
                              {t(`permissions.actions.${action}`, {
                                defaultValue: action,
                              })}
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </main>
          </div>
        </Card.Body>
      </Card>

      <Modal
        open={profileModalOpen}
        onClose={closeProfileModal}
        title={t("personalTitle")}
        size="md"
        closeOnOverlay={!profileSaving}
        closeOnEscape={!profileSaving}
        footer={
          <>
            <Button
              type="button"
              variant="secondary"
              onClick={closeProfileModal}
              disabled={profileSaving}
            >
              {t("actions.cancel")}
            </Button>
            <Button
              type="submit"
              form="profile-information-form"
              variant="primary"
              loading={profileSaving}
              disabled={!isProfileDirty}
            >
              {t("actions.save")}
            </Button>
          </>
        }
      >
        <form
          id="profile-information-form"
          className={styles.profileModalForm}
          onSubmit={handleSaveProfile}
          noValidate
        >
          <p className={styles.modalDescription}>
            {t("personalDescription")}
          </p>

          {profileError && (
            <Alert
              variant="danger"
              title={t("feedback.error")}
            >
              {profileError}
            </Alert>
          )}

          <div className={styles.modalFields}>
            <Input
              label={t("fields.displayName")}
              value={profile.displayName}
              error={profileValidation.displayName}
              onChange={(event) =>
                updateProfileField(
                  "displayName",
                  event.target.value,
                )
              }
              required
              disabled={profileSaving}
              autoFocus
            />

            <Input
              label={t("fields.username")}
              value={profile.username}
              error={profileValidation.username}
              onChange={(event) =>
                updateProfileField(
                  "username",
                  event.target.value,
                )
              }
              required
              disabled={profileSaving}
            />

            <Input
              label={t("fields.phone")}
              type="tel"
              value={profile.phone}
              error={profileValidation.phone}
              onChange={(event) =>
                updateProfileField(
                  "phone",
                  event.target.value,
                )
              }
              disabled={profileSaving}
            />
          </div>
        </form>
      </Modal>

      <Modal
        open={passwordModalOpen}
        onClose={closePasswordModal}
        title={t("password.title")}
        size="sm"
        closeOnOverlay={!passwordSaving}
        closeOnEscape={!passwordSaving}
        footer={
          <>
            <Button
              type="button"
              variant="secondary"
              onClick={closePasswordModal}
              disabled={passwordSaving}
            >
              {t("actions.cancel")}
            </Button>
            <Button
              type="submit"
              form="profile-password-form"
              variant="primary"
              loading={passwordSaving}
              disabled={!isPasswordValid}
            >
              {t("password.save")}
            </Button>
          </>
        }
      >
        <form
          id="profile-password-form"
          className={styles.passwordModalForm}
          onSubmit={handleChangePassword}
          noValidate
        >
          <p className={styles.passwordDescription}>
            {t("password.description")}
          </p>

          {passwordError && (
            <Alert
              variant="danger"
              title={t("password.errorTitle", {
                defaultValue: "Unable to change password",
              })}
            >
              {passwordError}
            </Alert>
          )}

          <Input
            label={t("password.newPassword")}
            type="password"
            value={password.newPassword}
            onChange={(event) =>
              updatePasswordField(
                "newPassword",
                event.target.value,
              )
            }
            hint={t("password.passwordHint")}
            autoComplete="new-password"
            minLength={8}
            required
            disabled={passwordSaving}
            autoFocus
          />

          <Input
            label={t("password.confirmPassword")}
            type="password"
            value={password.confirmPassword}
            onChange={(event) =>
              updatePasswordField(
                "confirmPassword",
                event.target.value,
              )
            }
            error={
              password.confirmPassword && !passwordsMatch
                ? t("password.passwordMismatch")
                : undefined
            }
            autoComplete="new-password"
            minLength={8}
            required
            disabled={passwordSaving}
          />
        </form>
      </Modal>
    </div>
  );
}