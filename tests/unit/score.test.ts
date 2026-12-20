import { describe, expect, it } from "vitest";
import type { Dosha } from "../../src/content/schema";
import { score, toPercentages } from "../../src/scoring/score";

/** Builds an answer list with the given number of Vata, Pitta and Kapha answers. */
const answers = (v: number, p: number, k: number): Dosha[] => [
  ...Array<Dosha>(v).fill("vata"),
  ...Array<Dosha>(p).fill("pitta"),
  ...Array<Dosha>(k).fill("kapha"),
];

describe("score", () => {
  it("adds one point per answer and totals 18", () => {
    const { totals } = score(answers(9, 6, 3));
    expect(totals).toEqual({ vata: 9, pitta: 6, kapha: 3 });
    expect(totals.vata + totals.pitta + totals.kapha).toBe(18);
  });

  it("counts answers in any order", () => {
    const mixed: Dosha[] = ["kapha", "vata", "pitta", "vata", "kapha", "vata"];
    expect(score(mixed).totals).toEqual({ vata: 3, pitta: 1, kapha: 2 });
  });

  describe("Tridoshic: highest minus lowest is 2 or less", () => {
    it.each([
      [6, 6, 6],
      [7, 6, 5],
      [6, 7, 5],
      [5, 6, 7],
      [7, 5, 6],
    ])("%i/%i/%i", (v, p, k) => {
      expect(score(answers(v, p, k)).type).toEqual({ kind: "tridoshic" });
    });

    it.each([
      [7, 7, 4],
      [8, 5, 5],
      [4, 7, 7],
    ])("difference of exactly 3 is not Tridoshic (%i/%i/%i)", (v, p, k) => {
      expect(score(answers(v, p, k)).type.kind).not.toBe("tridoshic");
    });
  });

  describe("Dual: top two differ by 2 or less", () => {
    it("8/7/3 is Vata-Pitta", () => {
      expect(score(answers(8, 7, 3)).type).toEqual({
        kind: "dual",
        primary: "vata",
        secondary: "pitta",
      });
    });

    it("names the higher Dosha first", () => {
      expect(score(answers(3, 7, 8)).type).toEqual({
        kind: "dual",
        primary: "kapha",
        secondary: "pitta",
      });
    });

    it("difference of exactly 2 is Dual (9/7/2)", () => {
      expect(score(answers(2, 9, 7)).type).toEqual({
        kind: "dual",
        primary: "pitta",
        secondary: "kapha",
      });
    });

    it.each<[number, number, number, Dosha, Dosha]>([
      [7, 7, 4, "vata", "pitta"],
      [7, 4, 7, "vata", "kapha"],
      [4, 7, 7, "pitta", "kapha"],
      [9, 9, 0, "vata", "pitta"],
    ])("tie %i/%i/%i uses Vata, Pitta, Kapha order", (v, p, k, primary, secondary) => {
      expect(score(answers(v, p, k)).type).toEqual({ kind: "dual", primary, secondary });
    });
  });

  describe("Single", () => {
    it("difference of exactly 3 is Single (10/7/1)", () => {
      expect(score(answers(1, 10, 7)).type).toEqual({ kind: "single", primary: "pitta" });
    });

    it("12/4/2 is Vata", () => {
      expect(score(answers(12, 4, 2)).type).toEqual({ kind: "single", primary: "vata" });
    });

    it.each<[number, number, number, Dosha]>([
      [18, 0, 0, "vata"],
      [0, 18, 0, "pitta"],
      [0, 0, 18, "kapha"],
    ])("%i/%i/%i", (v, p, k, primary) => {
      const result = score(answers(v, p, k));
      expect(result.type).toEqual({ kind: "single", primary });
      expect(result.percentages[primary]).toBe(100);
    });
  });

  it("rejects an empty test", () => {
    expect(() => score([])).toThrow();
  });
});

describe("percentages", () => {
  it("matches the spec example 9/6/3 -> 50/33/17", () => {
    expect(score(answers(9, 6, 3)).percentages).toEqual({ vata: 50, pitta: 33, kapha: 17 });
  });

  it("6/6/6 rounds to 100 in total", () => {
    const p = score(answers(6, 6, 6)).percentages;
    expect(p.vata + p.pitta + p.kapha).toBe(100);
    expect(p).toEqual({ vata: 34, pitta: 33, kapha: 33 });
  });

  it("always adds up to 100 for every possible 18-answer result", () => {
    for (let v = 0; v <= 18; v++) {
      for (let p = 0; p <= 18 - v; p++) {
        const k = 18 - v - p;
        const pct = toPercentages({ vata: v, pitta: p, kapha: k }, 18);
        expect(pct.vata + pct.pitta + pct.kapha).toBe(100);
      }
    }
  });
});
