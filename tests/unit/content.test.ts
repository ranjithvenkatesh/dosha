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

  it("rejects a question without a Kapha answer", () => {
    const bad = raw();
    for (const a of bad.adult.questions[3]!.answers) if (a.dosha === "kapha") a.dosha = "vata";
    expect(() => validateContent(bad)).toThrow(
      /adult\.json: questions\.3\.answers: Needs at least one kapha answer/,
    );
  });

  it("rejects a question with three answers", () => {
    const bad = raw();
    bad.teen.questions[0]!.answers.pop();
    expect(() => validateContent(bad)).toThrow(
      /teen\.json: questions\.0\.answers: Each question must have exactly 4 answers/,
    );
  });

  it("rejects an unknown Dosha", () => {
    const bad = raw();
    bad.teen.questions[0]!.answers[0]!.dosha = "other";
    expect(() => validateContent(bad)).toThrow(/teen\.json: questions\.0\.answers\.0\.dosha/);
  });

  it("rejects an empty answer or context", () => {
    const bad = raw();
    bad.teen.questions[5]!.answers[2]!.text = "  ";
    bad.teen.questions[6]!.context = "";
    expect(() => validateContent(bad)).toThrow(/questions\.5\.answers\.2\.text/);
    expect(() => validateContent(bad)).toThrow(/questions\.6\.context/);
  });

  it("rejects a test where one Dosha gets the extra answer too often", () => {
    const bad = raw();
    // Question 1 doubles Vata; make it double Pitta instead.
    const q = bad.teen.questions[0]!;
    const extraVata = q.answers.filter((a) => a.dosha === "vata")[1]!;
    extraVata.dosha = "pitta";
    expect(() => validateContent(bad)).toThrow(
      /pitta must have the extra answer in exactly 6 questions, not 7/,
    );
  });

  it("rejects a swapped test id", () => {
    const bad = raw();
    bad.adult.id = "teen";
    expect(() => validateContent(bad)).toThrow(/adult\.json: id must be "adult"/);
  });

  it("has no weight questions in the Teen test", () => {
    for (const q of content.tests.teen.questions) {
      const text = [q.title, q.context, ...q.answers.map((a) => a.text)].join(" ");
      expect(text).not.toMatch(/weight|\bfat\b|\bthin\b|slim|build|body shape/i);
    }
  });

  it("has no duplicate answers within a test", () => {
    for (const test of Object.values(content.tests)) {
      const all = test.questions.flatMap((q) => q.answers.map((a) => `${q.title}|${a.text}`));
      expect(new Set(all).size).toBe(all.length);
    }
  });
});
