import { useCallback, useEffect, useRef, useState } from "react";

import { subscribeToRealtimeToast } from "../services/realtimeToastService";

export default function useRealtimeToast(eventType) {
  const [toastId, setToastId] = useState(null);
  const nextToastId = useRef(0);

  useEffect(
    () =>
      subscribeToRealtimeToast(eventType, () => {
        nextToastId.current += 1;
        setToastId(nextToastId.current);
      }),
    [eventType],
  );

  const dismiss = useCallback(() => setToastId(null), []);

  return { toastId, dismiss };
}
