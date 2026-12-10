import "./AppHeader.css";
import PopupMenu from "./PopupMenu";

export default function AppHeader({ onBack, menuItems, subTitle }) {
  return (
    <header className="app-header">
      {onBack && (
        <button className="button-back" onClick={onBack}>
          <svg
            width="20"
            height="20"
            viewBox="0 0 20 20"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M16 10H4M9 5l-5 5 5 5" />
          </svg>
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
