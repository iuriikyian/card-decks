import { Link } from "react-router-dom";
import CardsDeckLargeIcon from "../assets/CardsDeckLargeIcon";
import classes from "./EmptyState.module.css";

export default function EmptyState({
  newDeckLink,
  helpLink,
  importFromWebLink,
  onImportFromFile,
}) {
  return (
    <div className={classes.root}>
      <div className={classes.logo}>
        <CardsDeckLargeIcon />
      </div>
      <h2>There are no card decks</h2>
      <ul className={classes.commands}>
        <li>
          <Link className={`link-btn ${classes.linkButton}`} to={newDeckLink}>
            Create deck
          </Link>
        </li>
        <li>
          <Link
            className={`link-btn ${classes.linkButton}`}
            to={importFromWebLink}
          >
            Import existing
          </Link>
        </li>
        <li>
          <button
            className={`link-btn ${classes.linkButton}`}
            onClick={onImportFromFile}
          >
            Import from file
          </button>
        </li>
        <li>
          <Link className={`link-btn ${classes.linkButton}`} to={helpLink}>
            Help
          </Link>
        </li>
      </ul>
    </div>
  );
}
