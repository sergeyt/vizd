import { Page as BrowserPage } from "playwright-core";
import { TestCase, App } from "./types";
import { waitApp } from "./wait";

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
    // TODO should we fail here?
    console.warn(`TIMEOUT: ${url}`);
    return undefined;
  }

  if (!result) {
    // TODO should we fail here?
    console.warn(`FIXME: ${url}`);
    return undefined;
  }

  if (test.actions) {
    await test.actions.run(page);
  }

  return await page.screenshot();
}
