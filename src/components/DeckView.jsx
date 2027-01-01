import { useEffect, useRef, useState } from "react";
import { CheckboxIcon } from "../assets/CheckboxIcon";
import MarkdownLine from "./MarkdownLine";
import { useSwipe } from "../hooks/useSwipe";

import classes from "./DeckView.module.css";

/**
 * CardsStackView
 *
 * Props:
 *   deckCards    : Array<[string[], string[]]>
 *              Each card is a pair: [linesOnFrontSide, linesOnBackSide].
 *              Every string in a list is rendered as its own line.
 *   deckState    : DeckState
 *   onToggleSelection: callback with current card sides
 *   loop     : boolean – wrap around at the ends (default: false)
 *   keyboard : boolean – arrow-key control (default: true)
 *              ← previous card, → next card, ↑ / ↓ flip the card
 *   showControls : boolean – show Prev / Flip / Next buttons (default: true)
 *   isMarkdown : boolean – render markdown styles in card lines (default: false)
 *
 * Swipe (touch or mouse drag): left → next card, right → previous card,
 *        up / down → flip the card. A two-finger horizontal trackpad swipe
 *        also navigates.
 *
 * Example:
 *   const cards = [
 *     [["Hello"], ["Hallo", "Grüezi"]],
 *     [["Cat", "(animal)"], ["Katze"]],
 *   ];
 */
function Side({ lines, isMarkdown }) {
  const list = Array.isArray(lines) ? lines : [];
  return list.map((line, i) => (
    <p key={i} className={classes.flipCard_line}>
      {isMarkdown ? <MarkdownLine text={line} /> : line}
    </p>
  ));
}

/** Index of the card in direction `dir`, or null if there is none. */
function getTargetIndex(current, dir, count, loop) {
  if (count < 2) {
    return null;
  }
  const t = dir === "next" ? current + 1 : current - 1;
  if (loop) {
    return (t + count) % count;
  }
  return t >= 0 && t < count ? t : null;
}

function isTypingTarget(el) {
  return (
    el instanceof HTMLElement &&
    (el.isContentEditable ||
      ["INPUT", "TEXTAREA", "SELECT"].includes(el.tagName))
  );
}

