import fs from "fs";
import path from "path";
import * as config from "./config";

const reportPath = path.resolve(config.rootDir, "report", "results.json");

type Env = {
  browser?: {
    name: string;
  };
  windowSize?: string;
};

const defaultEnv = {
  browser: {
    name: "chrome",
  },
  windowSize: "1200 * 800",
};

// TODO add code context
// nodejs callback to handle errors
function logError(error: any) {
  if (error) {
    console.error("error", error);
  }
}

function append(data: string) {
  fs.appendFile(reportPath, data, { encoding: "utf-8" }, logError);
}

export class Report {
  count = 0;

  constructor(private env: Env = defaultEnv) {
    fs.writeFileSync(reportPath, "[\n", { encoding: "utf-8" });
  }

  // TODO result type
  async log(result) {
    this.count += 1;
    const { test } = result;
    const diffFile = {
      Name: test.name,
      Value: config.diffPath(test),
    };
    const entry = {
      TestName: test.name,
      Environment: {
        Browser: this.env.browser.name,
        WindowSize: this.env.windowSize,
      },
      Artifacts: [
        {
          DiffFile: diffFile,
          StableFile: diffFile,
          TestingFile: diffFile,
        },
      ],
    };
    let data = "";
    if (this.count > 1) {
      data += ",\n";
    }
    data += "  " + JSON.stringify(entry);
    append(data);
  }

  async close() {
    append("\n]\n");
  }
}
