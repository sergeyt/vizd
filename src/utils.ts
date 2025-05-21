import _ from "lodash";
import { ElementHandle } from "playwright";

export function joinPath(a, b) {
  return [a, b]
    .map((t) => _.trim(t))
    .filter((t) => !!t)
    .map((t) => (t !== "/" ? _.trimEnd(t, "/") : t))
    .join("/");
}

export async function getClassList(elem: ElementHandle) {
  const val = await elem?.getAttribute("class");
  return new Set(
    (val || "")
      .split(/\s/)
      .map((s) => s.trim())
      .filter((s) => !!s)
  );
}

export async function hasClass(elem, className) {
  const set = await getClassList(elem);
  return set.has(className);
}
