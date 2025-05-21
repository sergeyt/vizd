import os from "os";
import _ from "lodash";
import playwright from "playwright";
import { Report } from "./report";
import { runTest } from "./runner";
import log from "./logger";
import config from "./config";
import { RegieApp } from "./apps/regie";

const asBool = (s: string) => s === "1" || s === "true";

const KNOWN_BROWSERS = { chromium: 1, firefox: 1, webkit: 1 };
const DEFAULT_BROWSERS = "chromium";

let argv: any;

async function main() {
  const app = new RegieApp();
  const testCases = await app.getTestCases();

  // TODO cli arg
  const headless = asBool(process.env.HEADLESS);

  const browserNames = (argv["browsers"] || DEFAULT_BROWSERS)
    .split(/,/g)
    .map((x) => x.trim())
    .filter((x) => !!x);
  for (const browserName of browserNames) {
    if (!KNOWN_BROWSERS[browserName]) {
      log.fatal({ browser: browserName }, "bad browser");
      process.exit(-1);
    }
  }

  // await prepareStorageState();

  for (const browserName of browserNames) {
    const browser = await playwright[browserName].launch({ headless });
    const context = await browser.newContext({
      // storageState: config.state.path,
    });

    let passed = 0;
    let failed = 0;
    let skipped = 0;

    const report = new Report({
      browser: {
        name: browserName,
      },
    });

    const chunkSize = +(process.env.CHUNK_SIZE || os.cpus().length);
    for (const chunk of _.chunk(testCases, chunkSize)) {
      const results = await Promise.all(
        chunk.map((test) => runTest(app, context, test))
      );
      for (const result of results) {
        if (result.skip) {
          skipped += 1;
        } else {
          passed += result.pass ? 1 : 0;
          failed += !result.pass ? 0 : 1;
          if (!result.pass) {
            report.log(result);
          }
        }
      }
    }

    await browser.close();
    await report.close();

    const total = passed + failed + skipped;
    log.info(
      `passed: ${passed}, failed: ${failed}, skipped: ${skipped}, total: ${total}`
    );
  }
}

const yargs = require("yargs");
argv = yargs
  .command("$0", "find visual regressions", main)
  .command("ls", "list test cases", async () => {
    const app = new RegieApp();
    const testCases = await app.getTestCases();
    for (const d of testCases) {
      console.log(d.name);
    }
  })
  .demandCommand(1)
  .help().argv;
