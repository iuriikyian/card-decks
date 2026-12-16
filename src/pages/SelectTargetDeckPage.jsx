import { use, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import DecksList from "../components/DecksList";
import AppHeader from "../components/AppHeader";
import { DecksContext } from "../store/decks-context";

import "./SelectTargetDeckPage.css";

export default function SelectTargetDeckPage({ mode = "move" }) {
  const navigate = useNavigate();
  const { decksIndex, getDeck, getDeckState } = use(DecksContext);
  const params = useParams();
  const [sourceDeck] = useState(getDeck(params.deckId));
  const [sourceDeckState] = useState(getDeckState(params.deckId));

  function onSelected(targetId) {
    if (targetId) {
      if (mode === "move") {
        navigate(targetId);
      }
      if (mode === "web-import") {
        navigate(`../../../${targetId}/import`);
      }
    } else {
      if (mode === "move") {
        navigate("new");
      }
      if (mode === "web-import") {
        navigate("../..");
      }
    }
  }

  const cardsCount = sourceDeckState.getSelectedCount();
  const cardsSuffix = cardsCount === 1 ? "" : "s";
  // const targetDeckName = targetDeckId
  //   ? decksIndex[targetDeckId].name
  //   : "unknown";

  const headerSubtitle =
    sourceDeck && sourceDeck.id ? sourceDeck.name : "import";

  const hasTargetStacks = Object.keys(decksIndex).length - 1 > 0;
  return (
    <>
      <AppHeader
        onBack={() => navigate("..", { relative: "path" })}
        subTitle={headerSubtitle}
      ></AppHeader>{" "}
      <section className="target-selection">
        <header>
          Select target deck to move the selected {cardsCount} card{cardsSuffix}{" "}
          in.
        </header>
        <section>
          {!hasTargetStacks && <p>Target cards decks are not found.</p>}
          {hasTargetStacks && (
            <DecksList
              skipDeckId={params.deckId}
              onSelected={onSelected}
              hasNewDeckOption={true}
            />
          )}
        </section>
      </section>
    </>
  );
}
