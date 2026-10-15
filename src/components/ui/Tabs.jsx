import { useState, useId } from "react";
import styles from "./Tabs.module.css";

/**
 * @typedef {Object} Tab
 * @property {string} id
 * @property {string} label
 * @property {React.ReactNode} [count]
 * @property {React.ReactNode} content
 * @property {boolean} [disabled]
 */

/**
 * @param {Object} props
 * @param {Tab[]} props.tabs
 * @param {string} [props.defaultTab]
 * @param {string} [props.activeTab] - controlled mode
 * @param {Function} [props.onChange] - controlled mode callback
 */
function Tabs({
  tabs,
  defaultTab,
  activeTab: controlledActive,
  onChange,
  className = "",
}) {
  const generatedId = useId();
  const [internalActive, setInternalActive] = useState(
    defaultTab || tabs[0]?.id
  );

  const activeId = controlledActive ?? internalActive;

  function handleTabClick(tabId) {
    if (!controlledActive) {
      setInternalActive(tabId);
    }
    onChange?.(tabId);
  }

  function handleKeyDown(e, tabId) {
    const enabledTabs = tabs.filter((t) => !t.disabled);
    const currentIndex = enabledTabs.findIndex((t) => t.id === tabId);

    let nextTab = null;
    if (e.key === "ArrowRight") {
      nextTab = enabledTabs[(currentIndex + 1) % enabledTabs.length];
    } else if (e.key === "ArrowLeft") {
      nextTab = enabledTabs[(currentIndex - 1 + enabledTabs.length) % enabledTabs.length];
    } else if (e.key === "Home") {
      nextTab = enabledTabs[0];
    } else if (e.key === "End") {
      nextTab = enabledTabs[enabledTabs.length - 1];
    }

    if (nextTab) {
      e.preventDefault();
      handleTabClick(nextTab.id);
      document.getElementById(`tab-${generatedId}-${nextTab.id}`)?.focus();
    }
  }

  return (
    <div className={className}>
      <div className={styles.list} role="tablist" aria-orientation="horizontal">
        {tabs.map((tab) => {
          const isActive = activeId === tab.id;
          return (
            <button
              key={tab.id}
              role="tab"
              id={`tab-${generatedId}-${tab.id}`}
              aria-selected={isActive}
              aria-controls={`panel-${generatedId}-${tab.id}`}
              tabIndex={isActive ? 0 : -1}
              disabled={tab.disabled}
              className={`${styles.tab} ${isActive ? styles.tabActive : ""} ${tab.disabled ? styles.tabDisabled : ""}`}
              onClick={() => handleTabClick(tab.id)}
              onKeyDown={(e) => handleKeyDown(e, tab.id)}
            >
              {tab.label}
              {tab.count !== undefined && (
                <span className={`${styles.count} ${isActive ? styles.countActive : ""}`}>
                  {tab.count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {tabs.map((tab) => (
        <div
          key={tab.id}
          role="tabpanel"
          id={`panel-${generatedId}-${tab.id}`}
          aria-labelledby={`tab-${generatedId}-${tab.id}`}
          hidden={activeId !== tab.id}
          className={styles.panel}
        >
          {tab.content}
        </div>
      ))}
    </div>
  );
}

export default Tabs;