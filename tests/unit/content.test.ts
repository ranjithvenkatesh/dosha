import { describe, expect, it } from "vitest";
import adult from "../../content/adult.json";
import results from "../../content/results.json";
import site from "../../content/site.json";
import teen from "../../content/teen.json";
import { content } from "../../src/content";
import { validateContent } from "../../src/content/validate";

const raw = () => structuredClone({ teen, adult, results, site });

describe("content files", () => {
  it("are valid", () => {
    expect(content.tests.teen.questions).toHaveLength(18);
    expect(content.tests.adult.questions).toHaveLength(18);
  });

  it("rejects a test with 17 questions", () => {
    const bad = raw();
    bad.teen.questions.pop();
    expect(() => validateContent(bad)).toThrow(
      /teen\.json: questions: Each test must have exactly 18/,
    );
  });

  it("rejects a question missing its Kapha answer", () => {
    const bad = raw();
    delete (bad.adult.questions[3]!.answers as Partial<{ kapha: string }>).kapha;
    expect(() => validateContent(bad)).toThrow(/adult\.json: questions\.3\.answers\.kapha/);
  });

  it("rejects an extra answer", () => {
    const bad = raw();
    (bad.teen.questions[0]!.answers as Record<string, string>).other = "Fourth answer";
    expect(() => validateContent(bad)).toThrow(/teen\.json/);
  });

  it("rejects an empty answer", () => {
    const bad = raw();
    bad.teen.questions[5]!.answers.pitta = "  ";
    expect(() => validateContent(bad)).toThrow(/questions\.5\.answers\.pitta/);
  });

  it("rejects a swapped test id", () => {
    const bad = raw();
    bad.adult.id = "teen";
    expect(() => validateContent(bad)).toThrow(/adult\.json: id must be "adult"/);
  });

  it("matches the spec's first and last questions", () => {
    expect(content.tests.teen.questions[0]).toEqual({
      title: "My build",
      answers: {
        vata: "Lean; I grow tall fast and it is hard to put on weight",
        pitta: "Medium and athletic",
        kapha: "Sturdy; I put on weight easily",
      },
    });
    expect(content.tests.adult.questions[17]).toEqual({
      title: "Daily routine",
      answers: {
        vata: "Irregular; every day is different",
        pitta: "Organised and planned",
        kapha: "Steady; I don't like change",
      },
    });
  });

  it("has no duplicate answers within a test", () => {
    for (const test of Object.values(content.tests)) {
      const all = test.questions.flatMap((q) =>
        Object.values(q.answers).map((a) => `${q.title}|${a}`),
      );
      expect(new Set(all).size).toBe(all.length);
    }
  });
});
