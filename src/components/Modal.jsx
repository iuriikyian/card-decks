import { useImperativeHandle, useRef } from "react";
import { createPortal } from "react-dom";
import "./Modal.css";

export default function Modal({ ref, children }) {
  const dlg = useRef();
  useImperativeHandle(ref, () => {
    return {
      open() {
        dlg.current.showModal();
      },
      close() {
        dlg.current.close();
      },
    };
  }, [dlg]);
  return createPortal(
    <dialog className="modal" ref={dlg}>
      {children}
    </dialog>,
    document.getElementById("modal"),
  );
}
