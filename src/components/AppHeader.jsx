import "./AppHeader.css";
import PopupMenu from "./PopupMenu";

export default function AppHeader({ onBack, menuItems }) {
  return (
    <header className="app-header">
      {onBack && (
        <button className="button-back" onClick={onBack}>
          &lt;
        </button>
      )}
      <h1>Word Cards</h1>
      {menuItems && <PopupMenu items={menuItems}></PopupMenu>}
    </header>
  );
}
