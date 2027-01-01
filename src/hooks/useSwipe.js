import { useEffect, useEffectEvent } from "react";

const MOVE_THRESHOLD = 5; // px before a touch is treated as a move, not a tap
const SWIPE_THRESHOLD = 30; // px needed to trigger a swipe
const WHEEL_IDLE_MS = 150; // pause that separates two trackpad swipes

/** Swipe direction for a move, or null if it is too short. */
function getDirection(dx, dy) {
  if (Math.max(Math.abs(dx), Math.abs(dy)) < SWIPE_THRESHOLD) return null;
  if (Math.abs(dx) > Math.abs(dy)) {
    return dx < 0 ? "left" : "right";
  }
  return dy < 0 ? "up" : "down";
}

/** True if something between `el` and `root` can still scroll for a finger move of `dy`. */
function canScrollVertically(el, root, dy) {
  for (let node = el; node && node !== root; node = node.parentElement) {
    const { overflowY } = getComputedStyle(node);
    if (overflowY !== "auto" && overflowY !== "scroll") {
      continue;
    }
    const maxScroll = node.scrollHeight - node.clientHeight;
    // 1px tolerance: scrollTop may be fractional
    if (dy > 0 ? node.scrollTop > 1 : node.scrollTop < maxScroll - 1) {
      return true;
    }
  }
  return false;
}

/**
 * Detects swipes on the element in `ref` and calls
 * onSwipe("left" | "right" | "up" | "down"). Supported input:
 *  - one-finger touch; vertical moves over content that can still scroll are
 *    left to the browser
 *  - dragging with the mouse; the click that ends a drag is suppressed
 *  - two-finger horizontal trackpad swipe (vertical keeps scrolling)
 */
export function useSwipe(ref, onSwipe) {
  const handleSwipe = useEffectEvent(onSwipe);

  useEffect(() => {
    const root = ref.current;
    if (!root) return undefined;

    let start = null; // { x, y, tracking } of the active gesture

    const onTouchStart = (e) => {
      // ignore multi-touch, and let the user pan a zoomed-in page
      if (e.touches.length !== 1 || window.visualViewport?.scale > 1.01) {
        start = null;
        return;
      }
      const { clientX: x, clientY: y } = e.touches[0];
      start = { x, y, tracking: false };
    };

    const onTouchMove = (e) => {
      if (!start) return;
      const dx = e.touches[0].clientX - start.x;
      const dy = e.touches[0].clientY - start.y;

      if (!start.tracking) {
        if (Math.max(Math.abs(dx), Math.abs(dy)) < MOVE_THRESHOLD) return;
        if (
          Math.abs(dy) >= Math.abs(dx) &&
          canScrollVertically(e.target, root, dy)
        ) {
          start = null; // native scroll
          return;
        }
        start.tracking = true;
      }
      if (e.cancelable) {
        e.preventDefault(); // no page scroll / pull-to-refresh while swiping
      }
    };

    const onTouchEnd = (e) => {
      if (!start) return;
      const { x, y, tracking } = start;
      start = null;
      if (!tracking) return;

      const { clientX, clientY } = e.changedTouches[0];
      const direction = getDirection(clientX - x, clientY - y);
      if (direction) handleSwipe(direction);
    };

    const onTouchCancel = () => {
      start = null;
    };

    let mouseStart = null; // { x, y } of the pressed mouse button
    let suppressClick = false;

    const onMouseDown = (e) => {
      suppressClick = false;
      const onScrollbar =
        e.offsetX > e.target.clientWidth && e.target.clientWidth > 0;
      mouseStart =
        e.button === 0 && !onScrollbar ? { x: e.clientX, y: e.clientY } : null;
    };

    const onMouseUp = (e) => {
      if (!mouseStart || e.button !== 0) return;
      const direction = getDirection(
        e.clientX - mouseStart.x,
        e.clientY - mouseStart.y,
      );
      mouseStart = null;
      if (direction) {
        suppressClick = true;
        handleSwipe(direction);
      }
    };

    const onClickCapture = (e) => {
      if (suppressClick) {
        suppressClick = false;
        e.preventDefault();
        e.stopPropagation();
      }
    };

    let wheelX = 0;
    let wheelTime = -Infinity;
    let wheelDone = false; // already swiped; ignore the remaining inertia

    const onWheel = (e) => {
      if (e.ctrlKey || Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      e.preventDefault(); // no browser back / forward navigation
      if (e.timeStamp - wheelTime > WHEEL_IDLE_MS) {
        wheelX = 0;
        wheelDone = false;
      }
      wheelTime = e.timeStamp;
      wheelX += e.deltaX;
      // content moves against the delta: fingers to the left => deltaX > 0
      const direction = getDirection(-wheelX, 0);
      if (direction && !wheelDone) {
        wheelDone = true;
        handleSwipe(direction);
      }
    };

    root.addEventListener("mousedown", onMouseDown);
    // on window: the button may be released outside of the element
    window.addEventListener("mouseup", onMouseUp);
    root.addEventListener("click", onClickCapture, true);
    root.addEventListener("wheel", onWheel, { passive: false });
    root.addEventListener("touchstart", onTouchStart, { passive: true });
    // React registers touchmove as passive, where preventDefault has no effect
    root.addEventListener("touchmove", onTouchMove, { passive: false });
    root.addEventListener("touchend", onTouchEnd);
    root.addEventListener("touchcancel", onTouchCancel);
    return () => {
      root.removeEventListener("mousedown", onMouseDown);
      window.removeEventListener("mouseup", onMouseUp);
      root.removeEventListener("click", onClickCapture, true);
      root.removeEventListener("wheel", onWheel);
      root.removeEventListener("touchstart", onTouchStart);
      root.removeEventListener("touchmove", onTouchMove);
      root.removeEventListener("touchend", onTouchEnd);
      root.removeEventListener("touchcancel", onTouchCancel);
    };
  }, [ref]);
}
