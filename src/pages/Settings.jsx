import { useTranslation } from "react-i18next";
import { Outlet } from "react-router-dom";

import SettingsNav from "./settings/SettingsNav";
import styles from "./Settings.module.css";

export default function SettingsPage() {
  const { t } = useTranslation("settings");

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <h1 className="page-header__title">
          {t("title")}
        </h1>

        <p className="page-header__subtitle">
          {t("description")}
        </p>
      </header>

      <div className={styles.content}>
        <SettingsNav />

        <main className={styles.main}>
          <Outlet />
        </main>
      </div>
    </div>
  );
}