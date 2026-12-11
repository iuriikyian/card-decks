import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.jsx";
import { PageContextProvider } from "./store/page-context-provider.jsx";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <div id="modal" />
    <PageContextProvider>
      <App />
    </PageContextProvider>
  </StrictMode>,
);
