# Active Questions

Rate your daily effort with the "active questions" idea from Marshall Goldsmith's book _Triggers_, inside your Obsidian daily notes.

Goldsmith's idea: passive questions ("Did I have a good day?") invite excuses. Active questions ("Did I do my best at exercise?") put you in charge, because you rate your effort, not your luck.

This plugin asks your questions every day. You answer with one click on a 1-10 scale. Each answer is saved in the frontmatter of your daily note. A heatmap shows the history of every question.

## Why you may like it

- One click per answer. No forms, no popups, no external service.
- Your answers are plain frontmatter in your own notes. Your data stays yours, and other tools can read it.
- The heatmap shows streaks, gaps and trends per question, with a color band and average for the days shown.
- It follows the core Daily notes plugin. Your folder and date format are prefilled from it.
- Works on desktop and mobile.

## Screenshots

The questions block and the heatmap in a daily note:

![Questions and heatmap blocks in a daily note](docs/screenshot-questions.png)

The settings tab:

![Active Questions settings](docs/screenshot-settings.png)

## Getting started

1. Enable the core Daily notes plugin.
2. Open Settings → Active Questions and add your questions, for example "Did I do my best at exercise?".
3. Paste these blocks into your daily note template:

The questions block:

````markdown
```daily-questions

```
````

The heatmap block:

````markdown
```daily-heatmap

```
````

Click a number and the plugin writes the score to the daily note's frontmatter under the question's id, for example `exercise: 7`.

## Where the blocks answer

A block inside a daily note answers for that note's date. A block in any other note answers for today. Put the heatmap on a dashboard note for a rolling view that always ends at today.

## Settings

- **Questions** — add, reorder, delete. Each question has an id, the frontmatter key. The id keeps its history stable when you reword the question. Change the id and the history starts fresh.
- **Heatmap length** — 14 to 100 days per row.
- **Daily note folder** and **Date format** — keep them in sync with the core Daily notes settings. They are prefilled from it.

## Compatibility

Obsidian 1.4.4 or later. Requires the core Daily notes plugin.

## License

MIT — see [LICENSE](LICENSE).
