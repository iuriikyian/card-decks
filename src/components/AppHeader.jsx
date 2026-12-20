import { BackIcon } from "../assets/BackIcon";
import PopupMenu from "./PopupMenu";
import classes from "./AppHeader.module.css";

export default function AppHeader({
  onBack,
  menuItems,
  subTitle,
  rightButton = "",
}) {
  return (
    <header className={classes.appHeader}>
      {onBack && (
        <button
          className={classes.backButton}
          onClick={onBack}
          data-testid="back-button"
        >
          <BackIcon />
        </button>
      )}
      <div className={classes.title}>
        <h1>Card Decks</h1>
        {subTitle && <h4 data-testid="sub-title">{subTitle}</h4>}
      </div>
      {menuItems && <PopupMenu items={menuItems}></PopupMenu>}
      {rightButton}
    </header>
  );
}
