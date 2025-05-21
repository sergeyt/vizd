import _ from "lodash";
import path from "path";
import { TestCase } from "./types";

const asBool = (s: string) => s === "1" || s === "true";

export const rootDir = path.resolve(__dirname, "..");
export const snapshotsBaseDir = path.resolve(rootDir, "report/snapshots");

require("dotenv").config({
  path: path.resolve(rootDir, ".env.port"),
});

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

const port = (num: number) => `http://localhost:${num}/`;

export type SiteConfig = {
  site: string;
  username: string;
  password: string;
  workspace: string;
};

function readConfig(prefix: "STABLE" | "TESTING"): SiteConfig {
  const get = (name: string) => process.env[`${prefix}_${name}`];
  return {
    site: get("SITE") || prefix === "STABLE" ? port(3000) : port(3001),
    username: get("USERNAME"),
    password: get("PASSWORD"),
    workspace: get("WORKSPACE"),
  };
}

const stable = readConfig("STABLE");
const testing = readConfig("TESTING");

const config = {
  verbose: process.env.VERBOSE || asBool(process.env.VERBOSE),
  stable,
  testing,
  current: stable,
};

export default config;
