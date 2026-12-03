import "./AppHeader.css";

export default function AppHeader({ onCreate, mode }) {
  return (
    <header className="app-header">
      <h1>Word Cards</h1>
      {mode == "show-add" && (
        <button className="button-add" onClick={onCreate}>
          +
        </button>
      )}
    </header>
  );
}
