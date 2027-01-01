import { useState } from "react";
import { useLoaderData, useNavigate } from "react-router-dom";

import AppHeader from "../components/AppHeader";
import { getStorage } from "../storage";

import classes from "./SettingsPage.module.css";

export function loader() {
  return getStorage().load_settings();
}

export default function SettingsPage() {
  const navigate = useNavigate();
  const [settings, setSettings] = useState(useLoaderData());

  function onChange(name, value) {
    const newSettings = { ...settings, [name]: value };
    setSettings(newSettings);
    getStorage().save_settings(newSettings);
  }

  return (
    <>
      <AppHeader onBack={() => navigate("..")} subTitle="Settings" />
      <main>
        <section className={classes.section}>
          <h3>Deck view</h3>
          <label className={classes.option}>
            <input
              type="checkbox"
              checked={settings.hideNavigationButtons}
              onChange={(e) =>
                onChange("hideNavigationButtons", e.target.checked)
              }
              aria-describedby="hide-navigation-buttons-hint"
            />
            Hide navigation buttons
          </label>
          <p id="hide-navigation-buttons-hint" className={classes.hint}>
            Swipe left or right to change the card, tap it or swipe up or down
            to flip it. The arrow keys work too.
          </p>
          <label className={classes.option}>
            <input
              type="checkbox"
              checked={settings.renderMarkdown}
              onChange={(e) => onChange("renderMarkdown", e.target.checked)}
              aria-describedby="render-markdown-hint"
            />
            Render markdown in cards
          </label>
          <p id="render-markdown-hint" className={classes.hint}>
            Show **bold**, *italic*, ~subscript~ and ^superscript^ text with its
            style. See the help page for details.
          </p>
        </section>
      </main>
    </>
  );
}
