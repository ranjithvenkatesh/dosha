import { DOSHAS, QUESTION_COUNT, type Dosha, type TestId } from "../content/schema";

export type Screen = "welcome" | "choose" | "question" | "result";

export interface QuizState {
  screen: Screen;
  test: TestId | null;
  /** Shuffled answer order for each question, fixed for the whole run so Back shows the same order. */
  order: Dosha[][];
  /** The chosen Dosha for each question, or null when not answered yet. Held in memory only. */
  answers: (Dosha | null)[];
  /** Index of the current question, 0 to 17. */
  index: number;
  /** True after the user tried to move on without choosing an answer. */
  missingAnswer: boolean;
}

export type QuizAction =
  | { type: "start" }
  | { type: "chooseTest"; test: TestId; order: Dosha[][] }
  | { type: "select"; dosha: Dosha }
  | { type: "next" }
  | { type: "back" }
  | { type: "retake"; order: Dosha[][] }
  | { type: "switchTest"; order: Dosha[][] }
  | { type: "home" };

export const initialState: QuizState = {
  screen: "welcome",
  test: null,
  order: [],
  answers: [],
  index: 0,
  missingAnswer: false,
};

/** Fisher-Yates shuffle of the three Doshas for every question. */
export function shuffleOrder(random: () => number = Math.random): Dosha[][] {
  return Array.from({ length: QUESTION_COUNT }, () => {
    const order = [...DOSHAS] as Dosha[];
    for (let i = order.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [order[i], order[j]] = [order[j]!, order[i]!];
    }
    return order;
  });
}

const beginTest = (test: TestId, order: Dosha[][]): QuizState => ({
  screen: "question",
  test,
  order,
  answers: Array<Dosha | null>(QUESTION_COUNT).fill(null),
  index: 0,
  missingAnswer: false,
});

export const isComplete = (answers: readonly (Dosha | null)[]): answers is Dosha[] =>
  answers.length === QUESTION_COUNT && answers.every((a) => a !== null);

export function quizReducer(state: QuizState, action: QuizAction): QuizState {
  switch (action.type) {
    case "start":
      return { ...initialState, screen: "choose" };
    case "chooseTest":
      return beginTest(action.test, action.order);
    case "select": {
      if (state.screen !== "question") return state;
      const answers = [...state.answers];
      answers[state.index] = action.dosha;
      return { ...state, answers, missingAnswer: false };
    }
    case "next": {
      if (state.screen !== "question") return state;
      if (state.answers[state.index] == null) return { ...state, missingAnswer: true };
      if (state.index < QUESTION_COUNT - 1) {
        return { ...state, index: state.index + 1, missingAnswer: false };
      }
      // Last question: only show the result when every question is answered.
      const firstMissing = state.answers.findIndex((a) => a === null);
      if (firstMissing !== -1) return { ...state, index: firstMissing, missingAnswer: true };
      return { ...state, screen: "result", missingAnswer: false };
    }
    case "back":
      if (state.screen === "question") {
        if (state.index === 0) return { ...initialState, screen: "choose" };
        return { ...state, index: state.index - 1, missingAnswer: false };
      }
      if (state.screen === "choose") return initialState;
      return state;
    case "retake":
      return state.test ? beginTest(state.test, action.order) : state;
    case "switchTest":
      return state.test ? beginTest(state.test === "teen" ? "adult" : "teen", action.order) : state;
    case "home":
      return initialState;
  }
}
