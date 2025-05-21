import { diffImageToSnapshot } from "image-snapshot-diff";
import * as config from "./config";
import { TestCase } from "./types";

export default function diff(actual, expected, test: TestCase) {
  const snapshotsDir = config.snapshotsDir(test);
  return diffImageToSnapshot({
    receivedImageBuffer: actual,
    baselineImageBuffer: expected,
    snapshotIdentifier: "snapshot",
    snapshotsDir,
    diffDir: snapshotsDir,
    diffDirection: "vertical",
    failureThresholdType: "pixel",
    failureThreshold: 0,
  });
}
