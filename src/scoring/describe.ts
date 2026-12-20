import { DOSHA_NAMES, type Dosha } from "../content/schema";
import type { DoshaType } from "./score";

/** Short name of a result type: "Pitta", "Vata-Pitta" or "Tridoshic". */
export function typeName(type: DoshaType): string {
  switch (type.kind) {
    case "single":
      return DOSHA_NAMES[type.primary];
    case "dual":
      return `${DOSHA_NAMES[type.primary]}-${DOSHA_NAMES[type.secondary]}`;
    case "tridoshic":
      return "Tridoshic";
  }
}

/** The Doshas whose description and advice blocks to show, or "tridoshic". */
export function shownDoshas(type: DoshaType): Dosha[] | "tridoshic" {
  switch (type.kind) {
    case "single":
      return [type.primary];
    case "dual":
      return [type.primary, type.secondary];
    case "tridoshic":
      return "tridoshic";
  }
}

/** Fills {placeholders} in a content template. */
export function fill(template: string, values: Record<string, string>): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) => values[key] ?? match);
}
