import { useLoaderData, useNavigate } from "react-router-dom";

import AppHeader from "../components/AppHeader";
import DecksList from "../components/DecksList";
import { downloadFilePicker, uploadFile } from "../utils/FileUtils";
import Deck from "../models/Deck";
import { getStorage } from "../storage/index";

import EmptyState from "../components/EmptyState";
import About from "../components/About";

export function loader() {
  return getStorage().get_index();
}

export default function DecksListPage() {
  const decksIndex = useLoaderData();
  const navigate = useNavigate();
  const hasDecks = decksIndex && Object.keys(decksIndex).length > 0;

  async function onBackup() {
    const data = getStorage().get_backup();
    await downloadFilePicker(data, "decks.backup.txt");
  }

  async function onRestore() {
    const data = await uploadFile();
    getStorage().restore_backup(data);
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
    { label: "create", onClick: () => navigate("deck") },
    { label: "settings", onClick: () => navigate("settings") },
    { label: "help", onClick: () => navigate("help") },
    { label: "backup", isSeparator: true },
    { label: "create backup", onClick: onBackup },
    { label: "restore from backup", onClick: onRestore },
    { label: "import from file", onClick: onImportFromFile },
    { label: "import from web", onClick: () => navigate("deck/import/web") },
  ];

  return (
    <>
      <AppHeader menuItems={menuItems}></AppHeader>
      <main>
        {hasDecks && (
          <DecksList decksIndex={decksIndex} onSelected={onOpenDeck} />
        )}
        {!hasDecks && (
          <>
            <EmptyState
              newDeckLink="deck"
              helpLink="help"
              importFromWebLink="deck/import/web"
              onImportFromFile={onImportFromFile}
            />
            <About />
          </>
        )}
      </main>
    </>
  );
}
