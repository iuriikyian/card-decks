import { useNavigate } from "react-router-dom";
import AppHeader from "../components/AppHeader";
import classes from "./HelpPage.module.css";
import About from "../components/About";
import MarkdownLine from "../components/MarkdownLine";

const MARKDOWN_EXAMPLES = [
  ["bold", "das **Haus**"],
  ["italic", "das *Haus*"],
  ["subscript", "H~2~O"],
  ["superscript", "20 m^2^"],
  ["combined", "**das *Haus***"],
];

export default function HelpPage() {
  const navigate = useNavigate();
  return (
    <>
      <AppHeader onBack={() => navigate("..")}></AppHeader>
      <main className={classes.page}>
        <header>
          <h2>Help</h2>
        </header>
        <section>
          <header>
            <h3>Introduction</h3>
          </header>
          The tool is designed to automate words/phrases cards management for
          language learners.
        </section>
        <section>
          <header>
            <h3>Functionality</h3>
          </header>
          <section>
            <header>
              <h4>Deck creation</h4>
            </header>
            <p>
              Cards are orginized into decks. To create a new deck select from
              the menu command <b>create</b>. It will open editor where the
              cards information can be entered. Cards deck is edited as plain
              text with some markup that provides separation between cards and
              between card sides.
            </p>
            <pre>
              <div>deck-name</div>
              <div>==</div>
              <div>card 1 front side</div>
              <div>--</div>
              <div>card 1 back side</div>
              <div>==</div>
              <div>card 2 front side</div>
              <div>--</div>
              <div>card 2 back side</div>
              <div>==</div>
              <div>...</div>
            </pre>
            <p>Amount of text lines per side is not restricted.</p>
            <p>
              After all required cards are specified menu <b>save</b> will
              create new deck.
            </p>
          </section>
          <section>
            <header>
              <h4>Decks modification</h4>
            </header>
            <p>
              Any existing deck can be modified by opening edit page with menu{" "}
              <b>edit</b> from the deck view page.
            </p>
          </section>
          <section>
            <header>
              <h4>Deck import</h4>
            </header>
            <p>
              If you have already prepared deck as text file, you can import it.
              For this start import with menu command <b>import from file</b>{" "}
              and select a file for import. Then select a deck to import deck
              cards into. It is possible to create a completely new deck from
              the imported file with choosing option <b>Create New Deck</b>.
            </p>
            <p>
              After the file content is imported, it can be modified before
              saving with menu <b>save</b>.
            </p>
            <p>
              It is possible to import existing card deck from predefined decks
              from web. See menu items <b>import from web</b>.
            </p>
          </section>
          <section>
            <header>
              <h4>Deck export</h4>
            </header>
            <p>
              Any deck in the app can be exported as a plain file from the deck
              view with menu <b>export</b>. Also it is possible to export deck
              in Clipboard, or as a new E-mail.
            </p>
          </section>
          <section>
            <header>
              <h4>Working with cards</h4>
            </header>
            <p>
              To work with cards you can open cards set by selection of it from
              the list of decks.
            </p>
            <div>
              The cards can be reviewed in 3 modes:
              <ul>
                <li>front side</li>
                <li>back side</li>
                <li>mixed sides</li>
              </ul>
              Switch between modes is done through menu commands in section
              <b>review-mode</b>. Any card can be flipped to see the other side.
            </div>
            <p>
              Navigation and flipping of the cards is done with navigation
              buttons at the bottom. You can also swipe the card (with a
              finger, or by dragging it with the mouse): left or right to go to
              the next or previous card, up or down to flip it. On a trackpad
              swipe left or right with two fingers.
            </p>
            <p>
              The navigation buttons can be hidden with the option{" "}
              <b>Hide navigation buttons</b> in <b>settings</b>, which is opened
              from the menu of the home page.
            </p>
            <p>
              The order of cards can be randomized with menu command{" "}
              <b>shuffle</b>
            </p>
            <p>
              Any card of a deck can be selected to be moved with menu command{" "}
              <b>move selected</b>. The set of selected cards can be managed
              with menu commands <b>select all</b>, <b>invert selection</b>,{" "}
              <b>clear selection</b>.
            </p>
          </section>
          <section>
            <header>
              <h4>Markdown in cards</h4>
            </header>
            <p>
              Text in card lines can be styled with markdown. To see the styles
              in the deck view, turn on the option{" "}
              <b>Render markdown in cards</b> in <b>settings</b>. Otherwise the
              text is shown exactly as entered.
            </p>
            <table className={classes.markdown}>
              <thead>
                <tr>
                  <th>Style</th>
                  <th>You type</th>
                  <th>Card shows</th>
                </tr>
              </thead>
              <tbody>
                {MARKDOWN_EXAMPLES.map(([style, text]) => (
                  <tr key={style}>
                    <td>{style}</td>
                    <td>
                      <code>{text}</code>
                    </td>
                    <td>
                      <MarkdownLine text={text} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p>
              A style has to start and end in the same line, with no space right
              after the opening or right before the closing marker. To show a
              marker itself, put a backslash before it: <code>\*</code>. Other
              markdown, such as headings, lists and links, is not supported.
            </p>
          </section>
        </section>
        <About className={classes.about} />
      </main>
    </>
  );
}
