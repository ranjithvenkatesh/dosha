import type { Dosha, Question } from "../content/schema";
import { useFocusOnMount } from "./useFocusOnMount";

interface Props {
  question: Question;
  order: Dosha[];
  index: number;
  total: number;
  selected: Dosha | null;
  missingAnswer: boolean;
  onSelect: (dosha: Dosha) => void;
  onNext: () => void;
  onBack: () => void;
}

/**
 * One question with its three answers as a radio group, in a shuffled order.
 * The Dosha behind an answer is never rendered: options are identified by position only.
 */
export function QuestionScreen(props: Props) {
  const { question, order, index, total, selected, missingAnswer } = props;
  const heading = useFocusOnMount<HTMLHeadingElement>();
  const number = index + 1;
  const isLast = number === total;
  const name = `question-${number}`;

  return (
    <section className="screen question" aria-labelledby="question-heading">
      <div className="progress">
        <p id="progress-label">
          Question {number} of {total}
        </p>
        <div
          className="progress-track"
          role="progressbar"
          aria-labelledby="progress-label"
          aria-valuemin={1}
          aria-valuemax={total}
          aria-valuenow={number}
        >
          <div className="progress-fill" style={{ width: `${(number / total) * 100}%` }} />
        </div>
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          props.onNext();
        }}
      >
        <fieldset aria-describedby={missingAnswer ? "missing-answer" : undefined}>
          <legend>
            <h1 id="question-heading" ref={heading} tabIndex={-1}>
              {question.title}
            </h1>
          </legend>
          <div className="options">
            {order.map((dosha, position) => {
              const id = `${name}-option-${position + 1}`;
              return (
                <label key={id} htmlFor={id} className="option">
                  <input
                    type="radio"
                    id={id}
                    name={name}
                    checked={selected === dosha}
                    onChange={() => props.onSelect(dosha)}
                  />
                  <span>{question.answers[dosha]}</span>
                </label>
              );
            })}
          </div>
        </fieldset>
        <p id="missing-answer" className="error" role="alert">
          {missingAnswer ? "Please choose an answer to continue." : ""}
        </p>
        <div className="actions">
          <button type="button" className="secondary" onClick={props.onBack}>
            Back
          </button>
          <button type="submit" className="primary">
            {isLast ? "See my result" : "Next"}
          </button>
        </div>
      </form>
    </section>
  );
}
