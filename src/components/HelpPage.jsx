import "./HelpPage.css";

export default function HelpPage() {
  return (
    <div className="help-page">
      <header>
        <h2>Word cards tool</h2>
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
            <h4>Cards set creation</h4>
          </header>
          <p>
            Cards are orginized into sets. To create a new set of cards select
            from the menu command <b>create</b>. It will open editor where the
            cards information can be entered. Cards deck is edited as plain text
            with some markup that provides separation between cards and between
            card sides.
          </p>
          <pre>
            <div>set-name</div>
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
            After all required cards are specified menu <b>save</b> will create
            new cards set.
          </p>
        </section>
        <section>
          <header>
            <h4>Cards set modification</h4>
          </header>
          <p>
            Any existing cards set can be modified by opening edit page with
            menu <b>edit</b> from the cards set view page.
          </p>
        </section>
        <section>
          <header>
            <h4>Cards set import</h4>
          </header>
          <p>
            If you have already prepared cards set as text file, you can import
            it. For this start creation of a new cards set as described above.
            On the editor page opene menu <b>import</b> and select a file for
            import.
          </p>
          <p>
            After the file content is imported, it can be modified before saving
            with menu <b>save</b>.
          </p>
        </section>
        <section>
          <header>
            <h4>Cards set export</h4>
          </header>
          <p>
            Any cards set in the app can be exported as a plain file from the
            cards set view with menu <b>export</b>.
          </p>
        </section>
        <section>
          <header>
            <h4>Working with cards</h4>
          </header>
          <p>
            To work with cards you can open cards set by selection of it from
            the list of cards sets.
          </p>
          <p>
            The cards can be reviewed in 3 modes:
            <ul>
              <li>front side</li>
              <li>back side</li>
              <li>mixed sides</li>
            </ul>
            Switch between modes is done through menu commands in section
            <b>review-mode</b>. Any card can be flipped to see the other side.
          </p>
          <p>
            Navigation and flipping of the cards is done with navigation buttons
            at the bottom.
          </p>
          <p>
            The order of cards can be randomized with menu command{" "}
            <b>shuffle</b>
          </p>
        </section>
      </section>
    </div>
  );
}
