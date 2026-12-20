import type { SiteContent } from "../content/schema";
import { useFocusOnMount } from "./useFocusOnMount";

interface Props {
  content: SiteContent["welcome"];
  privacyNote: string;
  onStart: () => void;
}

export function Welcome({ content, privacyNote, onStart }: Props) {
  const heading = useFocusOnMount<HTMLHeadingElement>();
  return (
    <section className="screen welcome" aria-labelledby="welcome-heading">
      <h1 id="welcome-heading" ref={heading} tabIndex={-1}>
        {content.heading}
      </h1>
      {content.paragraphs.map((p) => (
        <p key={p}>{p}</p>
      ))}
      <div className="actions">
        <button type="button" className="primary" onClick={onStart}>
          {content.start}
        </button>
      </div>
      <p className="note privacy">{privacyNote}</p>
    </section>
  );
}
