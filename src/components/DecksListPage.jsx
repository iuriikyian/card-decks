import { use } from "react";
import DecksList from "./DecksList";
import { DecksContext } from "../store/decks-context";
import AppHeader from "./AppHeader";
import { PageContext, PAGE } from "../store/page-context";
import { downloadFilePicker, uploadFile } from "../utils/FileUtils";

export default function DecksListPage() {
  const { selectPage } = use(PageContext);
  const {
    decksIndex,
    selectCurrentDeck,
    restoreBackup,
    getBackupData,
    reloadDecksIndex,
  } = use(DecksContext);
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
    selectCurrentDeck(null);
    selectPage(PAGE.EDIT_DECK);
  }

  function onOpenDeck(deckId) {
    selectCurrentDeck(deckId);
    selectPage(PAGE.VIEW_DECK);
  }
  const menuItems = [
    { label: "create", onClick: onCreateDeck },
    { label: "help", onClick: () => selectPage(PAGE.HELP) },
    { label: "backup", isSeparator: true },
    { label: "create backup", onClick: onBackup },
    { label: "restore from backup", onClick: onRestore },
    {
      label: "import from web",
      onClick: () => selectPage(PAGE.IMPORT_WEB_DECK),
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
          <div className="decks-list empty">
            <h2>There are no card decks</h2>
            <button onClick={onCreateDeck}>Create deck</button>
          </div>
        )}
      </main>
    </>
  );
}
