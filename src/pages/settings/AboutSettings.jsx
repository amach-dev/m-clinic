import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { isTauri } from "@tauri-apps/api/core";
import { openUrl } from "@tauri-apps/plugin-opener";

import Card from "../../components/ui/Card";
import Skeleton from "../../components/ui/Skeleton";
import contactInfo from "../../features/settings/data/about.json";
import { getCurrentAppVersion } from "../../services/appVersionService";
import appLogo from "../../../src-tauri/icons/icon.png";
import styles from "./AboutSettings.module.css";

const CONTACT_FIELDS = [
  {
    key: "email",
  },
  {
    key: "whatsapp",
  },
  {
    key: "website",
  },
  {
    key: "facebook",
  },
  {
    key: "instagram",
  },
  {
    key: "youtube",
  },
];

export default function AboutSettings() {
  const { t } = useTranslation("settings");
  const [version, setVersion] = useState(null);
  const [versionLoading, setVersionLoading] = useState(true);
  const [versionError, setVersionError] = useState(false);
  const [copiedContact, setCopiedContact] = useState(null);
  const [copyError, setCopyError] = useState(null);
  const [linkError, setLinkError] = useState(null);
  const copyTimeoutRef = useRef(null);

  useEffect(() => {
    let active = true;

    getCurrentAppVersion()
      .then((currentVersion) => {
        if (active) {
          setVersion(currentVersion);
        }
      })
      .catch(() => {
        if (active) {
          setVersionError(true);
        }
      })
      .finally(() => {
        if (active) {
          setVersionLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(
    () => () => window.clearTimeout(copyTimeoutRef.current),
    [],
  );

  const handleCopyContact = async (key, value) => {
    setCopyError(null);
    setCopiedContact(null);

    try {
      await copyTextToClipboard(value);
      setCopiedContact(key);
      window.clearTimeout(copyTimeoutRef.current);
      copyTimeoutRef.current = window.setTimeout(() => {
        setCopiedContact((current) => (current === key ? null : current));
      }, 1800);
    } catch {
      setCopyError(key);
    }
  };

  const availableContactFields = CONTACT_FIELDS.filter(
    ({ key }) =>
      typeof contactInfo[key] === "string" &&
      contactInfo[key].trim().length > 0,
  );

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <h2 className={styles.title}>{t("about.title")}</h2>
        <p className={styles.description}>{t("about.description")}</p>
      </header>

      <Card>
        <Card.Header>
          <Card.Title>{t("about.application.title")}</Card.Title>
        </Card.Header>
        <Card.Body className={styles.cardBody}>
          <div className={styles.application}>
            <span className={styles.applicationIcon} aria-hidden="true">
              <img src={appLogo} alt="" className={styles.applicationLogo} />
            </span>
            <div className={styles.applicationInfo}>
              <h3 className={styles.applicationName}>M-Clinic</h3>
              <p className={styles.applicationDescription}>
                {t("about.application.description")}
              </p>
            </div>
          </div>

          <div className={styles.version}>
            <span className={styles.versionLabel}>
              {t("about.application.version")}
            </span>
            {versionLoading ? (
              <Skeleton variant="rect" width={72} height={14} />
            ) : (
              <span className={styles.versionValue} aria-live="polite">
                {versionError
                  ? t("about.application.versionError")
                  : version || t("about.application.versionUnavailable")}
              </span>
            )}
          </div>
        </Card.Body>
      </Card>

      <Card>
        <Card.Header>
          <Card.Title>{t("about.contact.title")}</Card.Title>
        </Card.Header>
        <Card.Body className={styles.cardBody}>
          {availableContactFields.length > 0 ? (
            <dl className={styles.contactList}>
              {availableContactFields.map(({ key }) => {
                const value = contactInfo[key].trim();
                const isCopied = copiedContact === key;

                return (
                  <div className={styles.contactItem} key={key}>
                    <dt className={styles.contactLabel}>
                      {t(`about.contact.fields.${key}`)}
                    </dt>
                    <dd className={styles.contactValue}>
                      <span className={styles.contactText}>
                        <ContactValue
                          type={key}
                          value={value}
                          onOpenStart={() => setLinkError(null)}
                          onOpenError={() => setLinkError(key)}
                        />
                      </span>
                      <button
                        type="button"
                        className={styles.copyButton}
                        aria-label={t(
                          isCopied
                            ? "about.contact.copied"
                            : "about.contact.copy",
                          {
                            field: t(`about.contact.fields.${key}`),
                          },
                        )}
                        title={t(
                          isCopied
                            ? "about.contact.copied"
                            : "about.contact.copy",
                          {
                            field: t(`about.contact.fields.${key}`),
                          },
                        )}
                        onClick={() => handleCopyContact(key, value)}
                      >
                        {isCopied ? <CheckIcon /> : <CopyIcon />}
                      </button>
                      {linkError === key && (
                        <span className={styles.feedbackError} role="alert">
                          {t("about.contact.linkError")}
                        </span>
                      )}
                      {copyError === key && (
                        <span className={styles.feedbackError} role="alert">
                          {t("about.contact.copyError")}
                        </span>
                      )}
                    </dd>
                  </div>
                );
              })}
            </dl>
          ) : (
            <p className={styles.emptyContact}>
              {t("about.contact.unconfigured")}
            </p>
          )}
          <span className={styles.visuallyHidden} role="status" aria-live="polite">
            {copyError
              ? t("about.contact.copyError")
              : copiedContact
                ? t("about.contact.copied", {
                    field: t(`about.contact.fields.${copiedContact}`),
                  })
                : ""}
          </span>
        </Card.Body>
      </Card>
    </div>
  );
}

function ContactValue({ type, value, onOpenStart, onOpenError }) {
  const href = getContactHref(type, value);

  if (href) {
    const opensInBrowser = href.startsWith("http");

    return (
      <a
        href={href}
        target={opensInBrowser && !isTauri() ? "_blank" : undefined}
        rel="noopener noreferrer"
        onClick={(event) => {
          if (!isTauri()) {
            return;
          }

          event.preventDefault();
          onOpenStart();
          openUrl(href).catch(onOpenError);
        }}
      >
        {value}
      </a>
    );
  }

  return value;
}

function getContactHref(type, value) {
  if (type === "email") {
    return `mailto:${value}`;
  }

  if (type === "whatsapp") {
    if (/^https?:\/\//i.test(value)) {
      return getHttpUrl(value);
    }

    const phoneNumber = value.replace(/\D/g, "");
    return phoneNumber ? `https://wa.me/${phoneNumber}` : null;
  }

  return getHttpUrl(value);
}

function getHttpUrl(value) {
  const candidate = /^[a-z][a-z\d+.-]*:/i.test(value)
    ? value
    : `https://${value}`;

  try {
    const url = new URL(candidate);
    return ["http:", "https:"].includes(url.protocol) && url.hostname
      ? url.href
      : null;
  } catch {
    return null;
  }
}

async function copyTextToClipboard(value) {
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(value);
      return;
    } catch {
      // Fall back for webviews without clipboard permission.
    }
  }

  const textarea = document.createElement("textarea");
  textarea.value = value;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "fixed";
  textarea.style.opacity = "0";
  document.body.appendChild(textarea);

  let copied;
  try {
    textarea.select();
    copied = document.execCommand("copy");
  } finally {
    textarea.remove();
  }

  if (!copied) {
    throw new Error("Clipboard copy was unsuccessful.");
  }
}

function CopyIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="8" y="8" width="13" height="13" rx="2" />
      <path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="m5 12 4 4L19 6" />
    </svg>
  );
}
