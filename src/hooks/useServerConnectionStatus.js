import { useCallback, useEffect, useRef, useState } from "react";

import {
  SERVER_CONNECTED_EVENT_NAME,
  SERVER_DISCONNECTED_EVENT_NAME,
} from "../constants/serverConnectionEvents";
import {
  REALTIME_CONNECTED_EVENT_NAME,
  REALTIME_DISCONNECTED_EVENT_NAME,
} from "../constants/realtimeEvents";
import { initializeServerConnection } from "../services/serverDiscoveryService";

export default function useServerConnectionStatus(initialStatus) {
  const [status, setStatus] = useState(initialStatus);
  const [retrying, setRetrying] = useState(false);
  const requestInFlight = useRef(false);

  const checkConnection = useCallback(async (isManualRetry = false) => {
    if (requestInFlight.current) {
      return;
    }

    requestInFlight.current = true;

    if (isManualRetry) {
      setRetrying(true);
    }

    try {
      await initializeServerConnection();
      setStatus("connected");
    } catch {
      setStatus("disconnected");
    } finally {
      requestInFlight.current = false;

      if (isManualRetry) {
        setRetrying(false);
      }
    }
  }, []);

  useEffect(() => {
    function handleConnected() {
      setStatus("connected");
    }

    function handleDisconnected() {
      setStatus("disconnected");
    }

    function handleRealtimeConnected() {
      setStatus("connected");
    }

    function handleRealtimeDisconnected() {
      setStatus("disconnected");
    }

    function handleOnline() {
      checkConnection();
    }

    function handleOffline() {
      setStatus("disconnected");
    }

    window.addEventListener(SERVER_CONNECTED_EVENT_NAME, handleConnected);
    window.addEventListener(SERVER_DISCONNECTED_EVENT_NAME, handleDisconnected);
    window.addEventListener(
      REALTIME_CONNECTED_EVENT_NAME,
      handleRealtimeConnected
    );
    window.addEventListener(
      REALTIME_DISCONNECTED_EVENT_NAME,
      handleRealtimeDisconnected
    );
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    if (!window.navigator.onLine) {
      handleOffline();
    }

    return () => {
      window.removeEventListener(SERVER_CONNECTED_EVENT_NAME, handleConnected);
      window.removeEventListener(SERVER_DISCONNECTED_EVENT_NAME, handleDisconnected);
      window.removeEventListener(
        REALTIME_CONNECTED_EVENT_NAME,
        handleRealtimeConnected
      );
      window.removeEventListener(
        REALTIME_DISCONNECTED_EVENT_NAME,
        handleRealtimeDisconnected
      );
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, [checkConnection]);

  return {
    isConnected: status === "connected",
    retrying,
    retry: () => checkConnection(true),
  };
}
