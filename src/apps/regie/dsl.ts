import _ from "lodash";
import { Page as BrowserPage } from "playwright";
import { Page, ActionContext } from "../../types";

type ClickAction = {
  type: "click";
  target: string;
};

type TypeAction = {
  type: "type";
  target: string;
  value: string;
};

export type Action = ClickAction | TypeAction;

class RegieAppContext implements ActionContext {
  _actions: Action[] = [];

  constructor(public page: BrowserPage) {}

  click(target: string): void {
    this._actions.push({ type: "click", target });
  }
}

type MatcherFn = (demo: Page) => boolean;
type Matcher = string | RegExp | MatcherFn;
type RecorderFn = (x: ActionContext) => void;

type Entry = {
  matcher: Matcher;
  name: string;
  actions: Action[];
};

function matchPage(matcher: Matcher, page: Page): boolean {
  if (_.isString(matcher)) {
    return (
      page.path.toLowerCase().includes(matcher) ||
      page.name.toLowerCase().includes(matcher)
    );
  }
  if (_.isRegExp(matcher)) {
    return matcher.test(page.path) || matcher.test(page.name);
  }
  return matcher(page);
}

export async function executeAction(page: BrowserPage, action: Action) {
  switch (action.type) {
    case "click": {
      const elem = await page.$(action.target);
      if (!elem) {
        throw new Error(`cant find ${action.target}`);
      }
      await elem.click();
      break;
    }
    case "type": {
      const elem = await page.$(action.target);
      if (!elem) {
        throw new Error(`cant find ${action.target}`);
      }
      await elem.type(action.value);
      break;
    }
  }
}

export async function executeActions(page: BrowserPage, data: Action[]) {
  for (const a of data) {
    await executeAction(page, a);
  }
}

class Actions {
  name: string;
  actions: Action[];

  constructor(name: string, actions: Action[]) {
    this.name = name;
    this.actions = actions;
  }

  async play(page: BrowserPage) {
    for (const action of this.actions) {
      await executeAction(page, action);
    }
  }
}

class ActionRuntime {
  entries: Entry[] = [];
  matcher: Matcher;

  match(demo: Page): Actions[] {
    return this.entries
      .filter((t) => matchPage(t.matcher, demo))
      .map((t) => new Actions(t.name, t.actions));
  }
}

export let currentPage: BrowserPage;
export const actions = new ActionRuntime();

export function describe(matcher: Matcher, defineCases: () => void) {
  if (_.isString(matcher)) {
    matcher = matcher.toLowerCase();
  }
  actions.matcher = matcher;
  defineCases();
}

export function it(name: string, recorder: RecorderFn) {
  if (!actions.matcher) {
    actions.matcher = () => true;
  }
  const x = new RegieAppContext(currentPage);
  recorder(x);
  actions.entries.push({ matcher: actions.matcher, name, actions: x._actions });
}
