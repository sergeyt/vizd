import os from "os";
import _ from "lodash";
import playwright from "playwright";
import bluebird from "bluebird";
import { Report } from "./report";
import { runTest } from "./runner";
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
      console.error("bad browser");
      process.exit(-1);
    }
  }

  // await prepareStorageState();

  for (const browserName of browserNames) {
    const browser = await playwright[browserName].launch({ headless });
    const context = await browser.newContext({
      // storageState: config.state.path,
    });

    const report = new Report({
      browser: {
        name: browserName,
      },
    });

    const chunkSize = +(process.env.CHUNK_SIZE || os.cpus().length);
    const chunks = _.chunk(testCases, chunkSize);

    // TODO control concurrency via args
    await bluebird.map(
      chunks,
      async (chunk) => {
        await bluebird.map(
          chunk,
          (test) => runTest(app, context, test, report),
          {
            concurrency: 2,
          },
        );
      },
      { concurrency: 2 },
    );

    await browser.close();
    await report.close();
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
