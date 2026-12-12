import { createContext } from "react";

export const PAGE = {
  TO_INIT: "",
  HOME: "home",
  VIEW_DECK: "view-deck",
  EDIT_DECK: "edit-deck",
  HELP: "help",
  SELECT_DECK: "select-deck",
  IMPORT_WEB_DECK: "import-web-deck",
};

export const PageContext = createContext({
  page: null,
  selectPage: (/*pageId*/) => {},
});