export default function DeckView({
  deckCards: cards,
  deckState,
  onToggleSelection,
  loop = false,
  keyboard = true,
  showControls = true,
  isMarkdown = false,
}) {
  const count = Array.isArray(cards) ? cards.length : 0;

  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(deckState.reviewMode === "back");
  // phase: "idle" | "out" (current card leaving) | "in" (new card arriving)
  const [slide, setSlide] = useState({ phase: "idle", dir: null });

  const current = Math.max(0, Math.min(index, count - 1));
  const busy = slide.phase !== "idle";
  const currentCardSides = cards[current] ?? [[], []];

  // Keyboard: ← / → navigate, ↑ / ↓ flip.
  // The listener is re-registered whenever the values it depends on change,
  // so it always sees the current state (no refs needed).
  useEffect(() => {
    if (!keyboard || count === 0) return undefined;

    const onKeyDown = (e) => {
      if (
        e.defaultPrevented ||
        e.altKey ||
        e.ctrlKey ||
        e.metaKey ||
        e.shiftKey
      ) {
        return;
      }
      if (isTypingTarget(e.target)) {
        return; // don't steal keys while typing
      }
      const currentCards = cards[current] ?? [[], []];

      switch (e.key) {
        case "ArrowLeft":
        case "ArrowRight": {
          e.preventDefault();
          const dir = e.key === "ArrowRight" ? "next" : "prev";
          if (!busy && getTargetIndex(current, dir, count, loop) !== null) {
            setSlide({ phase: "out", dir });
          }
          break;
        }
        case "ArrowUp":
        case "ArrowDown":
          e.preventDefault(); // stop the page from scrolling
          if (!busy) {
            setFlipped((f) => !f);
          }
          break;
        case " ":
          e.preventDefault();
          onToggleSelection(currentCards);
          break;
        default:
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [keyboard, busy, current, count, loop, cards, onToggleSelection]);

  const [frontLines, backLines] = currentCardSides;
  const canPrev = getTargetIndex(current, "prev", count, loop) !== null;
  const canNext = getTargetIndex(current, "next", count, loop) !== null;
  const isSelected = deckState.isSelected(currentCardSides);

  function onToggleCardSelection(evt) {
    evt.preventDefault();
    evt.stopPropagation();
    onToggleSelection(currentCardSides);
  }

  const go = (dir) => {
    if (busy || getTargetIndex(current, dir, count, loop) === null) {
      return;
    }
    setSlide({ phase: "out", dir });
  };

  const flip = () => {
    if (!busy) {
      setFlipped((f) => !f);
    }
  };

  const stageRef = useRef(null);
  useSwipe(stageRef, (direction) => {
    if (direction === "left") {
      go("next");
    } else if (direction === "right") {
      go("prev");
    } else {
      flip();
    }
  });

  const handleAnimationEnd = (e) => {
    if (e.target !== e.currentTarget) {
      return; // ignore bubbling from children
    }
    if (slide.phase === "out") {
      const next = getTargetIndex(current, slide.dir, count, loop);
      if (next !== null) {
        setIndex(next);
      }

      // next card side selection
      let isNextCardFlipped = false;
      if (deckState.reviewMode === "back") {
        isNextCardFlipped = true;
      } else if (deckState.reviewMode === "mixed") {
        isNextCardFlipped = Math.random() - 0.5 >= 0;
      }
      setFlipped(isNextCardFlipped);

      setSlide((s) => ({ ...s, phase: "in" }));
    } else if (slide.phase === "in") {
      setSlide({ phase: "idle", dir: null });
    }
  };

  let slideClass = "";
  if (slide.phase === "out") {
    slideClass =
      slide.dir === "next" ? classes.slideOutLeft : classes.slideOutRight;
  } else if (slide.phase === "in") {
    slideClass =
      slide.dir === "next" ? classes.slideInRight : classes.slideInLeft;
  }

  return (
    <>
      <main className={classes.page}>
        <div className={classes.deckView}>
          <div className={classes.stage} ref={stageRef}>
            <div
              className={`${classes.slider} ${slideClass}`}
              onAnimationEnd={handleAnimationEnd}
            >
              {/* key forces a fresh card per index, so it never animates a flip-back */}
              <div
                key={current}
                className={`${classes.flipCard} ${flipped ? classes.isFlipped : ""}`}
                onClick={flip}
                role="button"
                tabIndex={0}
                aria-label={
                  flipped
                    ? "Card back side, click to flip"
                    : "Card front side, click to flip"
                }
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    flip();
                  }
                }}
              >
                <div className={classes.flipCardInner}>
                  <div
                    className={`${classes.flipCardFace} ${classes.flipCardFace_front}`}
                    aria-hidden={flipped}
                  >
                    <div className="check" onClick={onToggleCardSelection}>
                      <CheckboxIcon checked={isSelected} />
                    </div>
                    <div className={classes.flipCardContent}>
                      <Side lines={frontLines} isMarkdown={isMarkdown} />
                    </div>
                  </div>
                  <div
                    className={`${classes.flipCardFace} ${classes.flipCardFace_back}`}
                    aria-hidden={!flipped}
                  >
                    <div className="check" onClick={onToggleCardSelection}>
                      <CheckboxIcon checked={isSelected} />
                    </div>
                    <div className={classes.flipCardContent}>
                      <Side lines={backLines} isMarkdown={isMarkdown} />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className={classes.counter} aria-live="polite">
            {current + 1} / {count}
            {deckState.getSelectedCount() > 0 && (
              <span> (selected: {deckState.getSelectedCount()})</span>
            )}
          </div>

          {showControls && (
            <div className={classes.controls}>
              <button
                type="button"
                onClick={() => go("prev")}
                disabled={busy || !canPrev}
              >
                ← Prev
              </button>
              <button
                type="button"
                onClick={flip}
                disabled={busy}
                className={classes.flipBtn}
              >
                Flip
              </button>
              <button
                type="button"
                onClick={() => go("next")}
                disabled={busy || !canNext}
              >
                Next →
              </button>
            </div>
          )}
        </div>
      </main>
    </>
  );
}
