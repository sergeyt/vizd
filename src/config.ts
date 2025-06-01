import _ from "lodash";
import path from "path";
import { TestCase } from "./types";

require("dotenv").config({ path: path.resolve(__dirname, "../.env") });

const asBool = (s: string) => s === "1" || s === "true";

export const rootDir = path.resolve(__dirname, "..");
export const snapshotsBaseDir = path.resolve(rootDir, "report/snapshots");

export function snapshotsDir(test: TestCase, relative?: boolean) {
  const testPath = _.trimStart(test.name, "/");
  if (relative) {
    return "./snapshots/" + testPath;
  }
  return path.resolve(snapshotsBaseDir, testPath);
}

export function diffPath(test: TestCase) {
  return snapshotsDir(test, true) + "/snapshot-diff.png";
}

const localAddr = (port: number) => `http://localhost:${port}/`;

export type SiteConfig = {
  site: string;
  username: string;
  password: string;
  workspace: string;
};

function readConfig(prefix: "STABLE" | "TESTING"): SiteConfig {
  const get = (name: string) => {
    const key = `${prefix}_${name}`;
    return process.env[key];
  };
  return {
    site:
      get("SITE") || (prefix === "STABLE" ? localAddr(3000) : localAddr(3001)),
    username: get("USERNAME"),
    password: get("PASSWORD"),
    workspace: get("WORKSPACE"),
  };
}

const stable = readConfig("STABLE");
const testing = readConfig("TESTING");

console.log("stable", stable);
console.log("testing", testing);

const config = {
  verbose: process.env.VERBOSE || asBool(process.env.VERBOSE),
  stable,
  testing,
  current: stable,
};

export default config;
