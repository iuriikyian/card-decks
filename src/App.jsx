import { useState } from "react";
import "./App.css";
import AppHeader from "./components/AppHeader";
import CardStacksList from "./components/CardStacksList";
import CardStackEditor from "./components/CardStackEditor";
import CardsStackView from "./components/CardsStackView";
import CardsStorage from "./storage/CardsStorage";

const storage = new CardsStorage("word-card-decks", localStorage);

function App() {
  const [cardStacks, setCardStacks] = useState(storage.load());
  const [currentStack, setCurrentStack] = useState(-1);
  const [page, setPage] = useState("home");

  function onOpenCreateCardsStack() {
    setCurrentStack(null);
    setPage("edit-cards-stack");
  }

  function onOpenEditCardsStack(stackName) {
    const currentCardsStack = cardStacks.find((s) => s.name === stackName);
    setCurrentStack(currentCardsStack);
    setPage("edit-cards-stack");
  }

  function onOpenCardsStack(stackName) {
    const currentCardsStack = cardStacks.find((s) => s.name === stackName);
    setCurrentStack(currentCardsStack);
    setPage("view-cards-stack");
  }

  function onSaveCardsStack(cardsStack) {
    console.log(cardsStack);
    if (currentStack) {
      // updating
      setCardStacks((oldStacks) => {
        return oldStacks.map((s) => {
          if (s.name === currentStack.name) {
            return cardsStack;
          }
          return s;
        });
      });
    } else {
      // creating
      setCardStacks((oldStacks) => {
        const newStacks = [...oldStacks, cardsStack];
        storage.save(newStacks);
        return newStacks;
      });
    }
    setPage("home");
  }

  return (
    <>
      <AppHeader
        onCreate={onOpenCreateCardsStack}
        mode={page === "home" ? "show-add" : ""}
      ></AppHeader>
      <main>
        {page === "home" && (
          <CardStacksList
            cardStacks={cardStacks}
            onCreateCardsStack={onOpenCreateCardsStack}
            onEditCardsStack={onOpenEditCardsStack}
            onOpenCardsStack={onOpenCardsStack}
          />
        )}
        {page === "edit-cards-stack" && (
          <CardStackEditor
            cardsStack={currentStack}
            onCancel={() => setPage("home")}
            onSave={onSaveCardsStack}
          />
        )}
        {page === "view-cards-stack" && (
          <CardsStackView cards={currentStack.cards} loop={true} />
        )}
      </main>
    </>
  );
}

export default App;
