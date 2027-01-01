import { Suspense } from "react";
import { useNavigate, Await } from "react-router-dom";

import AppHeader from "../components/AppHeader";
import ImportDecksList from "../components/ImportDecksList";
import LoadingFallback from "../components/LoadingFallback";
import { fetchDecksIndex } from "../utils/http";
import { fetchDeck } from "../utils/http";
import { getStorage } from "../storage/index";

import classes from "./ImportDeckFromWebPage.module.css";

const PUBLIC_INDEX =
  "https://raw.githubusercontent.com/iuriikyian/card-decks/main/public/public-decks/";

function getPublicDecksServerUrl() {
  // const loc = window.location;
  // const url = `${loc.protocol}//${loc.hostname}${loc.port ? ":" + loc.port : ""}/public-decks/`;
  // return url;
  return PUBLIC_INDEX;
}

const PUBLIC_DECKS_SRV = getPublicDecksServerUrl();
console.log(PUBLIC_DECKS_SRV);

export default function ImportDeckFromWebPage() {
  const navigate = useNavigate();

  async function onDeckSelected(deckFileUrl) {
    console.log("import from file:", deckFileUrl);
    const deck = await fetchDeck(deckFileUrl);
    if (deck) {
      getStorage().save_import(deck);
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
      <main>
        <h2 className={classes.header}>Import from web</h2>
        <Suspense
          fallback={<LoadingFallback text="Loading decks information..." />}
        >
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
