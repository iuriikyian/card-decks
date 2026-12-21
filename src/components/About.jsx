import classes from "./About.module.css";
import pkg from "../../package.json";

export default function About({ className }) {
  return (
    <article className={`${classes.root} ${className}`}>
      <header>
        <h2>About</h2>
        <h1>Card Decks</h1>
        <div>Version: {pkg.version}</div>
      </header>
      <section>
        <div>Author: Iurii Kyian</div>
        <div>
          Project:{" "}
          <a
            href="https://github.com/iuriikyian/card-decks"
            target="_blank"
            rel="noopener noreferrer"
          >
            https://github.com/iuriikyian/card-decks
          </a>
        </div>
      </section>
    </article>
  );
}
