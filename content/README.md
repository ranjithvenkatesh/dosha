# Quiz content

All text in the quiz lives in these JSON files, so it can be changed without touching code. The build checks every file against the schema in `src/content/schema.ts` and fails with a list of problems if anything is wrong. Run `npm run build` or `npm test` after editing.

| File           | What it holds                                                   |
| -------------- | --------------------------------------------------------------- |
| `teen.json`    | The Teen test (ages 13 to 17).                                  |
| `adult.json`   | The Adult test (18+).                                           |
| `results.json` | Everything on the result page.                                  |
| `site.json`    | Welcome screen, test choice screen and the footer privacy note. |

## Tests (`teen.json`, `adult.json`)

```json
{
  "id": "teen",
  "name": "Teen test",
  "questions": [
    {
      "title": "How does your skin feel most of the time?",
      "context": "Think about a normal week, not a day after sport or a cold, windy trip.",
      "answers": [
        { "text": "Dry, and it gets rough or flaky in winter", "dosha": "vata" },
        { "text": "Warm, and it gets red, spotty or sunburnt fast", "dosha": "pitta" },
        { "text": "Cool to touch, and my lips crack easily", "dosha": "vata" },
        { "text": "Soft and smooth, and a bit oily", "dosha": "kapha" }
      ]
    }
  ]
}
```

- `title` is the question, shown as the heading.
- `context` is a short hint shown under it, telling people what situation to think of.
- `answers` holds four answers, each with its `text` and the `dosha` it scores for.

Rules the build enforces:

- Exactly 18 questions per test.
- Each question has exactly four answers. Every Dosha (`vata`, `pitta`, `kapha`) has at least one, so one Dosha has two. That stops people from matching answers to Doshas one-to-one.
- Across a test, each Dosha has the second answer in exactly 6 questions, so no Dosha gets an edge.
- No text may be empty.
- `id` must be `teen` in `teen.json` and `adult` in `adult.json`.

The Dosha keys are never shown to users, and the four answers appear in a random order on every run. Write the two answers that share a Dosha about different things (for example, dry skin and cracked lips), not as two wordings of the same idea.

The Teen test leaves out questions about weight or body build on purpose. A unit test checks for this.

## Result page (`results.json`)

| Key                                       | Result block                                                                                                                                                                                |
| ----------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `intro`                                   | 5.1 What are Doshas? The paragraph and the table (elements, in balance, out of balance) for each Dosha.                                                                                     |
| `yourDosha`                               | 5.2 headlines. `{primary}` and `{secondary}` are replaced with Dosha names.                                                                                                                 |
| `descriptions.teen`, `descriptions.adult` | 5.2 descriptions for `vata`, `pitta`, `kapha` and `tridoshic`.                                                                                                                              |
| `advice`                                  | 5.3 Food and habits: a block per Dosha plus `tridoshic`, each with `title`, `favour`, `reduce`, `habits` and `teenTips` (shown on the Teen test only), and `dualSeasonLine` for dual types. |
| `disclaimer`                              | 5.4 `all` is always shown; `teen` is added on the Teen test.                                                                                                                                |
| `share.text`                              | The text shared with the quiz link. `{type}` is replaced with the result type, such as "Vata-Pitta".                                                                                        |

Teen-facing text is checked by a reading-level test (`tests/unit/readability.test.ts`), which fails above roughly a 12-year-old level.
