import { useTranslation } from "react-i18next";

import Toast from "../ui/Toast";
import useRealtimeToast from "../../hooks/useRealtimeToast";
import { REALTIME_EVENTS } from "../../constants/realtimeEvents";

export default function BillingPaidToast() {
  const { t } = useTranslation("appointments");
  const { toastId, dismiss } = useRealtimeToast(
    REALTIME_EVENTS.BILLINGS_PAY,
  );

  return (
    <Toast
      open={toastId !== null}
      id={toastId}
      title={t("realtime.billingPaid")}
      duration={10000}
      onDismiss={dismiss}
    />
  );
}
