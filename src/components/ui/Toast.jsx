import Alert from "./Alert";
import styles from "./Toast.module.css";

export default function Toast({
  open,
  id,
  title,
  message,
  variant = "info",
  duration = 10000,
  onDismiss,
}) {
  if (!open) {
    return null;
  }

  return (
    <div className={styles.toast}>
      <Alert
        key={id}
        variant={variant}
        title={title}
        duration={duration}
        onDismiss={onDismiss}
      >
        {message}
      </Alert>
    </div>
  );
}
