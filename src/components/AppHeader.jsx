import "./AppHeader.css";
import PopupMenu from "./PopupMenu";

export default function AppHeader({ onBack, menuItems, subTitle }) {
  return (
    <header className="app-header">
      {onBack && (
        <button className="button-back" onClick={onBack}>
          &lt;
        </button>
      )}
      <div className="title">
        <h1>Card Decks</h1>
        {subTitle && <h4>{subTitle}</h4>}
      </div>
      {menuItems && <PopupMenu items={menuItems}></PopupMenu>}
    </header>
  );
}
