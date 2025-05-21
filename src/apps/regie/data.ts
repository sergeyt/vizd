import { getPages } from "./nav";
import { TestCase } from "../../types";
import { actions } from "./dsl";

export async function getTestCases() {
  // TODO add CLI arg to filter pages
  const pages = await getPages();

  const result: TestCase[] = [];
  for (const page of pages) {
    result.push({ page: page, name: page.path });
    // for (const a of actions.match(page)) {
    //   result.push({ page, actions: a, name: page.path + "/" + a.name });
    // }
  }

  return result;
}
