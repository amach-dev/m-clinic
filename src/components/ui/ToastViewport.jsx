import styles from "./ToastViewport.module.css";

export default function ToastViewport({ children }) {
  return <div className={styles.viewport}>{children}</div>;
}
