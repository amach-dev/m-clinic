import { useState, useRef } from "react";
import styles from "./Tooltip.module.css";

const POSITIONS = {
  top: {
    bottom: "calc(100% + 8px)",
    left: "50%",
    transform: "translateX(-50%)",
  },
  bottom: {
    top: "calc(100% + 8px)",
    left: "50%",
    transform: "translateX(-50%)",
  },
  left: {
    right: "calc(100% + 8px)",
    top: "50%",
    transform: "translateY(-50%)",
  },
  right: {
    left: "calc(100% + 8px)",
    top: "50%",
    transform: "translateY(-50%)",
  },
};

/**
 * @param {Object} props
 * @param {string} props.content
 * @param {"top"|"bottom"|"left"|"right"} [props.position="top"]
 * @param {number} [props.delay=200]
 */
function Tooltip({
  content,
  position = "top",
  delay = 200,
  children,
  className = "",
  ...props
}) {
  const [visible, setVisible] = useState(false);
  const timeout = useRef(null);

  const show = () => {
    timeout.current = setTimeout(() => setVisible(true), delay);
  };

  const hide = () => {
    clearTimeout(timeout.current);
    setVisible(false);
  };

  return (
    <div
      className={`${styles.wrapper} ${className}`}
      onMouseEnter={show}
      onMouseLeave={hide}
      onFocus={show}
      onBlur={hide}
      {...props}
    >
      {children}
      {visible && (
        <div
          role="tooltip"
          className={styles.tip}
          style={POSITIONS[position]}
        >
          {content}
        </div>
      )}
    </div>
  );
}

export default Tooltip;