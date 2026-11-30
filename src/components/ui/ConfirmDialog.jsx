import Modal from "./Modal";
import Button from "./Button";
import styles from "./ConfirmDialog.module.css";

export default function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title = "Are you sure?",
  description,
  confirmText = "Confirm",
  cancelText = "Cancel",
  confirmVariant = "danger",
  loading = false,
}) {
  const footer = (
    <>
      <Button variant="secondary" onClick={onClose} disabled={loading}>
        {cancelText}
      </Button>

      <Button variant={confirmVariant} onClick={onConfirm} loading={loading}>
        {confirmText}
      </Button>
    </>
  );

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="sm"
      title={title}
      footer={footer}
      closeOnOverlay={!loading}
      closeOnEscape={!loading}
    >
      <div className={styles.content}>
        <p className={styles.description}>{description}</p>
      </div>
    </Modal>
  );
}
