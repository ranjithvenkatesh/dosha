import { useReducer } from "react";
import { ChooseTest } from "./components/ChooseTest";
import { QuestionScreen } from "./components/QuestionScreen";
import { Result } from "./components/Result";
import { Welcome } from "./components/Welcome";
import { content } from "./content";
import { doshasFor, initialState, isComplete, quizReducer, shuffleOrder } from "./state/quiz";

export function App() {
  const [state, dispatch] = useReducer(quizReducer, initialState);
  const test = state.test ? content.tests[state.test] : null;

  let screen;
  if (state.screen === "choose") {
    screen = (
      <ChooseTest
        content={content.site.choose}
        onChoose={(id) => dispatch({ type: "chooseTest", test: id, order: shuffleOrder() })}
        onBack={() => dispatch({ type: "back" })}
      />
    );
  } else if (state.screen === "question" && test) {
    const question = test.questions[state.index]!;
    screen = (
      <QuestionScreen
        key={`${state.test}-${state.index}`}
        question={question}
        order={state.order[state.index]!}
        index={state.index}
        total={test.questions.length}
        selected={state.answers[state.index] ?? null}
        missingAnswer={state.missingAnswer}
        onSelect={(answer) => dispatch({ type: "select", answer })}
        onNext={() => dispatch({ type: "next" })}
        onBack={() => dispatch({ type: "back" })}
      />
    );
  } else if (state.screen === "result" && test && isComplete(state.answers)) {
    screen = (
      <Result
        test={test.id}
        answers={doshasFor(test, state.answers)}
        content={content.results}
        onRetake={() => dispatch({ type: "retake", order: shuffleOrder() })}
        onSwitchTest={() => dispatch({ type: "switchTest", order: shuffleOrder() })}
      />
    );
  } else {
    screen = (
      <Welcome
        content={content.site.welcome}
        privacyNote={content.site.privacyNote}
        onStart={() => dispatch({ type: "start" })}
      />
    );
  }

  return (
    <>
      <header className="site-header">
        <button type="button" className="brand" onClick={() => dispatch({ type: "home" })}>
          <img
            className="logo"
            src={`${import.meta.env.BASE_URL}logo.jpg`}
            alt=""
            width="40"
            height="40"
          />
          <span>{content.site.title}</span>
        </button>
      </header>
      <main id="main">{screen}</main>
      <footer className="site-footer">
        <p>{content.site.footerDisclaimer}</p>
      </footer>
    </>
  );
}
