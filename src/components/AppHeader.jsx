import "./AppHeader.css";

export default function AppHeader({ onCreate, onBack }) {
  return (
    <header className="app-header">
      {onBack && (
        <button className="button-back" onClick={onBack}>
          &lt;
        </button>
      )}
      <h1>Word Cards</h1>
      {onCreate && (
        <button className="button-add" onClick={onCreate}>
          +
        </button>
      )}
    </header>
  );
}
