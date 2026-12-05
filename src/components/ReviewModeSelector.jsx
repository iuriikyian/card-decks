import { useState } from "react";
import "./ReviewModeSelector.css";

const REVIEW_MODES = [
  { value: "front", label: "Front" },
  { value: "back", label: "Back" },
  { value: "mixed", label: "Mixed" },
];

export default function ReviewModeSelector({ reviewModeValue = "front" }) {
  const [reviewMode, setReviewMode] = useState(reviewModeValue);
  return (
    <div
      className="cards-review-mode-selector"
      role="group"
      aria-label="Review mode"
    >
      <label>Review Mode: </label>
      {REVIEW_MODES.map((mode) => {
        const isActive = reviewMode === mode.value;
        return (
          <button
            key={mode.value}
            className={`cards-review-mode mode-${mode.value} ${isActive ? "cards-review-mode-selected" : ""}`}
            type="button"
            aria-pressed={isActive}
            onClick={() => setReviewMode(mode.value)}
          >
            {mode.label}
          </button>
        );
      })}
    </div>
  );
}
