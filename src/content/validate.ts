import { z } from "zod";
import { resultsSchema, siteSchema, testSchema, type TestId } from "./schema.ts";

export interface RawContent {
  teen: unknown;
  adult: unknown;
  results: unknown;
  site: unknown;
}

/** Validates all content files. Throws a readable error listing every problem. */
export function validateContent(raw: RawContent) {
  const problems: string[] = [];
  const check = <T extends z.ZodType>(file: string, schema: T, value: unknown) => {
    const parsed = schema.safeParse(value);
    if (!parsed.success) {
      for (const issue of parsed.error.issues) {
        problems.push(`content/${file}: ${issue.path.join(".") || "(root)"}: ${issue.message}`);
      }
      return undefined;
    }
    return parsed.data as z.infer<T>;
  };

  const teen = check("teen.json", testSchema, raw.teen);
  const adult = check("adult.json", testSchema, raw.adult);
  const results = check("results.json", resultsSchema, raw.results);
  const site = check("site.json", siteSchema, raw.site);

  const expectId = (file: string, id: TestId, actual?: TestId) => {
    if (actual && actual !== id) problems.push(`content/${file}: id must be "${id}"`);
  };
  expectId("teen.json", "teen", teen?.id);
  expectId("adult.json", "adult", adult?.id);

  if (problems.length > 0 || !teen || !adult || !results || !site) {
    throw new Error(`Invalid quiz content:\n  ${problems.join("\n  ")}`);
  }
  return { tests: { teen, adult }, results, site };
}

export type Content = ReturnType<typeof validateContent>;
