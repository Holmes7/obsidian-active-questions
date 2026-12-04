import { Plugin } from "obsidian";

export default class ActiveQuestionsPlugin extends Plugin {
  public override onload(): void {
    console.log("Active Questions loaded");
  }
}
