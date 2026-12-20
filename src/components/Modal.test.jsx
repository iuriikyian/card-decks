import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";
import Modal from "./Modal";

describe("Modal", () => {
  let modalRoot;

  beforeEach(() => {
    // The component portals into <div id="modal">, so it must exist.
    modalRoot = document.createElement("div");
    modalRoot.id = "modal";
    document.body.appendChild(modalRoot);

    // jsdom does not implement showModal()/close(), so provide mocks that
    // also toggle the `open` attribute like a real <dialog> would.
    HTMLDialogElement.prototype.showModal = vi.fn(function () {
      this.setAttribute("open", "");
    });
    HTMLDialogElement.prototype.close = vi.fn(function () {
      this.removeAttribute("open");
    });
  });

  afterEach(() => {
    cleanup();
    modalRoot.remove();
    vi.restoreAllMocks();
  });

  const getDialog = () => modalRoot.querySelector("dialog");

  describe("rendering", () => {
    it("renders a <dialog> inside the #modal element via a portal", () => {
      const { container } = render(<Modal open={false}>Content</Modal>);

      expect(getDialog()).not.toBeNull();
      expect(modalRoot.contains(getDialog())).toBe(true);
      expect(container.querySelector("dialog")).toBeNull();
    });

    it("renders its children", () => {
      render(
        <Modal open={false}>
          <p>Hello modal</p>
        </Modal>,
      );

      expect(screen.getByText("Hello modal")).toBeTruthy();
      expect(getDialog().contains(screen.getByText("Hello modal"))).toBe(true);
    });

    it('always has the base "modal" class', () => {
      render(<Modal open={false}>Content</Modal>);

      expect(getDialog().classList.contains("modal")).toBe(true);
    });

    it("appends a custom className", () => {
      render(
        <Modal open={false} className="wide danger">
          Content
        </Modal>,
      );

      const { classList } = getDialog();
      expect(classList.contains("modal")).toBe(true);
      expect(classList.contains("wide")).toBe(true);
      expect(classList.contains("danger")).toBe(true);
    });

    it("throws when the #modal container is missing", () => {
      modalRoot.remove();
      vi.spyOn(console, "error").mockImplementation(() => {}); // silence React error log

      expect(() => render(<Modal open>Content</Modal>)).toThrow();
    });
  });

  describe("open / close behaviour", () => {
    it("calls showModal() when open is true", () => {
      render(<Modal open>Content</Modal>);

      expect(HTMLDialogElement.prototype.showModal).toHaveBeenCalledTimes(1);
      expect(getDialog().hasAttribute("open")).toBe(true);
    });

    it("does not call showModal() when open is false", () => {
      render(<Modal open={false}>Content</Modal>);

      expect(HTMLDialogElement.prototype.showModal).not.toHaveBeenCalled();
      expect(getDialog().hasAttribute("open")).toBe(false);
    });

    it("opens when open changes from false to true", () => {
      const { rerender } = render(<Modal open={false}>Content</Modal>);
      expect(HTMLDialogElement.prototype.showModal).not.toHaveBeenCalled();

      rerender(<Modal open>Content</Modal>);

      expect(HTMLDialogElement.prototype.showModal).toHaveBeenCalledTimes(1);
      expect(getDialog().hasAttribute("open")).toBe(true);
    });

    it("closes when open changes from true to false", () => {
      const { rerender } = render(<Modal open>Content</Modal>);
      expect(getDialog().hasAttribute("open")).toBe(true);

      rerender(<Modal open={false}>Content</Modal>);

      expect(HTMLDialogElement.prototype.close).toHaveBeenCalled();
      expect(getDialog().hasAttribute("open")).toBe(false);
    });

    it("does not reopen when only children or className change", () => {
      const { rerender } = render(<Modal open>One</Modal>);

      rerender(
        <Modal open className="extra">
          Two
        </Modal>,
      );

      expect(HTMLDialogElement.prototype.showModal).toHaveBeenCalledTimes(1);
      expect(HTMLDialogElement.prototype.close).not.toHaveBeenCalled();
      expect(screen.getByText("Two")).toBeTruthy();
    });

    it("calls close() on unmount", () => {
      const { unmount } = render(<Modal open>Content</Modal>);

      unmount();

      expect(HTMLDialogElement.prototype.close).toHaveBeenCalledTimes(1);
      expect(modalRoot.querySelector("dialog")).toBeNull();
    });
  });
});
