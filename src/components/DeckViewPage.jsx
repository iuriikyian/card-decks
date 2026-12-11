import { use, useEffect, useState } from "react";
import { CheckboxIcon } from "../assets/CheckboxIcon";
import { DecksContext } from "../store/decks-context";
import { PageContext, PAGE } from "../store/page-context";
import { downloadFilePicker } from "../utils/FileUtils";
import AppHeader from "./AppHeader";
import "./DeckViewPage.css";

/**
 * CardsStackView
 *
 * Props:
 *   cards    : Array<[string[], string[]]>
 *              Each card is a pair: [linesOnFrontSide, linesOnBackSide].
 *              Every string in a list is rendered as its own line.
 *   loop     : boolean – wrap around at the ends (default: false)
 *   keyboard : boolean – arrow-key control (default: true)
 *              ← previous card, → next card, ↑ / ↓ flip the card
 *
 * Example:
 *   const cards = [
 *     [["Hello"], ["Hallo", "Grüezi"]],
 *     [["Cat", "(animal)"], ["Katze"]],
 *   ];
 */
function Side({ lines }) {
  const list = Array.isArray(lines) ? lines : [];
  return list.map((line, i) => (
    <p key={i} className="flip-card__line">
      {line}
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

export default function DeckViewPage({ loop = false, keyboard = true }) {
  const { selectPage } = use(PageContext);
  const {
    currentDeck,
    currentDeckState,
    toggleCardSelection,
    selectDeckReviewMode,
    shuffleCurrentDeckCards,
  } = use(DecksContext);
  const cards = currentDeck.cards;
  const count = Array.isArray(cards) ? cards.length : 0;

  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(
    currentDeckState.reviewMode === "back",
  );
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
      )
        return;
      if (isTypingTarget(e.target)) return; // don't steal keys while typing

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
          toggleCardSelection(cards[current] ?? [[], []]);
          break;
        default:
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [keyboard, busy, current, count, loop, cards, toggleCardSelection]);

  if (count === 0) {
    const menuItems = [
      { label: "commands", isSeparator: true },
      { label: "edit", onClick: () => selectPage(PAGE.EDIT_DECK) },
    ];
    return (
      <>
        <AppHeader
          menuItems={menuItems}
          onBack={onBack}
          subTitle={currentDeck.name}
        ></AppHeader>
        <div className="deck-view deck-view--empty">No cards to show.</div>
      </>
    );
  }

  const [frontLines, backLines] = currentCardSides;
  const canPrev = getTargetIndex(current, "prev", count, loop) !== null;
  const canNext = getTargetIndex(current, "next", count, loop) !== null;
  const isSelected = currentDeckState.selected(currentCardSides);

  function onToggleCardSelection(evt) {
    evt.preventDefault();
    evt.stopPropagation();
    toggleCardSelection(currentCardSides);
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
      if (currentDeckState.reviewMode === "back") {
        isNextCardFlipped = true;
      } else if (currentDeckState.reviewMode === "mixed") {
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
    slideClass = slide.dir === "next" ? "slide-out-left" : "slide-out-right";
  } else if (slide.phase === "in") {
    slideClass = slide.dir === "next" ? "slide-in-right" : "slide-in-left";
  }

  async function onExport() {
    await downloadFilePicker(
      currentDeck.toText(),
      `${currentDeck.name}.cards-stack.txt`,
    );
  }

  const menuItems = [
    { label: "review-mode", isSeparator: true },
    {
      label: "front side",
      checked: currentDeckState.reviewMode === "front",
      onClick: () => selectDeckReviewMode("front"),
    },
    {
      label: "back side",
      checked: currentDeckState.reviewMode === "back",
      onClick: () => selectDeckReviewMode("back"),
    },
    {
      label: "mixed sides",
      checked: currentDeckState.reviewMode == "mixed",
      onClick: () => selectDeckReviewMode("mixed"),
    },
    { label: "commands", isSeparator: true },
    { label: "shuffle", onClick: shuffleCurrentDeckCards },
    { label: "edit", onClick: () => selectPage(PAGE.EDIT_DECK) },
    {
      label: "move selected",
      onClick: () => selectPage(PAGE.SELECT_DECK),
    },
    { label: "export", onClick: onExport },
  ];

  function onBack() {
    selectPage(PAGE.HOME);
  }

  return (
    <>
      <AppHeader
        menuItems={menuItems}
        onBack={onBack}
        subTitle={currentDeck.name}
      ></AppHeader>
      <main>
        <div className="deck-view">
          <div className="deck-view__stage">
            <div
              className={`deck-view__slider ${slideClass}`}
              onAnimationEnd={handleAnimationEnd}
            >
              {/* key forces a fresh card per index, so it never animates a flip-back */}
              <div
                key={current}
                className={`flip-card ${flipped ? "is-flipped" : ""}`}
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
                <div className="flip-card__inner">
                  <div
                    className="flip-card__face flip-card__face--front"
                    aria-hidden={flipped}
                  >
                    <div className="check" onClick={onToggleCardSelection}>
                      <CheckboxIcon checked={isSelected} />
                    </div>
                    <div className="flip-card__content">
                      <Side lines={frontLines} />
                    </div>
                  </div>
                  <div
                    className="flip-card__face flip-card__face--back"
                    aria-hidden={!flipped}
                  >
                    <div className="check" onClick={onToggleCardSelection}>
                      <CheckboxIcon checked={isSelected} />
                    </div>
                    <div className="flip-card__content">
                      <Side lines={backLines} />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="deck-view__counter" aria-live="polite">
            {current + 1} / {count}
          </div>

          <div className="deck-view__controls">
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
              className="deck-view__flip-btn"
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
        </div>
      </main>
    </>
  );
}
