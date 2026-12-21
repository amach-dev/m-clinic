import { useEffect, useState } from "react";
import { Controller, FormProvider, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";

import * as userService from "../../../services/userService";
import Alert from "../../../components/ui/Alert";
import Button from "../../../components/ui/Button";
import Form, { FormRow } from "../../../components/ui/Form";
import Modal from "../../../components/ui/Modal";
import SearchableSelect from "../../../components/ui/SearchableSelect";

function getErrorMessage(error, fallback) {
  const detail = error.response?.data?.detail;
  if (typeof detail === "string") return detail;
  if (Array.isArray(detail)) {
    return detail.map((item) => item.msg).join(", ");
  }
  return error.message || fallback;
}

function toUserOption(user) {
  const username = String(user.username ?? "").trim();
  const displayName = String(user.displayName ?? "").trim();
  const label =
    !username
      ? displayName
      : displayName && displayName.toLowerCase() !== username.toLowerCase()
        ? `${displayName} (${username})`
        : username;

  return {
    value: String(user.id),
    label,
  };
}

export default function DoctorUserLinkModal({
  open,
  doctor,
  onClose,
  onSubmit,
  isSubmitting,
}) {
  const { t } = useTranslation("doctors");
  const [users, setUsers] = useState([]);
  const [searchResults, setSearchResults] = useState([]);
  const [selectedAccount, setSelectedAccount] = useState(null);
  const [accountSearch, setAccountSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [searchError, setSearchError] = useState(null);
  const methods = useForm({ defaultValues: { userId: "" } });
  const { reset } = methods;

  useEffect(() => {
    if (!open || !doctor) return undefined;

    let active = true;
    setLoading(true);
    setError(null);
    setSearchError(null);
    setAccountSearch("");
    setUsers([]);
    setSearchResults([]);
    setSelectedAccount(
      doctor.userId == null
        ? null
        : {
            value: String(doctor.userId),
            label: t("userLink.linkedAccountFallback", {
              id: doctor.userId,
            }),
          },
    );
    reset({
      userId: doctor.userId == null ? "" : String(doctor.userId),
    });

    async function loadAccounts() {
      try {
        const [options, linkedUser] = await Promise.all([
          userService.fetchUserOptions({ limit: 100 }),
          doctor.userId == null
            ? Promise.resolve(null)
            : userService.getUserById(doctor.userId).catch((lookupError) => {
                if (active) {
                  setSearchError(
                    getErrorMessage(lookupError, t("errors.loadUsers")),
                  );
                }
                return null;
              }),
        ]);

        if (active) {
          setUsers(options.map(toUserOption));
          if (linkedUser) setSelectedAccount(toUserOption(linkedUser));
        }
      } catch (fetchError) {
        if (active) {
          setError(getErrorMessage(fetchError, t("errors.loadUsers")));
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadAccounts();

    return () => {
      active = false;
    };
  }, [open, doctor, reset, t]);

  useEffect(() => {
    const search = accountSearch.trim();
    if (!open || !search) return undefined;

    let active = true;
    setSearchResults([]);
    const timer = window.setTimeout(async () => {
      setSearchError(null);
      try {
        const results = await userService.fetchUserOptions({
          search,
          limit: 100,
        });
        if (active) setSearchResults(results.map(toUserOption));
      } catch (searchFailure) {
        if (active) {
          setSearchError(
            getErrorMessage(searchFailure, t("errors.loadUsers")),
          );
        }
      }
    }, 250);

    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [open, accountSearch, t]);

  async function handleSubmit(values) {
    setError(null);

    try {
      await onSubmit(values.userId || null);
      onClose();
    } catch (submitError) {
      setError(getErrorMessage(submitError, t("errors.save")));
    }
  }

  function handleClose() {
    if (isSubmitting) return;
    onClose();
  }

  const accountOptions = accountSearch.trim() ? searchResults : users;
  const userOptions = [
    ...(selectedAccount ? [selectedAccount] : []),
    ...accountOptions.filter(
      (option) => option.value !== selectedAccount?.value,
    ),
  ];

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title={t("userLink.title", { name: doctor?.fullName ?? "" })}
      size="md"
      closeOnOverlay={!isSubmitting}
      closeOnEscape={!isSubmitting}
      footer={
        <>
          <Button
            variant="secondary"
            onClick={handleClose}
            disabled={isSubmitting}
          >
            {t("actions.cancel")}
          </Button>
          <Button
            variant="primary"
            onClick={methods.handleSubmit(handleSubmit)}
            loading={isSubmitting}
            disabled={loading || !!error}
          >
            {t("actions.save")}
          </Button>
        </>
      }
    >
      {(error || searchError) && (
        <div className="mb-4">
          <Alert variant="danger" title={t("errors.title")}>
            {error || searchError}
          </Alert>
        </div>
      )}
      <FormProvider {...methods}>
        <Form onSubmit={handleSubmit}>
          <FormRow>
            <Controller
              name="userId"
              control={methods.control}
              render={({ field, fieldState: { error: fieldError } }) => (
                <SearchableSelect
                  label={t("userLink.account")}
                  placeholder={t("userLink.search")}
                  options={userOptions}
                  searchValue={accountSearch}
                  selectedValue={field.value}
                  onSearchChange={(value) => {
                    setAccountSearch(value);
                    setSearchResults([]);
                    setSearchError(null);
                  }}
                  onSelect={(option) => {
                    field.onChange(option.value);
                    setSelectedAccount(option);
                    setAccountSearch("");
                  }}
                  onClear={() => {
                    field.onChange("");
                    setSelectedAccount(null);
                    setAccountSearch("");
                  }}
                  clearLabel={t("userLink.clearAccount")}
                  showOptionsOnFocus
                  emptyMessage={t("userLink.noSearchResults")}
                  maxLength={100}
                  disabled={loading || isSubmitting || !!error}
                  error={fieldError?.message}
                  portal
                />
              )}
            />
          </FormRow>
        </Form>
      </FormProvider>
    </Modal>
  );
}
