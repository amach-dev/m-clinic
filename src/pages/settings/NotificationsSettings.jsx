import Card from "../../components/ui/Card";
import Toggle from "../../components/ui/Toggle";

import styles from "./NotificationsSettings.module.css";

export default function NotificationsSettings() {
  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <h2 className={styles.title}>Notifications</h2>

        <p className={styles.description}>
          Choose which notifications you would like to receive.
        </p>
      </header>

      <Card>
        <Card.Header>
          <Card.Title>
            Appointment notifications
          </Card.Title>
        </Card.Header>

        <Card.Body className={styles.cardBody}>
          <NotificationItem
            label="New appointments"
            description="Get notified when a new appointment is created."
          />

          <NotificationItem
            label="Appointment confirmations"
            description="Get notified when an appointment is confirmed."
          />

          <NotificationItem
            label="Appointment reminders"
            description="Receive reminders before upcoming appointments."
          />

          <NotificationItem
            label="Appointment cancellations"
            description="Get notified when an appointment is cancelled."
          />
        </Card.Body>
      </Card>

      <Card>
        <Card.Header>
          <Card.Title>
            Patient notifications
          </Card.Title>
        </Card.Header>

        <Card.Body className={styles.cardBody}>
          <NotificationItem
            label="New patients"
            description="Get notified when a new patient is registered."
          />

          <NotificationItem
            label="Patient updates"
            description="Get notified when patient information is updated."
          />
        </Card.Body>
      </Card>

      <Card>
        <Card.Header>
          <Card.Title>
            System notifications
          </Card.Title>
        </Card.Header>

        <Card.Body className={styles.cardBody}>
          <NotificationItem
            label="Backup reminders"
            description="Receive reminders about important database backups."
          />

          <NotificationItem
            label="System updates"
            description="Get notified about important system changes and updates."
          />
        </Card.Body>
      </Card>
    </div>
  );
}

function NotificationItem({
  label,
  description,
}) {
  return (
    <div className={styles.item}>
      <div className={styles.itemContent}>
        <div className={styles.itemLabel}>
          {label}
        </div>

        <div className={styles.itemDescription}>
          {description}
        </div>
      </div>

      <Toggle
        label=""
        checked={false}
        onChange={() => {}}
      />
    </div>
  );
}