import { describe, expect, it } from "vitest";
import { DOSHAS, type Dosha } from "../../src/content/schema";
import { initialState, quizReducer, shuffleOrder, type QuizState } from "../../src/state/quiz";

const order = shuffleOrder(() => 0.5);
const run = (state: QuizState, ...actions: Parameters<typeof quizReducer>[1][]) =>
  actions.reduce(quizReducer, state);

const startTeen = () =>
  run(initialState, { type: "start" }, { type: "chooseTest", test: "teen", order });

describe("shuffleOrder", () => {
  it("gives every question all three Doshas exactly once", () => {
    for (const q of shuffleOrder()) expect([...q].sort()).toEqual([...DOSHAS].sort());
  });

  it("produces different orders across runs", () => {
    const seen = new Set<string>();
    for (let i = 0; i < 20; i++) seen.add(JSON.stringify(shuffleOrder()));
    expect(seen.size).toBeGreaterThan(1);
  });

  it("can produce all six orders", () => {
    const seen = new Set(
      Array.from({ length: 50 }, () => shuffleOrder())
        .flat()
        .map((o) => o.join()),
    );
    expect(seen.size).toBe(6);
  });
});

describe("quizReducer", () => {
  it("goes welcome -> choose -> question 1", () => {
    const s = startTeen();
    expect(s.screen).toBe("question");
    expect(s.test).toBe("teen");
    expect(s.index).toBe(0);
    expect(s.answers).toHaveLength(18);
  });

  it("will not move on without an answer", () => {
    const s = run(startTeen(), { type: "next" });
    expect(s.index).toBe(0);
    expect(s.missingAnswer).toBe(true);
  });

  it("keeps earlier answers and order when going back", () => {
    let s = run(startTeen(), { type: "select", dosha: "pitta" }, { type: "next" });
    expect(s.index).toBe(1);
    s = run(s, { type: "back" });
    expect(s.index).toBe(0);
    expect(s.answers[0]).toBe("pitta");
    expect(s.order).toBe(order);
    s = run(s, { type: "select", dosha: "kapha" });
    expect(s.answers[0]).toBe("kapha");
  });

  it("shows the result only after all 18 answers", () => {
    let s = startTeen();
    for (let i = 0; i < 18; i++) {
      expect(s.screen).toBe("question");
      s = run(s, { type: "select", dosha: "vata" }, { type: "next" });
    }
    expect(s.screen).toBe("result");
  });

  it("retake clears answers, switch test changes test", () => {
    let s = startTeen();
    for (let i = 0; i < 18; i++) s = run(s, { type: "select", dosha: "vata" }, { type: "next" });
    const retake = run(s, { type: "retake", order });
    expect(retake.screen).toBe("question");
    expect(retake.test).toBe("teen");
    expect(retake.answers.every((a: Dosha | null) => a === null)).toBe(true);
    const switched = run(s, { type: "switchTest", order });
    expect(switched.test).toBe("adult");
    expect(switched.index).toBe(0);
  });

  it("Back from question 1 returns to the test choice", () => {
    expect(run(startTeen(), { type: "back" }).screen).toBe("choose");
  });
});
