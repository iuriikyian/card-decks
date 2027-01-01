import { describe, it, expect, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";

import DeckView from "./DeckView";
import DeckState from "../models/DeckState";

const cards = [
  [["one"], ["eins"]],
  [["two"], ["zwei"]],
  [["three"], ["drei"]],
];

function setup() {
  render(
    <DeckView
      deckCards={cards}
      deckState={new DeckState()}
      onToggleSelection={vi.fn()}
      loop
    />,
  );
}

const getCard = () => screen.getByRole("button", { name: /^Card/ });

function swipe(dx, dy, target = getCard()) {
  const from = { clientX: 200, clientY: 200 };
  const to = { clientX: 200 + dx, clientY: 200 + dy };
  fireEvent.touchStart(target, { touches: [from] });
  // fireEvent returns false when preventDefault was called
  const prevented = !fireEvent.touchMove(target, { touches: [to] });
  fireEvent.touchEnd(target, { touches: [], changedTouches: [to] });
  return prevented;
}

function finishSlide() {
  const slider = getCard().parentElement;
  // jsdom has no AnimationEvent, so React listens to the prefixed event there
  const type =
    "AnimationEvent" in window ? "animationend" : "webkitAnimationEnd";
  fireEvent(slider, new Event(type, { bubbles: true })); // out
  fireEvent(slider, new Event(type, { bubbles: true })); // in
}

describe("DeckView swiping", () => {
  it("goes to the next card on swipe left and back on swipe right", () => {
    setup();
    swipe(-100, 10);
    finishSlide();
    expect(screen.getByText("2 / 3")).toBeInTheDocument();

    swipe(100, 10);
    finishSlide();
    expect(screen.getByText("1 / 3")).toBeInTheDocument();
  });

  it("flips the card on swipe up and down", () => {
    setup();
    expect(swipe(10, -100)).toBe(true);
    expect(getCard()).toHaveAccessibleName(/back side/);
    swipe(10, 100);
    expect(getCard()).toHaveAccessibleName(/front side/);
    expect(screen.getByText("1 / 3")).toBeInTheDocument();
  });

  it("navigates on horizontal mouse drag without flipping", () => {
    setup();
    const drag = (dx) => {
      fireEvent.mouseDown(getCard(), { clientX: 200, clientY: 200 });
      fireEvent.mouseUp(getCard(), { clientX: 200 + dx, clientY: 205 });
      fireEvent.click(getCard()); // browsers send a click after a drag
    };
    drag(-100);
    expect(getCard()).toHaveAccessibleName(/front side/);
    finishSlide();
    expect(screen.getByText("2 / 3")).toBeInTheDocument();
    drag(100);
    finishSlide();
    expect(screen.getByText("1 / 3")).toBeInTheDocument();

    drag(0); // a plain click still flips
    expect(getCard()).toHaveAccessibleName(/back side/);
  });

  it("moves one card per horizontal trackpad swipe", () => {
    setup();
    for (let i = 0; i < 5; i++) {
      fireEvent.wheel(getCard(), { deltaX: 40, deltaY: 2 });
    }
    finishSlide();
    fireEvent.wheel(getCard(), { deltaX: 40, deltaY: 2 }); // inertia
    expect(screen.getByText("2 / 3")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Next/ })).toBeEnabled();
  });

  it("ignores short moves", () => {
    setup();
    swipe(-20, 0);
    swipe(0, 20);
    expect(getCard()).toHaveAccessibleName(/front side/);
    expect(screen.getByRole("button", { name: /Next/ })).toBeEnabled();
  });

  it("scrolls long content first and flips only at its edge", () => {
    setup();
    const line = screen.getByText("one");
    const face = line.parentElement.parentElement;
    face.style.overflowY = "auto";
    Object.defineProperty(face, "scrollHeight", { value: 500 });
    Object.defineProperty(face, "clientHeight", { value: 300 });

    expect(swipe(0, -100, line)).toBe(false);
    expect(getCard()).toHaveAccessibleName(/front side/);

    face.scrollTop = 200;
    expect(swipe(0, -100, line)).toBe(true);
    expect(getCard()).toHaveAccessibleName(/back side/);
  });
});
