import _ from "lodash";
import { Page } from "playwright";
import { getClassList } from "./utils";
import log from "./logger";

const waitOptions: any = { state: "visible", timeout: 5000 };

function isTimeout(err) {
  return _.isObject(err) && (err as any).name === "TimeoutError";
}

function logError(error) {
  if (isTimeout(error)) {
    log.warn("playwright timeout");
  } else {
    log.error({ error }, "playwright error");
  }
}

async function waitImages(page) {
  return await page.evaluateHandle(function checkImagesLoaded() {
    var list = document.querySelectorAll("img");
    var images = [].slice.call(list);

    function complete() {
      for (var i = 0; i < images.length; i++) {
        var img = images[i];
        if (img.complete) {
          images.splice(i, 1);
          i--;
        }
      }
      return images.length === 0;
    }

    return new Promise(function (resolve) {
      if (complete()) {
        resolve(true);
        return;
      }
      var intervalId = setInterval(function () {
        if (complete()) {
          clearInterval(intervalId);
          resolve(true);
        }
      }, 5);
    });
  });
}

async function parentNode(elem) {
  return (await elem.evaluateHandle((node) => node.parentNode)).asElement();
}

async function waitContent(elem) {
  try {
    const classList = await getClassList(elem);
    if (classList.has("wj-flexchart")) {
      await elem.waitForSelector("svg", waitOptions);
    } else {
      // wait any part of control
      await elem.waitForSelector("[wj-part]", waitOptions);
    }
    return true;
  } catch (err) {
    if (isTimeout(err)) {
      return "timeout";
    }
    logError(err);
    return false;
  }
}

async function waitNoMutations(page) {
  return await page.evaluateHandle(function () {
    var list = document.querySelectorAll(".wj-control");
    var elements = [].slice.call(list);
    var config = { attributes: true, childList: true, subtree: true };
    var mutations = 5;

    var observer = new MutationObserver(function () {
      mutations += 1;
    });
    elements.forEach(function (target) {
      observer.observe(target, config);
    });

    var mutId = setInterval(function () {
      mutations -= 1;
      if (mutations <= 0) {
        clearInterval(mutId);
      }
    }, 5);

    function complete() {
      return mutations <= 0;
    }

    return new Promise(function (resolve) {
      if (complete()) {
        resolve(true);
        return;
      }
      var count = 0;
      var completeId = setInterval(function () {
        if (count >= 1000) {
          clearInterval(completeId);
          observer.disconnect();
          resolve("timeout");
          return;
        }
        if (complete()) {
          clearInterval(completeId);
          observer.disconnect();
          resolve(true);
          return;
        }
        count += 1;
      }, 5);
    });
  });
}

export async function waitApp(page: Page) {
  try {
    await page.waitForSelector("#root", waitOptions);
    await waitImages(page);
    // if ((await waitNoMutations(page)) === "timeout") {
    //   return "timeout";
    // }
    return true;
  } catch (err) {
    if (isTimeout(err)) {
      return "timeout";
    }
    logError(err);
    return false;
  }
}
