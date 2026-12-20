import { useMemo, useState } from "react";
import {
  DOSHAS,
  DOSHA_NAMES,
  type Dosha,
  type ResultsContent,
  type TestId,
} from "../content/schema";
import { fill, shownDoshas, typeName } from "../scoring/describe";
import { score, type DoshaType, type Totals } from "../scoring/score";
import { shareResult } from "./share";
import { useFocusOnMount } from "./useFocusOnMount";

interface Props {
  test: TestId;
  answers: Dosha[];
  content: ResultsContent;
  onRetake: () => void;
  onSwitchTest: () => void;
}

/** The one-page result: What are Doshas?, Your Dosha, Food and habits, Disclaimer (spec section 5). */
export function Result({ test, answers, content, onRetake, onSwitchTest }: Props) {
  const result = useMemo(() => score(answers), [answers]);
  const heading = useFocusOnMount<HTMLHeadingElement>();
  const name = typeName(result.type);
  const isTeen = test === "teen";

  return (
    <article className="screen result" aria-labelledby="result-heading">
      <h1 id="result-heading" ref={heading} tabIndex={-1}>
        Your Dosha result <span className="test-name">({isTeen ? "Teen" : "Adult"} test)</span>
      </h1>
      <WhatAreDoshas content={content.intro} />
      <YourDosha
        content={content}
        test={test}
        type={result.type}
        percentages={result.percentages}
      />
      <FoodAndHabits content={content.advice} type={result.type} isTeen={isTeen} />
      <Disclaimer
        content={content.disclaimer}
        isTeen={isTeen}
        shareText={fill(content.share.text, { type: name })}
        otherTest={isTeen ? "Adult" : "Teen"}
        onRetake={onRetake}
        onSwitchTest={onSwitchTest}
      />
    </article>
  );
}

function WhatAreDoshas({ content }: { content: ResultsContent["intro"] }) {
  return (
    <section className="block intro" aria-labelledby="intro-heading">
      <h2 id="intro-heading">{content.heading}</h2>
      <p>{content.text}</p>
      <table>
        <thead>
          <tr>
            <th scope="col">Dosha</th>
            <th scope="col">Elements</th>
            <th scope="col">In balance</th>
            <th scope="col">Out of balance</th>
          </tr>
        </thead>
        <tbody>
          {DOSHAS.map((d) => (
            <tr key={d}>
              <th scope="row" className={`dosha-name ${d}`}>
                {DOSHA_NAMES[d]}
              </th>
              <td>{content.table[d].elements}</td>
              <td>{content.table[d].inBalance}</td>
              <td>{content.table[d].outOfBalance}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

function headline(content: ResultsContent["yourDosha"], type: DoshaType) {
  switch (type.kind) {
    case "single":
      return fill(content.headlineSingle, { primary: DOSHA_NAMES[type.primary] });
    case "dual":
      return fill(content.headlineDual, {
        primary: DOSHA_NAMES[type.primary],
        secondary: DOSHA_NAMES[type.secondary],
      });
    case "tridoshic":
      return content.headlineTridoshic;
  }
}

function YourDosha(props: {
  content: ResultsContent;
  test: TestId;
  type: DoshaType;
  percentages: Totals;
}) {
  const { content, test, type, percentages } = props;
  const shown = shownDoshas(type);
  const descriptions = content.descriptions[test];
  return (
    <section className="block your-dosha" aria-labelledby="your-dosha-heading">
      <h2 id="your-dosha-heading">{content.yourDosha.heading}</h2>
      <p className="headline">{headline(content.yourDosha, type)}</p>
      <PercentageBar percentages={percentages} />
      {shown === "tridoshic" ? (
        <p>{descriptions.tridoshic}</p>
      ) : (
        shown.map((d) => (
          <p key={d}>
            {shown.length > 1 && <strong>{DOSHA_NAMES[d]}: </strong>}
            {descriptions[d]}
          </p>
        ))
      )}
    </section>
  );
}

/** Three-part bar. Each part has a text label, so colour is never the only cue. */
function PercentageBar({ percentages }: { percentages: Totals }) {
  const label = DOSHAS.map((d) => `${DOSHA_NAMES[d]} ${percentages[d]}%`).join(", ");
  return (
    <figure className="bar-figure">
      <div className="bar" role="img" aria-label={label}>
        {DOSHAS.filter((d) => percentages[d] > 0).map((d) => (
          <div key={d} className={`bar-part ${d}`} style={{ flexGrow: percentages[d] }}>
            {percentages[d] >= 25 && (
              <span aria-hidden="true">
                {DOSHA_NAMES[d]} {percentages[d]}%
              </span>
            )}
          </div>
        ))}
      </div>
      <figcaption>
        <ul className="bar-legend">
          {DOSHAS.map((d) => (
            <li key={d}>
              <span className={`swatch ${d}`} aria-hidden="true" />
              {DOSHA_NAMES[d]} {percentages[d]}%
            </li>
          ))}
        </ul>
      </figcaption>
    </figure>
  );
}

function FoodAndHabits(props: {
  content: ResultsContent["advice"];
  type: DoshaType;
  isTeen: boolean;
}) {
  const { content, type, isTeen } = props;
  const shown = shownDoshas(type);
  const blocks = shown === "tridoshic" ? (["tridoshic"] as const) : shown;
  return (
    <section className="block advice" aria-labelledby="advice-heading">
      <h2 id="advice-heading">{content.heading}</h2>
      {type.kind === "dual" && <p className="season">{content.dualSeasonLine}</p>}
      <div className="advice-grid">
        {blocks.map((key) => {
          const block = content[key];
          return (
            <section key={key} className={`advice-card ${key}`} aria-label={block.title}>
              <h3>{block.title}</h3>
              <dl>
                <dt>Favour</dt>
                <dd>{block.favour}</dd>
                <dt>Reduce</dt>
                <dd>{block.reduce}</dd>
                <dt>Habits</dt>
                <dd>{block.habits}</dd>
                {isTeen && (
                  <>
                    <dt>Teen tips</dt>
                    <dd>{block.teenTips}</dd>
                  </>
                )}
              </dl>
            </section>
          );
        })}
      </div>
    </section>
  );
}

function Disclaimer(props: {
  content: ResultsContent["disclaimer"];
  isTeen: boolean;
  shareText: string;
  otherTest: string;
  onRetake: () => void;
  onSwitchTest: () => void;
}) {
  const { content, isTeen } = props;
  const [shareStatus, setShareStatus] = useState("");
  return (
    <section className="block disclaimer" aria-labelledby="disclaimer-heading">
      <h2 id="disclaimer-heading">{content.heading}</h2>
      <p>{content.all}</p>
      {isTeen && <p>{content.teen}</p>}
      <div className="actions result-actions no-print">
        <button type="button" className="secondary" onClick={props.onRetake}>
          Retake
        </button>
        <button type="button" className="secondary" onClick={props.onSwitchTest}>
          Switch to the {props.otherTest} test
        </button>
        <button type="button" className="secondary" onClick={() => window.print()}>
          Print / Save PDF
        </button>
        <button
          type="button"
          className="primary"
          onClick={async () => setShareStatus(await shareResult(props.shareText))}
        >
          Share
        </button>
      </div>
      <p className="share-status no-print" role="status">
        {shareStatus}
      </p>
    </section>
  );
}
