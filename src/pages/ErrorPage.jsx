import { Link, useRouteError } from "react-router-dom";
import AppHeader from "../components/AppHeader";
import classes from "./ErrorPage.module.css";

export default function ErrorPage() {
  const error = useRouteError();
  return (
    <>
      <AppHeader></AppHeader>
      <main className={classes.page}>
        <header>
          <h2>Ups! Something wrong...</h2>
        </header>
        <div>
          {error && error.message && (
            <>
              <h4>Error:</h4>
              <p className={classes.error}>{error.message}</p>
            </>
          )}
          {error && error.error && error.error.message && (
            <>
              <h4>Error:</h4>
              <p className="error">{error.error.message}</p>
            </>
          )}
        </div>
        <div className={classes.commands}>
          <Link to="/">Go to Home</Link>
        </div>
      </main>
    </>
  );
}
