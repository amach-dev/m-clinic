import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";

import { useAuth } from "../context/AuthContext";
import { PERMISSIONS } from "../constants/permissions";
import * as doctorService from "../services/doctorService";
import Alert from "../components/ui/Alert";
import Badge from "../components/ui/Badge";
import Button from "../components/ui/Button";
import ConfirmDialog from "../components/ui/ConfirmDialog";
import Form, { FormInput, FormRow, FormTextarea } from "../components/ui/Form";
import Input from "../components/ui/Input";
import Modal from "../components/ui/Modal";
import Pagination from "../components/ui/Pagination";
import SearchableSelect from "../components/ui/SearchableSelect";
import Table from "../components/ui/Table";
import { createDoctorTimeOffSchema } from "../schemas/doctorSchema";
import {
  formatDate,
  formatDateString,
  formatDateTimeForClinic,
  getClinicDateOnly,
} from "../utils/dateUtils";
import {
  REALTIME_EVENT_NAME,
  REALTIME_EVENTS,
} from "../constants/realtimeEvents";
import styles from "./DoctorTimeOffs.module.css";

const EMPTY_VALUES = {
  startAt: "",
  endAt: "",
  reason: "",
};

function getErrorMessage(error, fallback) {
  const detail = error.response?.data?.detail;
  if (typeof detail === "string") return detail;
  if (Array.isArray(detail)) {
    return detail.map((item) => item.msg).join(", ");
  }
  return error.message || fallback;
}

function getTimeOffStatus(timeOff, now) {
  const localToday = getClinicDateOnly(new Date(now));
  if (timeOff.startAt <= localToday && timeOff.endAt >= localToday) {
    return "current";
  }
  return timeOff.startAt > localToday ? "upcoming" : "past";
}

