import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";

import {
  APPOINTMENT_STATUS_KEYS,
} from "../constants/appointment-status";

import Skeleton from "../components/ui/Skeleton";
import Card from "../components/ui/Card";
import Badge from "../components/ui/Badge";
import Button from "../components/ui/Button";
import Table from "../components/ui/Table";
import Alert from "../components/ui/Alert";
import useDashboard from "../hooks/useDashboard";
import ActivityFeed from "../features/dashboard/components/ActivityFeed";
import styles from "./Dashboard.module.css";

export default function Dashboard() {
  const {
    stats,
    todayAppointments,
    recentActivity,
    loading,
    error,
  } = useDashboard();

  const navigate = useNavigate();
  const { t: tDashboard } = useTranslation("dashboard");
  const { t: tAppointments } = useTranslation("appointments");
  

  const appointmentColumns = [
    {
      key: "timeFormatted",
      label: tDashboard(
        "appointmentsTable.columns.time"
      ),
      render: (_, row) => (
        <span className="font-mono text-xs">
          {row.timeFormatted}
        </span>
      ),
    },
    {
      key: "patientName",
      label: tDashboard(
        "appointmentsTable.columns.patient"
      ),
      render: (val) => (
        <span className="font-medium text-primary">
          {val}
        </span>
      ),
    },
    {
      key: "doctorName",
      label: tDashboard(
        "appointmentsTable.columns.doctor"
      ),
      render: (val) => val || "—",
    },
    {
      key: "status",
      label: tDashboard(
        "appointmentsTable.columns.status"
      ),
      align: "center",
      render: (val) => {
        const statusKey =
          APPOINTMENT_STATUS_KEYS[val];

        const translatedStatus = statusKey
          ? tAppointments(statusKey)
          : val;

        return (
          <Badge variant={val.toLowerCase()}>
            {translatedStatus}
          </Badge>
        );
      },
    },
  ];

  return (
    <div className="stagger">
      {/* Error Banner */}
      {error && (
        <div className="mb-6">
          <Alert
            variant="danger"
            title={tDashboard("error.title")}
          >
            {error}
          </Alert>
        </div>
      )}

      {/* Row 1: KPI Stats */}
      <div className={styles.statsGrid}>
        {loading ? (
          Array.from({ length: 4 }).map((_, i) => (
            <Skeleton
              key={i}
              variant="card"
              className={styles.statSkeleton}
            />
          ))
        ) : (
          <>
            <Card.Stat
              label={tDashboard("stats.totalPatients")}
              value={Number(
                stats?.totalPatients ?? 0
              ).toLocaleString()}
              icon={<PatientsIcon />}
            />

            <Card.Stat
              label={tDashboard("stats.upcomingAppointments")}
              value={Number(
                stats?.upcomingAppointments ?? 0
              ).toLocaleString()}
              icon={<CalendarIcon />}
            />

            <Card.Stat
              label={tDashboard("stats.newPatientsThisMonth")}
              value={Number(
                stats?.newPatientsThisMonth ?? 0
              ).toLocaleString()}
              icon={<NewPatientsIcon />}
            />

            <Card.Stat
              label={tDashboard("stats.completedVisitsThisMonth")}
              value={Number(
                stats?.completedVisitsThisMonth ?? 0
              ).toLocaleString()}
              icon={<CompletedVisitsIcon />}
            />
          </>
        )}
      </div>

      {/* Row 2: Main Content Grid */}
      <div className={styles.mainGrid}>
        {/* Left: Today's Appointments Table */}
        <Card className={styles.cardTable}>
          <Card.Header>
            <Card.Title>
              {tDashboard("appointments.title")}
            </Card.Title>

            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate("/appointments")}
            >
              {tDashboard("appointments.viewAll")}
            </Button>
          </Card.Header>

          <Card.Body style={{ padding: 0 }}>
            <Table
              columns={appointmentColumns}
              data={todayAppointments}
              loading={loading}
              loadingRows={4}
              emptyMessage={tDashboard(
                "appointments.empty"
              )}
              onRowClick={(row) => navigate(`/appointments/${row.id}`)}
            />
          </Card.Body>
        </Card>

        {/* Right Column */}
        <div className={styles.rightCol}>
          <Card className={styles.cardActivity}>
            <Card.Header>
              <Card.Title>
                {tDashboard("activity.title")}
              </Card.Title>
            </Card.Header>

            <Card.Body>
              {loading ? (
                <Skeleton
                  variant="text"
                  lines={4}
                />
              ) : (
                <ActivityFeed
                  activities={recentActivity}
                />
              )}
            </Card.Body>
          </Card>
        </div>
      </div>
    </div>
  );
}

// --- Dashboard Inline Icons ---

function PatientsIcon() {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  );
}

function CalendarIcon() {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect
        x="3"
        y="4"
        width="18"
        height="18"
        rx="2"
        ry="2"
      />
      <line x1="16" y1="2" x2="16" y2="6" />
      <line x1="8" y1="2" x2="8" y2="6" />
      <line x1="3" y1="10" x2="21" y2="10" />
    </svg>
  );
}

function NewPatientsIcon() {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <line x1="19" y1="8" x2="19" y2="14" />
      <line x1="16" y1="11" x2="22" y2="11" />
    </svg>
  );
}

function CompletedVisitsIcon() {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M8 3h8a2 2 0 0 1 2 2v16l-3-2-3 2-3-2-3 2V5a2 2 0 0 1 2-2z" />
      <path d="m9 11 2 2 4-4" />
    </svg>
  );
}