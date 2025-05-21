import _ from "lodash";
import { Page } from "playwright";
import config from "../../config";
import { Action, executeActions } from "./dsl";

export async function loginIfNeeded(page: Page) {
  try {
    await page.waitForSelector("#username", { timeout: 1000 });
  } catch (err) {
    // no username input, skip this step
    return;
  }
  await login(page);

  if (_.startsWith(await page.url(), "https://unified")) {
    // TODO we need to start adding automation-id to the DOM
    await page.click(".col:first-child button");
  }
}

async function login(page: Page) {
  const actions: Action[] = [
    {
      type: "type",
      target: "#username",
      // TODO for different sites it can be different user/password
      value: config.current.username,
    },
    {
      type: "type",
      target: "#password",
      value: config.current.password,
    },
    {
      type: "click",
      target: `button[type="submit"]`,
    },
  ];
  await executeActions(page, actions);
}
