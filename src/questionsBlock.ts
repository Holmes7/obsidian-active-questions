import { Notice, TFile } from "obsidian";
import type { App } from "obsidian";
import { scoreBand } from "./colors";
import { dailyNotePath, noteStem, parseNoteDate, todayDate } from "./dates";
import type { MomentDate } from "./dates";
import type { Question } from "./data";
import { readScore } from "./frontmatter";
import type { SettingsHost } from "./settings";

interface BlockTarget {
  date: MomentDate;
  file: TFile | null;
}

/**
 * The daily note the block answers for: the host note itself when it is a
 * daily note, otherwise the daily note for today.
 */
export function resolveTarget(app: App, host: SettingsHost, sourcePath: string): BlockTarget {
  const { dateFormat, dailyNoteFolder } = host.settings;
  const noteDate = parseNoteDate(noteStem(sourcePath), dateFormat);
  if (noteDate !== null) {
    const file = app.vault.getAbstractFileByPath(sourcePath);
    return { date: noteDate, file: file instanceof TFile ? file : null };
  }
  const date = todayDate();
  const path = dailyNotePath(dailyNoteFolder, date, dateFormat);
  const file = app.vault.getAbstractFileByPath(path);
  return { date, file: file instanceof TFile ? file : null };
}

function setActive(buttons: HTMLButtonElement[], score: number): void {
  buttons.forEach((button, index) => {
    button.classList.toggle("aq-active", index + 1 === score);
  });
}

function answerQuestion(
  host: SettingsHost,
  file: TFile,
  id: string,
  score: number,
  buttons: HTMLButtonElement[],
): void {
  void host.app.fileManager
    .processFrontMatter(file, (frontmatter) => {
      (frontmatter as Record<string, unknown>)[id] = score;
    })
    .then(() => {
      setActive(buttons, score);
    })
    .catch(() => {
      new Notice("Active Questions: could not save the score");
    });
}

function renderQuestionRow(list: HTMLElement, host: SettingsHost, target: BlockTarget, question: Question): void {
  const row = list.createEl("div", { cls: "aq-question" });
  row.createEl("div", { cls: "aq-question-text", text: question.text });
  const scores = row.createEl("div", { cls: "aq-scores" });
  const current = target.file === null ? null : readScore(host.app, target.file, question.id);
  const buttons: HTMLButtonElement[] = [];
  for (let score = 1; score <= 10; score += 1) {
    const band = String(scoreBand(score));
    const button = scores.createEl("button", {
      cls: `aq-score aq-band-${band}`,
      attr: { type: "button" },
    });
    button.textContent = String(score);
    button.disabled = target.file === null;
    if (current === score) button.addClass("aq-active");
    button.addEventListener("click", (event) => {
      event.preventDefault();
      if (target.file === null) return;
      answerQuestion(host, target.file, question.id, score, buttons);
    });
    buttons.push(button);
  }
}

/**
 * Render the ```daily-questions``` block: the day's questions with clickable
 * 1-10 score circles. Writes go to the frontmatter of the bound daily note.
 */
export function renderQuestionsBlock(el: HTMLElement, host: SettingsHost, sourcePath: string): void {
  el.addClass("aq-block");
  el.empty();
  const questions = host.settings.questions;
  if (questions.length === 0) {
    el.createEl("p", {
      cls: "aq-block-empty",
      text: "No questions configured. Add some in Settings \u2192 Active Questions.",
    });
    return;
  }
  const target = resolveTarget(host.app, host, sourcePath);
  el.createSpan({ cls: "aq-block-date", text: target.date.format(host.settings.dateFormat) });
  if (target.file === null) {
    el.createEl("p", {
      cls: "aq-block-empty",
      text: `The daily note for ${target.date.format(host.settings.dateFormat)} does not exist yet. Create it first, then answer here.`,
    });
  }
  const list = el.createEl("div", { cls: "aq-questions" });
  for (const question of questions) {
    renderQuestionRow(list, host, target, question);
  }
}
