import { useState } from "react";
import { PageContext, PAGE } from "./page-context";

export function PageContextProvider({ children }) {
  const [page, setPage] = useState(PAGE.HOME);

  const contextValue = {
    pageId: page,
    selectPage: (pageId) => {
      setPage(pageId);
    },
  };

  return <PageContext value={contextValue}>{children}</PageContext>;
}
