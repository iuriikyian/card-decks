import { useLoaderData, useNavigate } from "react-router-dom";

import DecksList from "../components/DecksList";
import AppHeader from "../components/AppHeader";

import classes from "./SelectTargetDeckPage.module.css";
import { getStorage } from "../storage";

export function loader_move({ params }) {
  const storage = getStorage();
  const decksIndex = storage.get_index();
  const deckState = storage.load_state(params.deckId);

  const filteredDeckIds = Object.keys(decksIndex).filter(
    (stackId) => stackId != params.deckId,
  );
  const index = Object.fromEntries(
    filteredDeckIds.map((deckId) => [deckId, decksIndex[deckId]]),
  );
  const deckInIndex = decksIndex[params.deckId];
  return {
    decksIndex: index,
    subTitle: deckInIndex.name,
    cardsCount: deckState.getSelectedCount(),
    onSelect: (targetId) => (targetId ? targetId : "new"),
  };
}

export function loader_webImport() {
  const index = getStorage().get_index();
  return {
    decksIndex: index,
    subTitle: "import",
    cardsCount: -1,
    onSelect: (targetId) =>
      targetId ? `../../../${targetId}/import` : "../..",
  };
}

const LOADER_MAP = {
  move: loader_move,
  "web-import": loader_webImport,
};

// moded: move, web-import
export function loaderFactory(mode) {
  return LOADER_MAP[mode];
}

export default function SelectTargetDeckPage() {
  const data = useLoaderData();
  const navigate = useNavigate();

  function onSelected(targetId) {
    navigate(data.onSelect(targetId));
  }

  const cardsSuffix = data.cardsCount === 1 ? "" : "s";
  const hasCardsCount = data.cardsCount >= 0;
  const hasTargetStacks = Object.keys(data.decksIndex).length - 1 > 0;
  return (
    <>
      <AppHeader
        onBack={() => navigate("..", { relative: "path" })}
        subTitle={data.subTitle}
      ></AppHeader>{" "}
      <section>
        <header className={classes.header}>
          {hasCardsCount && (
            <span>
              Select target deck to move the selected {data.cardsCount} card
              {cardsSuffix} in.
            </span>
          )}
          {!hasCardsCount && <span>Select target deck for cards import.</span>}
        </header>
        <section>
          {!hasTargetStacks && <p>Target cards decks are not found.</p>}
          {hasTargetStacks && (
            <DecksList
              decksIndex={data.decksIndex}
              onSelected={onSelected}
              hasNewDeckOption={true}
            />
          )}
        </section>
      </section>
    </>
  );
}
