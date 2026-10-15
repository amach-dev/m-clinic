import styles from "./Kbd.module.css";

function Kbd({ children, className = "", ...props }) {
  return (
    <kbd className={`${styles.kbd} ${className}`} {...props}>
      {children}
    </kbd>
  );
}

export default Kbd;