export default function DoctorTimeOffsPage() {
  const { t } = useTranslation("doctors");
  const navigate = useNavigate();
  const { can } = useAuth();
  const canViewDoctors = can(PERMISSIONS.DOCTORS.DOCTORS_VIEW);
  const canCreate = can(PERMISSIONS.DOCTOR_TIME_OFF.DOCTOR_TIME_OFF_CREATE);
  const canEdit = can(PERMISSIONS.DOCTOR_TIME_OFF.DOCTOR_TIME_OFF_EDIT);
  const canDelete = can(PERMISSIONS.DOCTOR_TIME_OFF.DOCTOR_TIME_OFF_DELETE);
  const [timeOffs, setTimeOffs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const searchInputRef = useRef(null);
  const [page, setPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [editorOpen, setEditorOpen] = useState(false);
  const [selectedTimeOff, setSelectedTimeOff] = useState(null);
  const [detailsTimeOff, setDetailsTimeOff] = useState(null);
  const [editorDoctorId, setEditorDoctorId] = useState("");
  const [editorDoctorSearch, setEditorDoctorSearch] = useState("");
  const [editorDoctor, setEditorDoctor] = useState(null);
  const [editorDoctorOptions, setEditorDoctorOptions] = useState([]);
  const [editorDoctorLoading, setEditorDoctorLoading] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const timeOffRequestId = useRef(0);
  const schema = useMemo(() => createDoctorTimeOffSchema(t), [t]);
  const methods = useForm({
    resolver: zodResolver(schema),
    defaultValues: EMPTY_VALUES,
  });

  const fetchTimeOffs = useCallback(
    async (searchValue = debouncedSearch, pageValue = page) => {
      const requestId = ++timeOffRequestId.current;
      setLoading(true);
      setError(null);
      try {
        const result = await doctorService.fetchAllDoctorTimeOffs({
          search: searchValue,
          page: pageValue,
          limit: 20,
        });
        const lastPage = Math.max(1, result.totalPages);
        if (
          requestId === timeOffRequestId.current &&
          pageValue > lastPage
        ) {
          setPage(lastPage);
          return;
        }
        if (requestId === timeOffRequestId.current) {
          setTimeOffs(result.timeOffs);
          setTotalCount(result.totalCount);
          setTotalPages(result.totalPages);
        }
      } catch (loadError) {
        if (requestId === timeOffRequestId.current) {
          setError(getErrorMessage(loadError, t("errors.loadTimeOffs")));
        }
      } finally {
        if (requestId === timeOffRequestId.current) setLoading(false);
      }
    },
    [debouncedSearch, page, t],
  );

  useEffect(() => {
    fetchTimeOffs();
  }, [fetchTimeOffs]);

  useEffect(() => {
    const relevantEvents = new Set([
      REALTIME_EVENTS.DOCTORS_UPDATED,
      REALTIME_EVENTS.DOCTOR_TIME_OFFS_UPDATED,
    ]);
    const handleRealtimeEvent = (event) => {
      if (relevantEvents.has(event.detail?.type)) fetchTimeOffs();
    };
    window.addEventListener(REALTIME_EVENT_NAME, handleRealtimeEvent);
    return () => window.removeEventListener(REALTIME_EVENT_NAME, handleRealtimeEvent);
  }, [fetchTimeOffs]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setPage(1);
      setDebouncedSearch(search.trim());
    }, 300);

    return () => window.clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    if (!editorOpen || selectedTimeOff) return undefined;

    let active = true;
    const timer = window.setTimeout(async () => {
      setEditorDoctorLoading(true);
      try {
        const options = await doctorService.fetchDoctorOptions({
          search: editorDoctorSearch.trim(),
          limit: 100,
        });
        if (active) setEditorDoctorOptions(options);
      } catch (loadError) {
        if (active) setError(getErrorMessage(loadError, t("errors.load")));
      } finally {
        if (active) setEditorDoctorLoading(false);
      }
    }, 250);

    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [editorOpen, selectedTimeOff, editorDoctorSearch, t]);

  function openCreate() {
    setSelectedTimeOff(null);
    setEditorDoctorId("");
    setEditorDoctor(null);
    setEditorDoctorSearch("");
    setEditorDoctorOptions([]);
    methods.reset(EMPTY_VALUES);
    setError(null);
    setEditorOpen(true);
  }

  function openEdit(timeOff) {
    setSelectedTimeOff(timeOff);
    setEditorDoctorId(String(timeOff.doctorId));
    setEditorDoctor(
      timeOff.doctor
        ? {
            value: String(timeOff.doctor.id),
            label: timeOff.doctor.fullName,
            specialization: timeOff.doctor.specialization,
          }
        : null,
    );
    methods.reset({
      startAt: timeOff.startAt,
      endAt: timeOff.endAt,
      reason: timeOff.reason ?? "",
    });
    setError(null);
    setEditorOpen(true);
  }

  async function handleSubmit(values) {
    const doctorId = selectedTimeOff ? selectedTimeOff.doctorId : editorDoctorId;
    if (!doctorId) {
      setError(t("timeOff.selectDoctorRequired"));
      return;
    }

    setSaving(true);
    setError(null);
    try {
      const payload = {
        startAt: values.startAt,
        endAt: values.endAt,
        reason: values.reason,
      };
      if (selectedTimeOff) {
        await doctorService.updateDoctorTimeOff(
          doctorId,
          selectedTimeOff.id,
          payload,
        );
      } else {
        await doctorService.createDoctorTimeOff(doctorId, payload);
      }
      setEditorOpen(false);
      setSelectedTimeOff(null);
      await fetchTimeOffs();
    } catch (saveError) {
      setError(getErrorMessage(saveError, t("errors.saveTimeOff")));
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    setError(null);
    try {
      await doctorService.removeDoctorTimeOff(
        deleteTarget.doctorId,
        deleteTarget.id,
      );
      setDeleteTarget(null);
      await fetchTimeOffs();
    } catch (deleteError) {
      setError(getErrorMessage(deleteError, t("errors.saveTimeOff")));
    } finally {
      setDeleting(false);
    }
  }

  const columns = [
    {
      key: "doctorName",
      label: t("timeOff.doctor"),
      sortable: true,
      render: (_, timeOff) =>
        timeOff.doctor?.fullName || `#${timeOff.doctorId}`,
    },
    {
      key: "startAt",
      label: t("timeOff.period"),
      sortable: true,
      render: (_, timeOff) =>
        `${formatDate(timeOff.startAt)} - ${formatDate(timeOff.endAt)}`,
    },
    {
      key: "reason",
      label: t("timeOff.reason"),
      render: (value) => value || "",
    },
    {
      key: "status",
      label: t("timeOff.status"),
      render: (_, timeOff) => {
        const status = getTimeOffStatus(timeOff, Date.now());
        const variant =
          status === "current"
            ? "warning"
            : status === "upcoming"
              ? "info"
              : "default";
        return <Badge variant={variant}>{t(`timeOff.${status}`)}</Badge>;
      },
    },
    ...(canEdit || canDelete
      ? [
          {
            key: "actions",
            label: t("table.columns.actions"),
            width: "140px",
            render: (_, timeOff) => (
              <div className={styles.rowActions}>
                {canEdit && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={(event) => {
                      event.stopPropagation();
                      openEdit(timeOff);
                    }}
                  >
                    {t("actions.edit")}
                  </Button>
                )}
                {canDelete && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={(event) => {
                      event.stopPropagation();
                      setDeleteTarget(timeOff);
                    }}
                  >
                    {t("actions.delete")}
                  </Button>
                )}
              </div>
            ),
          },
        ]
      : []),
  ];
  const detailFields = detailsTimeOff
    ? [
        [t("timeOff.doctor"), detailsTimeOff.doctor?.fullName],
        [t("timeOff.startAt"), formatDateString(detailsTimeOff.startAt)],
        [t("timeOff.endAt"), formatDateString(detailsTimeOff.endAt)],
        [t("timeOff.reason"), detailsTimeOff.reason],
        [t("timeOff.createdAt"), formatDateTimeForClinic(detailsTimeOff.createdAt)],
      ]
    : [];
  const detailsStatus = detailsTimeOff
    ? getTimeOffStatus(detailsTimeOff, Date.now())
    : null;

  return (
    <div className="stagger">
      <div className="page-header">
        <div>
          <h1 className="page-header__title">{t("timeOff.pageTitle")}</h1>
          <p className="page-header__subtitle">
            {t("timeOff.subtitle")}{" "}
          </p>
        </div>
        <Button
          variant="primary"
          leftIcon={<PlusIcon />}
          onClick={openCreate}
          disabled={loading || !canCreate}
        >
          {t("timeOff.add")}
        </Button>
      </div>

      {error && (
        <div className="mb-4">
          <Alert variant="danger" title={t("errors.title")}>
            {error}
          </Alert>
        </div>
      )}
      <div className={styles.searchWrapper}>
        <div className={styles.toolbar}>
          <Input
            ref={searchInputRef}
            label={t("timeOff.search")}
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder={t("timeOff.searchPlaceholder")}
            fullWidth
            rightAction={
              <button
                type="button"
                onClick={() => searchInputRef.current?.focus()}
                aria-label={t("timeOff.search")}
              >
                <SearchIcon />
              </button>
            }
          />
        </div>
      </div>
      <Table
        columns={columns}
        data={timeOffs}
        loading={loading}
        loadingRows={6}
        emptyMessage={
          debouncedSearch
            ? t("timeOff.noSearchResults")
            : t("timeOff.empty")
        }
        onRowClick={setDetailsTimeOff}
      />

      {!loading && totalPages > 1 && (
        <div className={styles.pagination}>
          <Pagination
            page={page}
            totalPages={totalPages}
            onChange={setPage}
            ariaLabel={t("timeOff.pagination.label")}
            previousLabel={t("timeOff.pagination.previous")}
            nextLabel={t("timeOff.pagination.next")}
            getPageLabel={(currentPage) =>
              t("timeOff.pagination.page", { page: currentPage })
            }
          />
        </div>
      )}

      <Modal
        open={editorOpen}
        onClose={() => {
          if (saving) return;
          setEditorOpen(false);
        }}
        title={t(
          selectedTimeOff ? "timeOff.editTitle" : "timeOff.createTitle",
        )}
        size="md"
        closeOnOverlay={!saving}
        closeOnEscape={!saving}
        footer={
          <>
            <Button
              variant="secondary"
              onClick={() => setEditorOpen(false)}
              disabled={saving}
            >
              {t("actions.cancel")}
            </Button>
            <Button
              variant="primary"
              onClick={methods.handleSubmit(handleSubmit)}
              loading={saving}
              disabled={
                selectedTimeOff
                  ? !canEdit
                  : !canCreate || !editorDoctorId || editorDoctorLoading
              }
            >
              {t(selectedTimeOff ? "actions.save" : "timeOff.add")}
            </Button>
          </>
        }
      >
        {error && (
          <div className="mb-4">
            <Alert variant="danger" title={t("errors.title")}>
              {error}
            </Alert>
          </div>
        )}
        <FormProvider {...methods}>
          <Form onSubmit={handleSubmit}>
            {!selectedTimeOff && (
              <FormRow>
                <SearchableSelect
                  label={t("timeOff.doctor")}
                  placeholder={t("timeOff.searchDoctor")}
                  options={[
                    ...(editorDoctor ? [editorDoctor] : []),
                    ...editorDoctorOptions.filter(
                      (doctor) => doctor.value !== editorDoctor?.value,
                    ),
                  ]}
                  searchValue={editorDoctorSearch}
                  selectedValue={editorDoctorId}
                  onSearchChange={(value) => {
                    setEditorDoctorSearch(value);
                    setEditorDoctorId("");
                    setEditorDoctor(null);
                  }}
                  onSelect={(option) => {
                    setEditorDoctorId(option.value);
                    setEditorDoctor(option);
                    setEditorDoctorSearch(option.label);
                  }}
                  disabled={saving}
                  showOptionsOnFocus
                  maxResults={10}
                  getOptionDescription={(option) => option.specialization}
                  portal
                />
              </FormRow>
            )}
            <FormInput
              name="startAt"
              type="date"
              label={t("timeOff.startAt")}
              disabled={saving}
              required
            />
            <FormInput
              name="endAt"
              type="date"
              label={t("timeOff.endAt")}
              disabled={saving}
              required
            />
            <p className={styles.dateHelp}>
              {t("timeOff.endDateInclusive")}
            </p>
            <FormRow>
              <FormTextarea
                name="reason"
                label={t("timeOff.reason")}
                rows={3}
                maxLength={255}
                disabled={saving}
              />
            </FormRow>
          </Form>
        </FormProvider>
      </Modal>

      <Modal
        open={!!detailsTimeOff}
        onClose={() => setDetailsTimeOff(null)}
        title={t("timeOff.detailsTitle")}
        size="md"
        footer={
          <>
            {canViewDoctors && detailsTimeOff?.doctorId && (
              <Button
                variant="secondary"
                onClick={() => {
                  const doctorId = detailsTimeOff.doctorId;
                  setDetailsTimeOff(null);
                  navigate(`/doctors/${doctorId}`);
                }}
              >
                {t("timeOff.viewDoctorProfile")}
              </Button>
            )}
            <Button
              variant="secondary"
              onClick={() => setDetailsTimeOff(null)}
            >
              {t("actions.close")}
            </Button>
          </>
        }
      >
        {detailsTimeOff && (
          <div className={styles.details}>
            {detailFields.map(([label, value]) => (
              <div className={styles.detailField} key={label}>
                <span>{label}</span>
                <strong>{value || ""}</strong>
              </div>
            ))}
            <div className={styles.detailStatus}>
              <span>{t("timeOff.status")}</span>
              <Badge
                variant={
                  detailsStatus === "current"
                    ? "warning"
                    : detailsStatus === "upcoming"
                      ? "info"
                      : "default"
                }
              >
                {t(`timeOff.${detailsStatus}`)}
              </Badge>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title={t("timeOff.deleteTitle")}
        description={t("timeOff.deleteDescription")}
        confirmText={t("actions.delete")}
        cancelText={t("actions.cancel")}
        loading={deleting}
      />
    </div>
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
      <line x1="21" y1="21" x2="16.65" y2="16.65" />
    </svg>
  );
}
