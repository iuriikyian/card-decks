import { use, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import AppHeader from "../components/AppHeader";
import { DecksContext } from "../store/decks-context";
import { downloadFilePicker } from "../utils/FileUtils";
import DeckView from "../components/DeckView";

import classes from "./DeckViewPage.module.css";

export default function DeckViewPage() {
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
        <div className={`${classes.deckView} ${classes.emptyDeck}`}>
          No cards to show.
        </div>
      </>
    );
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
      setDeckState((prev) => prev.clone().selectAll(deck.cards));
    } else if (command === "invert") {
      setDeckState((prev) => prev.clone().invertSelection(deck.cards));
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
    navigate("move");
  }

  function onToggleSelection(cardsSides) {
    setDeckState((prev) => {
      const state = prev.clone();
      state.setSelected(cardsSides, !prev.isSelected(cardsSides));
      return state;
    });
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
    navigate("../..");
  }

  return (
    <>
      <AppHeader
        menuItems={menuItems}
        onBack={onBack}
        subTitle={deck.name}
      ></AppHeader>
      <DeckView
        deckCards={deck.cards}
        deckState={deckState}
        onToggleSelection={onToggleSelection}
        loop
      />
    </>
  );
}
