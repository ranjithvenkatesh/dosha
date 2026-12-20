import adult from "../../content/adult.json";
import results from "../../content/results.json";
import site from "../../content/site.json";
import teen from "../../content/teen.json";
import { validateContent } from "./validate";

/** All quiz content, validated. Content files live in /content and are checked at build time. */
export const content = validateContent({ teen, adult, results, site });
