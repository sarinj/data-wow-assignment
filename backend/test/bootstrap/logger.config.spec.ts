import { getLoggerLevels } from "../../src/bootstrap/logger.config"

describe("getLoggerLevels", () => {
  it("uses quieter production logger levels", () => {
    expect(getLoggerLevels("production")).toEqual(["error", "warn", "log"])
  })

  it("enables verbose logger levels outside production", () => {
    expect(getLoggerLevels("development")).toEqual([
      "error",
      "warn",
      "log",
      "debug",
      "verbose",
    ])
  })
})
