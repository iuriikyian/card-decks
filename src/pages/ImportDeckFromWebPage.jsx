import { Suspense, use, useRef, useState } from "react";
import { useNavigate, Await } from "react-router-dom";

import AppHeader from "../components/AppHeader";
import ImportDecksList from "../components/ImportDecksList";
import Modal from "../components/Modal";
import { fetchDecksIndex } from "../utils/http";
import { DecksContext } from "../store/decks-context";
import { fetchDeck } from "../utils/http";

import "./ImportDeckFromWebPage.css";

function getPublicDecksServerUrl() {
  const loc = window.location;
  const url = `${loc.protocol}//${loc.hostname}${loc.port ? ":" + loc.port : ""}/public-decks/`;
  return url;
}

const PUBLIC_DECKS_SRV = getPublicDecksServerUrl();
console.log(PUBLIC_DECKS_SRV);

export default function ImportDeckFromWebPage() {
  const navigate = useNavigate();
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
    navigate("..");
  }

  const webDecksData = fetchDecksIndex(PUBLIC_DECKS_SRV);

  return (
    <>
      <AppHeader
        onBack={() => navigate("..")}
        subTitle="import deck"
      ></AppHeader>
      <main className="import-from-web">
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
          <Await resolve={webDecksData}>
            {(loadedWebDecksData) => (
              <ImportDecksList
                decks={loadedWebDecksData}
                serverUrl={PUBLIC_DECKS_SRV}
                onSelected={onDeckSelected}
              />
            )}
          </Await>
        </Suspense>
      </main>
    </>
  );
}
