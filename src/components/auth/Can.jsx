import { Children, cloneElement } from "react";

import { useAuth } from "../../context/AuthContext";

export default function Can({ permission, children, fallback = null }) {
  const { can } = useAuth();

  if (permission && can(permission)) {
    return children;
  }

  if (!permission) {
    return children;
  }

  if (!children) {
    return fallback;
  }

  try {
    const child = Children.only(children);

    if (!child || typeof child !== "object") {
      return fallback;
    }

    const childProps = child.props || {};

    return cloneElement(child, {
      ...childProps,
      disabled: childProps.disabled || true,
      readOnly: childProps.readOnly || true,
      "aria-disabled": true,
      tabIndex: childProps.tabIndex ?? -1,
      style: {
        ...childProps.style,
        pointerEvents: "none",
      },
      onClick: (event) => {
        event.preventDefault();
        event.stopPropagation();
        childProps.onClick?.(event);
      },
      onKeyDown: (event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          event.stopPropagation();
        }

        childProps.onKeyDown?.(event);
      },
    });
  } catch {
    return fallback;
  }
}
