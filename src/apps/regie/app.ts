import { Page } from "playwright";
import { App } from "../../types";
import { getTestCases } from "./data";
import { loginIfNeeded } from "./login";

export class RegieApp implements App {
  readonly name: string = "regie";

  getTestCases() {
    return getTestCases();
  }

  loginIfNeeded(page: Page) {
    return loginIfNeeded(page);
  }

  //
}
