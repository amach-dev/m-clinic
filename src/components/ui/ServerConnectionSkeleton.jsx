import Skeleton from "./Skeleton";

import styles from "./ServerConnectionSkeleton.module.css";

export default function ServerConnectionSkeleton({ fullScreen = false }) {
  const content = (
    <>
      <Skeleton variant="heading" width="34%" />
      <div className={styles.cards}>
        {Array.from({ length: 4 }, (_, index) => (
          <Skeleton key={index} variant="card" />
        ))}
      </div>
      <Skeleton
        className={styles.bottomSkeleton}
        variant="rect"
        height={260}
      />
    </>
  );

  if (!fullScreen) {
    return (
      <div className={styles.content} aria-hidden="true">
        {content}
      </div>
    );
  }

  return (
    <div
      className={styles.screen}
      role="status"
      aria-label="Loading M-Clinic"
    >
      <aside className={styles.sidebar} aria-hidden="true">
        <Skeleton variant="rect" width="68%" height={20} />
        <div className={styles.navigation}>
          {Array.from({ length: 6 }, (_, index) => (
            <Skeleton key={index} variant="rect" height={28} />
          ))}
        </div>
      </aside>
      <div className={styles.screenMain}>
        <header className={styles.header} aria-hidden="true">
          <Skeleton variant="rect" width={160} height={20} />
          <Skeleton variant="circle" width={36} height={36} />
        </header>
        <main className={styles.screenContent} aria-hidden="true">
          {content}
        </main>
      </div>
    </div>
  );
}
