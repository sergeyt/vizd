import pino from "pino";

const logger = pino({
  name: "vizdif",
  level: "debug",
});

export default logger;
