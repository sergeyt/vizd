import { Page as BrowserPage } from "playwright";

export type Page = {
  name: string;
  path: string;
};

export type TestCase = {
  page: Page;
  name: string; // full name for report
  actions?: {
    // for reporting
    name: string;
    run(page: BrowserPage): Promise<void>;
  };
};

// interactivity api
export interface ActionContext {
  page: BrowserPage;
  // clicks by given selector
  click(target: string): void;
}

export interface App {
  readonly name: string;
  getTestCases(): Promise<TestCase[]>;
  loginIfNeeded(page: BrowserPage): Promise<void>;
}
