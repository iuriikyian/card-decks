import { useEffect, useId, useRef, useState } from "react";
import classes from "./PopupMenu.module.css";

export default function PopupMenu({ label = "More options", items = [] }) {
  const [open, setOpen] = useState(false);
  const wrapperRef = useRef(null);
  const buttonRef = useRef(null);
  const menuId = useId(); // React 18+

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (e) => {
      if (!wrapperRef.current.contains(e.target)) setOpen(false);
    };

    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        setOpen(false);
        buttonRef.current.focus();
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  const handleSelect = (item) => {
    setOpen(false);
    item.onClick?.();
  };

  return (
    <div ref={wrapperRef} className={classes.wrapper} data-testid="popup-menu">
      <button
        className={classes.trigger}
        ref={buttonRef}
        type="button"
        aria-label={label}
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        onClick={() => setOpen((prev) => !prev)}
      >
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="currentColor"
          aria-hidden="true"
        >
          <circle cx="12" cy="5" r="2" />
          <circle cx="12" cy="12" r="2" />
          <circle cx="12" cy="19" r="2" />
        </svg>
      </button>

      {open && (
        <div style={{ marginLeft: "auto" }}>
          <ul id={menuId} className={classes.menu}>
            {items.map((item) => (
              <li key={item.label}>
                {item.isSeparator && (
                  <div className={classes.separator}>
                    <span className={classes.line} />
                    <span className={classes.label}>{item.label}</span>
                    <span className={classes.line} />
                  </div>
                )}
                {!item.isSeparator && (
                  <button
                    type="button"
                    className={classes.item}
                    onClick={() => handleSelect(item)}
                  >
                    {item.checked && "[X] "}
                    {item.label}
                  </button>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
