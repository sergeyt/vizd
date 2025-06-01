import { BrowserContext, Page as BrowserPage } from "playwright";
import { test as base, expect } from "@playwright/test";
import urlJoin from "url-join";
import { App, TestCase } from "./types";
import { screenshot } from "./screenshot";
import diff from "./diff";
import config, { SiteConfig } from "./config";
import { Report } from "./report";
import { loginIfNeeded } from "./apps/regie/login";

type CustomContext = {
  siteConfig: SiteConfig;
};

const test = base.extend<CustomContext>({
  siteConfig: async ({}, use, testInfo) => {
    await use(config.testing);
  },
});

export async function runTest(
  app: App,
  context: BrowserContext,
  test: TestCase,
  report: Report,
) {
  const page = await context.newPage();
  config.current = config.testing;
  await loginIfNeeded(page);
  // await executeTest(app, page, test, report);
  await page.close({ runBeforeUnload: true });
}

async function executeTest(
  app: App,
  page: BrowserPage,
  testCase: TestCase,
  report: Report,
) {
  test.describe(testCase.name, async () => {
    async function take(conf: SiteConfig) {
      // TODO set current to page context
      config.current = conf;
      const url = urlJoin(conf.site, testCase.page.path);
      const image = await screenshot(app, page, url, testCase);
      return { url, image };
    }

    // TODO can it run in parallel?
    const actual = await take(config.testing);
    if (!actual) {
      // TODO warn about that or fail?
      return;
    }

    const expected = await take(config.stable);
    if (!expected) {
      // TODO warn about that or fail?
      return;
    }

    const result = diff(actual.image, expected.image, testCase);
    result.test = testCase;
    expect(result.pass).toBeTruthy(`${testCase.name} failed`);

    report.log(result);
    return result;
  });
}
