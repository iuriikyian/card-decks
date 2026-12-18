import { createRef } from "react";
import { render, screen, cleanup } from "@testing-library/react";
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import Modal from "./Modal";

// jsdom does not implement HTMLDialogElement.showModal()/close(),
// so we replace them with mocks that mimic the "open" attribute behaviour.
beforeEach(() => {
  HTMLDialogElement.prototype.showModal = vi.fn(function () {
    this.setAttribute("open", "");
  });
  HTMLDialogElement.prototype.close = vi.fn(function () {
    this.removeAttribute("open");
  });

  // The component portals into <div id="modal">, which must exist in the DOM.
  const modalRoot = document.createElement("div");
  modalRoot.setAttribute("id", "modal");
  document.body.appendChild(modalRoot);
});

afterEach(() => {
  cleanup();
  document.getElementById("modal")?.remove();
  vi.restoreAllMocks();
});

describe("Modal", () => {
  it("renders a <dialog> with the 'modal' class inside the #modal element", () => {
    render(<Modal ref={createRef()}>content</Modal>);

    const dialog = document.querySelector("#modal dialog");
    expect(dialog).toBeInTheDocument();
    expect(dialog).toHaveClass("modal");
  });

  it("renders children inside the dialog", () => {
    render(
      <Modal ref={createRef()}>
        <h2>Title</h2>
        <button>Confirm</button>
      </Modal>,
    );

    const dialog = document.querySelector("#modal dialog");
    expect(dialog).toContainElement(
      screen.getByText("Title", { selector: "h2" }),
    );
    expect(dialog).toContainElement(
      screen.getByRole("button", { name: "Confirm", hidden: true }),
    );
  });

  it("renders through a portal, not inside the render container", () => {
    const { container } = render(<Modal ref={createRef()}>content</Modal>);

    expect(container.querySelector("dialog")).toBeNull();
    expect(
      document.getElementById("modal").querySelector("dialog"),
    ).not.toBeNull();
  });

  it("is closed initially", () => {
    render(<Modal ref={createRef()}>content</Modal>);

    expect(document.querySelector("dialog")).not.toHaveAttribute("open");
    expect(HTMLDialogElement.prototype.showModal).not.toHaveBeenCalled();
  });

  it("exposes open() and close() through the ref", () => {
    const ref = createRef();
    render(<Modal ref={ref}>content</Modal>);

    expect(ref.current).toEqual({
      open: expect.any(Function),
      close: expect.any(Function),
    });
  });

  it("open() calls showModal() on the dialog element", () => {
    const ref = createRef();
    render(<Modal ref={ref}>content</Modal>);

    ref.current.open();

    const dialog = document.querySelector("dialog");
    expect(HTMLDialogElement.prototype.showModal).toHaveBeenCalledTimes(1);
    expect(HTMLDialogElement.prototype.showModal.mock.contexts[0]).toBe(dialog);
    expect(dialog).toHaveAttribute("open");
  });

  it("close() calls close() on the dialog element", () => {
    const ref = createRef();
    render(<Modal ref={ref}>content</Modal>);

    ref.current.open();
    ref.current.close();

    const dialog = document.querySelector("dialog");
    expect(HTMLDialogElement.prototype.close).toHaveBeenCalledTimes(1);
    expect(HTMLDialogElement.prototype.close.mock.contexts[0]).toBe(dialog);
    expect(dialog).not.toHaveAttribute("open");
  });

  it("can be reopened after being closed", () => {
    const ref = createRef();
    render(<Modal ref={ref}>content</Modal>);

    ref.current.open();
    ref.current.close();
    ref.current.open();

    expect(HTMLDialogElement.prototype.showModal).toHaveBeenCalledTimes(2);
    expect(document.querySelector("dialog")).toHaveAttribute("open");
  });

  it("keeps working after re-render with new children", () => {
    const ref = createRef();
    const { rerender } = render(<Modal ref={ref}>first</Modal>);

    rerender(<Modal ref={ref}>second</Modal>);
    ref.current.open();

    expect(screen.getByText("second", { hidden: true })).toBeInTheDocument();
    expect(HTMLDialogElement.prototype.showModal).toHaveBeenCalledTimes(1);
  });

  it("removes the dialog from #modal on unmount", () => {
    const { unmount } = render(<Modal ref={createRef()}>content</Modal>);
    expect(document.querySelector("#modal dialog")).not.toBeNull();

    unmount();

    expect(document.querySelector("#modal dialog")).toBeNull();
  });
});
