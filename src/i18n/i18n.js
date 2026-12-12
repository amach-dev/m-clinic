import i18n from "i18next";
import { initReactI18next } from "react-i18next";

import enCommon from "./locales/en/common.json";
import enLayout from "./locales/en/layout.json";
import enDashboard from "./locales/en/dashboard.json";
import enAppointments from "./locales/en/appointments.json";
import enPatients from "./locales/en/patients.json";
import enDoctors from "./locales/en/doctors.json";
import enBilling from "./locales/en/billing.json";
import enReports from "./locales/en/reports.json";
import enAuth from "./locales/en/auth.json";
import enSetup from"./locales/en/setup.json";
import enSettings from "./locales/en/settings.json";
import enProfile from "./locales/en/profile.json";
import enNotifications from "./locales/en/notifications.json";

import frCommon from "./locales/fr/common.json";
import frLayout from "./locales/fr/layout.json";
import frDashboard from "./locales/fr/dashboard.json";
import frAppointments from "./locales/fr/appointments.json";
import frPatients from "./locales/fr/patients.json";
import frDoctors from "./locales/fr/doctors.json";
import frBilling from "./locales/fr/billing.json";
import frReports from "./locales/fr/reports.json";
import frAuth from "./locales/fr/auth.json";
import frSetup from "./locales/fr/setup.json";
import frSettings from "./locales/fr/settings.json";
import frProfile from "./locales/fr/profile.json";
import frNotifications from "./locales/fr/notifications.json";

import {
  DEFAULT_LANGUAGE,
  LANGUAGES,
} from "./languages";

const namespaces = [
  "common",
  "layout",
  "dashboard",
  "patients",
  "doctors",
  "appointments",
  "billing",
  "reports",
  "settings",
  "auth",
  "setup",
  "profile",
  "notifications",
];



i18n.use(initReactI18next).init({
  lng: DEFAULT_LANGUAGE,

  fallbackLng: LANGUAGES.ENGLISH,

  defaultNS: "common",

  ns: namespaces,

  fallbackNS: "common",

  resources: {
    [LANGUAGES.ENGLISH]: {
      common: enCommon,
      layout: enLayout,
      dashboard: enDashboard,
      appointments: enAppointments,
      patients: enPatients,
      doctors: enDoctors,
      billing: enBilling,
      reports: enReports,
      auth: enAuth,
      setup: enSetup,
      settings: enSettings,
      profile: enProfile,
      notifications: enNotifications,
    },

    [LANGUAGES.FRENCH]: {
      common: frCommon,
      layout: frLayout,
      dashboard: frDashboard,
      appointments: frAppointments,
      patients: frPatients,
      doctors: frDoctors,
      billing: frBilling,
      reports: frReports,
      auth: frAuth,
      setup: frSetup,
      settings: frSettings,
      profile: frProfile,
      notifications: frNotifications,
    },
  },

  interpolation: {
    escapeValue: false,
  },

  react: {
    useSuspense: false,
  },
});

export default i18n;