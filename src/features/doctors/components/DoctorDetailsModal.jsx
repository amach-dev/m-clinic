import { useTranslation } from "react-i18next";

import Badge from "../../../components/ui/Badge";
import Button from "../../../components/ui/Button";
import Modal from "../../../components/ui/Modal";
import styles from "./DoctorDetailsModal.module.css";

export default function DoctorDetailsModal({ doctor, onClose }) {
  const { t } = useTranslation("doctors");

  if (!doctor) return null;

  const fields = [
    ["fields.fullName", doctor.fullName],
    ["fields.specialization", doctor.specialization],
    ["fields.licenseNumber", doctor.licenseNumber],
    ["fields.phone", doctor.phone],
  ];

  return (
    <Modal
      open={!!doctor}
      onClose={onClose}
      title={t("details.title")}
      size="md"
      footer={
        <Button variant="secondary" onClick={onClose}>
          {t("actions.close")}
        </Button>
      }
    >
      <div className={styles.details}>
        <div className={styles.leaveStatus}>
          <Badge size="sm" variant={doctor.isOnLeave ? "warning" : "success"}>
            {t(doctor.isOnLeave ? "timeOff.onLeave" : "timeOff.notOnLeave")}
          </Badge>
        </div>
        {fields
          .filter(([, value]) => value !== null && value !== undefined && value !== "")
          .map(([label, value]) => (
            <div className={styles.field} key={label}>
              <span>{t(label)}</span>
              <strong>{value}</strong>
            </div>
          ))}
      </div>
    </Modal>
  );
}
