import AppHeader from "./AppHeader";
import { PAGE, PageContext } from "../store/page-context";
import { DecksContext } from "../store/decks-context";
import { Suspense, use, useRef, useState } from "react";
import ImportDecksList from "./ImportDecksList";
import Modal from "./Modal";
import { fetchDeck } from "../utils/http";

const PUBLIC_DECKS_SRV = "http://localhost:5173/public-decks/";

export default function ImportDeckFromWebPage() {
  const { selectPage } = use(PageContext);
  const { createDeck } = use(DecksContext);
  const [deckForImport, setDeckForImport] = useState(null);
  const modal = useRef();

  async function onDeckSelected(deckFileUrl) {
    console.log("import from file:", deckFileUrl);
    const deck = await fetchDeck(deckFileUrl);
    if (deck) {
      setDeckForImport(deck);
      modal.current.open();
    }
  }

  async function onImportDeck() {
    modal.current.close();
    createDeck(deckForImport);
    selectPage(PAGE.HOME);
  }

  return (
    <>
      <AppHeader
        onBack={() => selectPage(PAGE.HOME)}
        subTitle="import deck"
      ></AppHeader>
      <main>
        <Modal ref={modal}>
          <header>
            <h2>Deck Import</h2>
          </header>
          <section className="modal-move-confirm">
            <p>Import the new deck with name '{deckForImport?.name}'?</p>
            <form method="dialog" className="modal-commands">
              <button>Cancel</button>
              <button type="button" onClick={onImportDeck}>
                Import
              </button>
            </form>
          </section>
        </Modal>
        <h2>Import from web</h2>
        <Suspense fallback={<p>Loading decks information...</p>}>
          <ImportDecksList
            serverUrl={PUBLIC_DECKS_SRV}
            onSelected={onDeckSelected}
          />
        </Suspense>
      </main>
    </>
  );
}
