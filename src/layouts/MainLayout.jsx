import { DecksContextProvider } from "../store/decks-context-provider";
import { Outlet } from "react-router-dom";

export default function MainLayout() {
  return (
    <DecksContextProvider>
      <Outlet></Outlet>;
    </DecksContextProvider>
  );
}
