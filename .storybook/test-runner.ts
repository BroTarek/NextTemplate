import type { TestRunnerConfig } from "@storybook/test-runner";

// Every story is rendered and its play() function (interaction test) is run.
const config: TestRunnerConfig = {
  tags: { exclude: ["skip-test"] },
};

export default config;
