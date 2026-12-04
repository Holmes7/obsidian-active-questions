import moment from "moment";

/*
 * Runtime stub for the `obsidian` package, aliased by vitest.config.ts. The
 * real package ships only type declarations, so tests import this instead.
 * Extend it only when a test needs more of the API surface.
 */

export { moment };

/** Same cleanup the real API does: one style of slash, no loose ends. */
export function normalizePath(path: string): string {
  return path.replace(/([\\/])+/g, "/").replace(/(^\/|\/$)/g, "");
}

export class TFile {
  public path = "";
}

export class Notice {
  public message = "";
}
