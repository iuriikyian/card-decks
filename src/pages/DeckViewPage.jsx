import { use, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import AppHeader from "../components/AppHeader";
import { CheckboxIcon } from "../assets/CheckboxIcon";
import { DecksContext } from "../store/decks-context";
import { downloadFilePicker } from "../utils/FileUtils";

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
  const params = useParams();
  const navigate = useNavigate();
  const { getDeck, saveDeck, getDeckState, saveDeckState } = use(DecksContext);
  const deckFromStorage = params.deckId ? getDeck(params.deckId) : null;
  const [deck, setDeck] = useState(deckFromStorage);
  const [deckState, setDeckState] = useState(
    params.deckId ? getDeckState(params.deckId) : null,
  );
  if (deckFromStorage === undefined) {
    throw Error(`Deck is not found for id: ${params.deckId}`);
  }
  const cards = deck.cards;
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
          setDeckState((prev) => {
            const state = prev.clone();
            state.setSelected(currentCards, !prev.selected(currentCards));
            return state;
          });
          break;
        default:
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [keyboard, busy, current, count, loop, cards]);

  if (count === 0) {
    const menuItems = [
      { label: "commands", isSeparator: true },
      { label: "edit", onClick: () => navigate("edit") },
    ];
    return (
      <>
        <AppHeader
          menuItems={menuItems}
          onBack={onBack}
          subTitle={deck.name}
        ></AppHeader>
        <div className="deck-view deck-view--empty">No cards to show.</div>
      </>
    );
  }

  const [frontLines, backLines] = currentCardSides;
  const canPrev = getTargetIndex(current, "prev", count, loop) !== null;
  const canNext = getTargetIndex(current, "next", count, loop) !== null;
  const isSelected = deckState.selected(currentCardSides);

  function onToggleCardSelection(evt) {
    evt.preventDefault();
    evt.stopPropagation();
    setDeckState((prev) => {
      const state = prev.clone();
      state.setSelected(currentCardSides, !prev.selected(currentCardSides));
      return state;
    });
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
    slideClass = slide.dir === "next" ? "slide-out-left" : "slide-out-right";
  } else if (slide.phase === "in") {
    slideClass = slide.dir === "next" ? "slide-in-right" : "slide-in-left";
  }

  function selectDeckReviewMode(reviewMode) {
    setDeckState((prev) => {
      const newState = prev.clone();
      newState.reviewMode = reviewMode;
      return newState;
    });
  }

  function onChangeSelection(command) {
    if (command === "clear") {
      setDeckState((prev) => prev.clone(true));
    } else if (command === "select-all") {
      setDeckState((prev) => {
        const newState = prev.clone();
        deck.cards.forEach((card) => {
          newState.setSelected(card, true);
        });
        return newState;
      });
    } else if (command === "invert") {
      setDeckState((prev) => {
        const newState = prev.clone(true);
        deck.cards.forEach((card) => {
          if (!prev.selected(card)) {
            newState.setSelected(card, true);
          }
        });
        return newState;
      });
    }
  }

  function shuffleCurrentDeckCards() {
    setDeck((prev) => prev.clone().shuffleCards());
  }

  async function onExport() {
    await downloadFilePicker(deck.toText(), `${deck.name}.cards-stack.txt`);
  }

  function onExportEmail() {
    const subject = `cards deck: ${deck.name}`;
    const body = deck.toText(false);
    const href = `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

    window.open(href, "_blank", "noopener,noreferrer");
  }

  async function onExportToClipboard() {
    const body = deck.toText(false);
    await navigator.clipboard.writeText(body);
  }

  function onMoveSelectedCards() {
    saveDeckState(params.deckId, deckState);
    navigate("move-selected");
  }

  const menuItems = [
    { label: "review-mode", isSeparator: true },
    {
      label: "front side",
      checked: deckState.reviewMode === "front",
      onClick: () => selectDeckReviewMode("front"),
    },
    {
      label: "back side",
      checked: deckState.reviewMode === "back",
      onClick: () => selectDeckReviewMode("back"),
    },
    {
      label: "mixed sides",
      checked: deckState.reviewMode == "mixed",
      onClick: () => selectDeckReviewMode("mixed"),
    },
    { label: "selection", isSeparator: true },
    { label: "select all", onClick: () => onChangeSelection("select-all") },
    { label: "invert selection", onClick: () => onChangeSelection("invert") },
    { label: "clear selection", onClick: () => onChangeSelection("clear") },
    {
      label: "move selected",
      onClick: onMoveSelectedCards,
    },
    { label: "commands", isSeparator: true },
    { label: "shuffle", onClick: shuffleCurrentDeckCards },
    { label: "edit", onClick: () => navigate("edit") },
    { label: "export as File", onClick: onExport },
    { label: "export as Email", onClick: onExportEmail },
    { label: "export to Clipboard", onClick: onExportToClipboard },
  ];

  function onBack() {
    saveDeck(deck);
    saveDeckState(params.deckId, deckState);
    navigate("..");
  }

  return (
    <>
      <AppHeader
        menuItems={menuItems}
        onBack={onBack}
        subTitle={deck.name}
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
            {deckState.getSelectedCount() > 0 && (
              <span> (selected: {deckState.getSelectedCount()})</span>
            )}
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
