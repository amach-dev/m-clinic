import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";

import Button from "../../components/ui/Button";
import Card from "../../components/ui/Card";
import Dropdown from "../../components/ui/Dropdown";
import Table from "../../components/ui/Table";
import Can from "../../components/auth/Can";

import {
  UsersProvider,
  useUsersContext,
} from "../../context/UsersContext";

import CreateUserModal from "../../features/settings/components/CreateUserModal";
import EditUserModal from "../../features/settings/components/EditUserModal";
import ChangeUserPasswordModal from "../../features/settings/components/ChangeUserPasswordModal";

import styles from "./UsersSettings.module.css";

export default function UsersSettings() {
  return (
    <UsersProvider>
      <UsersSettingsContent />
    </UsersProvider>
  );
}

function UsersSettingsContent() {
  const { t } = useTranslation("settings");

  const {
    users,
    loading,
    saving,
    error,
    deactivateUser,
    activateUser,
    reload,
  } = useUsersContext();

  const [query, setQuery] = useState("");
  const [createModalOpen, setCreateModalOpen] =
    useState(false);
  const [editModalOpen, setEditModalOpen] =
    useState(false);
  const [selectedUser, setSelectedUser] =
    useState(null);
  const [passwordModalOpen, setPasswordModalOpen] =
    useState(false);

  const getRoleLabel = (roleKey) => {
    if (!roleKey) {
      return "";
    }

    return t(`roles.names.${roleKey}`, {
      defaultValue: roleKey,
    });
  };

  const filteredUsers = useMemo(() => {
    const normalizedQuery = query
      .trim()
      .toLowerCase();

    if (!normalizedQuery) {
      return users;
    }

    return users.filter((user) => {
      const username =
        user.username?.toLowerCase() ?? "";

      const displayName =
        user.display_name?.toLowerCase() ?? "";

      const roleLabel = getRoleLabel(
        user.role_key,
      ).toLowerCase();

      return (
        username.includes(normalizedQuery) ||
        displayName.includes(normalizedQuery) ||
        roleLabel.includes(normalizedQuery)
      );
    });
  }, [users, query, t]);

  async function handleToggleActive(user) {
    try {
      if (user.is_active) {
        await deactivateUser(user.id);
      } else {
        await activateUser(user.id);
      }
    } catch {
      // Error is already handled by useUsers.
    }
  }

  const columns = [
    {
      key: "display_name",
      label: t("users.table.user"),
      sortable: true,
      render: (_, user) => (
        <div className={styles.userCell}>
          <div className={styles.avatar}>
            {getInitials(
              user.display_name,
              user.username,
            )}
          </div>

          <div className={styles.userInfo}>
            <div className={styles.userName}>
              {user.display_name}
            </div>

            <div className={styles.username}>
              @{user.username}
            </div>
          </div>
        </div>
      ),
    },

    {
      key: "role_key",
      label: t("users.table.role"),
      sortable: true,
      render: (value) => (
        <span className={styles.role}>
          {getRoleLabel(value)}
        </span>
      ),
    },

    {
      key: "is_active",
      label: t("users.table.status"),
      sortable: true,
      render: (value) => (
        <span
          className={`${styles.status} ${
            value
              ? styles.statusActive
              : styles.statusInactive
          }`}
        >
          <span
            className={styles.statusDot}
            aria-hidden="true"
          />

          {value
            ? t("users.status.active")
            : t("users.status.inactive")}
        </span>
      ),
    },

    {
      key: "actions",
      label: t("users.table.actions"),
      align: "right",
      width: "80px",
      render: (_, user) => (
        <div className={styles.actions}>
          <Can permission="users.edit">
            <Dropdown
              align="right"
              trigger={<MoreIcon />}
              items={[
                {
                  label: t("users.actions.edit"),
                  onClick: () => {
                    setSelectedUser(user);
                    setEditModalOpen(true);
                  },
                },
                {
                  label: t(
                    "users.actions.changePassword",
                  ),
                  onClick: () => {
                    setSelectedUser(user);
                    setPasswordModalOpen(true);
                  },
                },
                {
                  divider: true,
                },
                {
                  label: user.is_active
                    ? t(
                        "users.actions.deactivate",
                      )
                    : t(
                        "users.actions.activate",
                      ),
                  danger: user.is_active,
                  onClick: () =>
                    handleToggleActive(user),
                },
              ]}
            />
          </Can>
        </div>
      ),
    },
  ];

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div>
          <h2 className={styles.title}>
            {t("users.title")}
          </h2>

          <p className={styles.description}>
            {t("users.description")}
          </p>
        </div>

        <Can permission="users.create">
          <Button
            type="button"
            variant="primary"
            disabled={saving}
            leftIcon={<PlusIcon />}
            onClick={() =>
              setCreateModalOpen(true)
            }
          >
            {t("users.actions.add")}
          </Button>
        </Can>
      </header>

      {error && (
        <div className={styles.error}>
          <span>{error}</span>

          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={reload}
            disabled={loading || saving}
          >
            {t("users.actions.retry")}
          </Button>
        </div>
      )}

      <Card>
        <Card.Header>
          <div className={styles.cardHeader}>
            <Card.Title>
              {t("users.table.title")}
            </Card.Title>

            <div className={styles.search}>
              <SearchIcon />

              <input
                type="search"
                value={query}
                onChange={(event) =>
                  setQuery(event.target.value)
                }
                placeholder={t(
                  "users.search.placeholder",
                )}
                aria-label={t(
                  "users.search.ariaLabel",
                )}
                className={styles.searchInput}
              />
            </div>
          </div>
        </Card.Header>

        <Card.Body className={styles.tableBody}>
          <Table
            columns={columns}
            data={filteredUsers}
            loading={loading}
            loadingRows={5}
            emptyMessage={
              query
                ? t("users.empty.search")
                : t("users.empty.initial")
            }
          />
        </Card.Body>
      </Card>

      <CreateUserModal
        open={createModalOpen}
        onClose={() =>
          setCreateModalOpen(false)
        }
      />

      <EditUserModal
        open={editModalOpen}
        user={selectedUser}
        onClose={() => {
          setEditModalOpen(false);
          setSelectedUser(null);
        }}
      />

      <ChangeUserPasswordModal
        open={passwordModalOpen}
        user={selectedUser}
        onClose={() => {
          setPasswordModalOpen(false);
          setSelectedUser(null);
        }}
      />
    </div>
  );
}

function getInitials(displayName, username) {
  const value =
    displayName?.trim() ||
    username?.trim() ||
    "?";

  const parts = value
    .split(/\s+/)
    .filter(Boolean);

  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }

  return value.charAt(0).toUpperCase();
}

function SearchIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="11" cy="11" r="8" />
      <path d="m21 21-4.35-4.35" />
    </svg>
  );
}

function MoreIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <circle cx="5" cy="12" r="1.5" />
      <circle cx="12" cy="12" r="1.5" />
      <circle cx="19" cy="12" r="1.5" />
    </svg>
  );
}

function PlusIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <line x1="12" y1="5" x2="12" y2="19" />
      <line x1="5" y1="12" x2="19" y2="12" />
    </svg>
  );
}