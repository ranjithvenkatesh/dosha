import {
  ANSWER_COUNT,
  QUESTION_COUNT,
  type Dosha,
  type QuizTest,
  type TestId,
} from "../content/schema";

export type Screen = "welcome" | "choose" | "question" | "result";

export interface QuizState {
  screen: Screen;
  test: TestId | null;
  /**
   * Shuffled answer order for each question, as indexes into the question's answers.
   * Fixed for the whole run so Back shows the same order.
   */
  order: number[][];
  /** Index of the chosen answer for each question, or null when not answered yet. Held in memory only. */
  answers: (number | null)[];
  /** Index of the current question, 0 to 17. */
  index: number;
  /** True after the user tried to move on without choosing an answer. */
  missingAnswer: boolean;
}

export type QuizAction =
  | { type: "start" }
  | { type: "chooseTest"; test: TestId; order: number[][] }
  | { type: "select"; answer: number }
  | { type: "next" }
  | { type: "back" }
  | { type: "retake"; order: number[][] }
  | { type: "switchTest"; order: number[][] }
  | { type: "home" };

export const initialState: QuizState = {
  screen: "welcome",
  test: null,
  order: [],
  answers: [],
  index: 0,
  missingAnswer: false,
};

/** Fisher-Yates shuffle of the four answers for every question. */
export function shuffleOrder(random: () => number = Math.random): number[][] {
  return Array.from({ length: QUESTION_COUNT }, () => {
    const order = Array.from({ length: ANSWER_COUNT }, (_, i) => i);
    for (let i = order.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [order[i], order[j]] = [order[j]!, order[i]!];
    }
    return order;
  });
}

const beginTest = (test: TestId, order: number[][]): QuizState => ({
  screen: "question",
  test,
  order,
  answers: Array<number | null>(QUESTION_COUNT).fill(null),
  index: 0,
  missingAnswer: false,
});

export const isComplete = (answers: readonly (number | null)[]): answers is number[] =>
  answers.length === QUESTION_COUNT && answers.every((a) => a !== null);

/** The Dosha behind each chosen answer, for scoring. */
export const doshasFor = (test: QuizTest, answers: readonly number[]): Dosha[] =>
  answers.map((answer, i) => {
    const dosha = test.questions[i]?.answers[answer]?.dosha;
    if (!dosha) throw new Error(`No answer ${answer} for question ${i + 1}`);
    return dosha;
  });

export function quizReducer(state: QuizState, action: QuizAction): QuizState {
  switch (action.type) {
    case "start":
      return { ...initialState, screen: "choose" };
    case "chooseTest":
      return beginTest(action.test, action.order);
    case "select": {
      if (state.screen !== "question") return state;
      const answers = [...state.answers];
      answers[state.index] = action.answer;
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
