import "./AppHeader.css";

export default function AppHeader({ onCreate, onBack, mode }) {
  return (
    <header className="app-header">
      {mode == "show-back" && (
        <button className="button-back" onClick={onBack}>
          &lt;
        </button>
      )}
      <h1>Word Cards</h1>
      {mode == "show-add" && (
        <button className="button-add" onClick={onCreate}>
          +
        </button>
      )}
    </header>
  );
}
