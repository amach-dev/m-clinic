import { useState, useEffect } from "react";
import { Outlet } from "react-router-dom";

import Sidebar from "./Sidebar";
import Header from "./Header";
import CommandPalette from "./CommandPalette";
import AppointmentCreatedToast from "./AppointmentCreatedToast";
import VisitCreatedToast from "./VisitCreatedToast";
import BillingPaidToast from "./BillingPaidToast";
import ServerConnectionSkeleton from "../ui/ServerConnectionSkeleton";
import ToastViewport from "../ui/ToastViewport";

import { SettingsProvider, useSettingsContext } from "../../context/SettingsContext";

import styles from "./AppLayout.module.css";

function AppLayoutContent({ serverConnected }) {
  const [collapsed, setCollapsed] = useState(false);
  const [cmdOpen, setCmdOpen] = useState(false);

  const { settings } = useSettingsContext();
  const { clinicName, clinicLogo } = settings;

  const isMac =
    typeof navigator !== "undefined" &&
    /Mac|iPod|iPhone|iPad/.test(navigator.platform);

  useEffect(() => {
    function handleKeyDown(e) {
      const isShortcut = isMac
        ? e.metaKey && !e.ctrlKey
        : e.ctrlKey && !e.metaKey;

      if (isShortcut && e.key.toLowerCase() === "s") {
        e.preventDefault();
        setCmdOpen((open) => !open);
      }
    }

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isMac]);

  return (
    <div className={styles.shell}>
      <Sidebar
        collapsed={collapsed}
        onToggle={() => setCollapsed((current) => !current)}
        clinicName={clinicName}
        clinicLogo={clinicLogo}
      />

      <div className={styles.main}>
        <Header
          onOpenCommandPalette={() => setCmdOpen(true)}
        />

        <main className={styles.content} aria-busy={!serverConnected}>
          {serverConnected ? <Outlet /> : <ServerConnectionSkeleton />}
        </main>
      </div>

      <CommandPalette
        open={cmdOpen}
        onClose={() => setCmdOpen(false)}
      />
      <ToastViewport>
        <AppointmentCreatedToast />
        <VisitCreatedToast />
        <BillingPaidToast />
      </ToastViewport>
    </div>
  );
}

export default function AppLayout({ serverConnected }) {
  return (
    <SettingsProvider>
      <AppLayoutContent serverConnected={serverConnected} />
    </SettingsProvider>
  );
}