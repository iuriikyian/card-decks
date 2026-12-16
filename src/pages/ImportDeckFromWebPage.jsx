import { Suspense, use } from "react";
import { useNavigate, Await } from "react-router-dom";

import AppHeader from "../components/AppHeader";
import ImportDecksList from "../components/ImportDecksList";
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
  const { setDeckToImport } = use(DecksContext);

  async function onDeckSelected(deckFileUrl) {
    console.log("import from file:", deckFileUrl);
    const deck = await fetchDeck(deckFileUrl);
    if (deck) {
      setDeckToImport(deck);
      navigate("select-target");
    }
  }

  const webDecksData = fetchDecksIndex(PUBLIC_DECKS_SRV);

  return (
    <>
      <AppHeader
        onBack={() => navigate("../../..")}
        subTitle="import deck"
      ></AppHeader>
      <main className="import-from-web">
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
