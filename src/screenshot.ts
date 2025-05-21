import { Page as BrowserPage } from "playwright-core";
import { TestCase, App } from "./types";
import { waitApp } from "./wait";
import log from "./logger";

export async function screenshot(
  app: App,
  page: BrowserPage,
  url: string,
  test: TestCase
) {
  await page.goto(url);

  let result = await waitApp(page);

  if (result === "timeout") {
    await app.loginIfNeeded(page);
    result = await waitApp(page);
  }

  if (result === "timeout") {
    log.warn(`TIMEOUT: ${url}`);
    return undefined;
  }

  if (!result) {
    log.warn(`FIXME: ${url}`);
    return undefined;
  }

  if (test.actions) {
    await test.actions.run(page);
  }

  return await page.screenshot();
}
