import type { SiteContent, TestId } from "../content/schema";
import { useFocusOnMount } from "./useFocusOnMount";

interface Props {
  content: SiteContent["choose"];
  onChoose: (test: TestId) => void;
  onBack: () => void;
}

/** Picks the Teen or Adult test. No age or birth date is asked for or stored. */
export function ChooseTest({ content, onChoose, onBack }: Props) {
  const heading = useFocusOnMount<HTMLHeadingElement>();
  return (
    <section className="screen choose" aria-labelledby="choose-heading">
      <h1 id="choose-heading" ref={heading} tabIndex={-1}>
        {content.heading}
      </h1>
      <div className="choices">
        <button type="button" className="choice" onClick={() => onChoose("teen")}>
          {content.teen}
          <span className="choice-sub">Teen test</span>
        </button>
        <button type="button" className="choice" onClick={() => onChoose("adult")}>
          {content.adult}
          <span className="choice-sub">Adult test</span>
        </button>
      </div>
      <p className="note">{content.under13}</p>
      <div className="actions">
        <button type="button" className="secondary" onClick={onBack}>
          Back
        </button>
      </div>
    </section>
  );
}
