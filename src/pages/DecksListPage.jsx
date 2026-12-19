import { use } from "react";
import { Link, useLoaderData, useNavigate } from "react-router-dom";

import AppHeader from "../components/AppHeader";
import DecksList from "../components/DecksList";
import { DecksContext } from "../store/decks-context";
import { downloadFilePicker, uploadFile } from "../utils/FileUtils";
import CardsDeckLargeIcon from "../assets/CardsDeckLargeIcon";
import Deck from "../models/Deck";
import { getStorage } from "../storage/index";

import classes from "./DecksListPage.module.css";

export function loader() {
  return getStorage().get_index();
}

export default function DecksListPage() {
  const decksIndex = useLoaderData();
  const { restoreBackup, getBackupData, reloadDecksIndex } = use(DecksContext);
  const navigate = useNavigate();
  const hasDecks = decksIndex && Object.keys(decksIndex).length > 0;

  async function onBackup() {
    const content = getBackupData();
    await downloadFilePicker(content, "decks.backup.txt");
    reloadDecksIndex();
  }

  async function onRestore() {
    const data = await uploadFile();
    restoreBackup(data);
  }

  function onCreateDeck() {
    navigate("deck");
  }

  function onOpenDeck(deckId) {
    navigate(`deck/${deckId}`);
  }

  async function onImportFromFile() {
    const data = await uploadFile();
    if (data) {
      const importDeck = Deck.fromText(data);
      getStorage().save_import(importDeck);
      navigate("select-target-deck");
    }
  }
  const menuItems = [
    { label: "create", onClick: onCreateDeck },
    { label: "help", onClick: () => navigate("help") },
    { label: "backup", isSeparator: true },
    { label: "create backup", onClick: onBackup },
    { label: "restore from backup", onClick: onRestore },
    { label: "import from file", onClick: onImportFromFile },
    {
      label: "import from web",
      onClick: () => navigate("deck/import/web"),
    },
  ];

  return (
    <>
      <AppHeader menuItems={menuItems}></AppHeader>
      <main>
        {hasDecks && (
          <DecksList decksIndex={decksIndex} onSelected={onOpenDeck} />
        )}
        {!hasDecks && (
          <div className={classes.emptyList}>
            <div className={classes.logo}>
              <CardsDeckLargeIcon />
            </div>
            <h2>There are no card decks</h2>
            <Link className="link-btn" to="deck-create">
              Create deck
            </Link>
          </div>
        )}
      </main>
    </>
  );
}
