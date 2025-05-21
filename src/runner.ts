import {BrowserContext, Page as BrowserPage} from "playwright";
import urlJoin from "url-join";
import {App, TestCase} from "./types";
import {screenshot} from "./screenshot";
import diff from "./diff";
import log from "./logger";
import config, {SiteConfig} from "./config";

export async function runTest(
  app: App,
  context: BrowserContext,
  test: TestCase
) {
  const page = await context.newPage();
  const result = await executeTest(app, page, test);
  await page.close({ runBeforeUnload: true });
  return result;
}

async function executeTest(app: App, page: BrowserPage, test: TestCase) {
  if (config.verbose) {
    log.debug(`checking ${test.name}`);
  }

  async function take(conf: SiteConfig) {
    // TODO set current to page context
    config.current = conf;
    const url = urlJoin(conf.site, test.page.path);
    const image = await screenshot(app, page, url, test);
    return { url, image };
  }

  // TODO can it run in parallel?
  const actual = await take(config.testing);
  if (!actual) {
    return { skip: true };
  }


  const expected = await take(config.stable);
  if (!expected) {
    log.error({ page: test.page }, `cannot take baseline snapshot for`);
    return { skip: true };
  }

  const result = diff(actual.image, expected.image, test);
  result.test = test;
  if (!result.pass) {
    log.info({ url: actual.url }, `FAIL`);
  }

  // TODO run interactive test cases

  return result;
}
