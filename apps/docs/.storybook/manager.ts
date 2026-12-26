import { addons } from "storybook/manager-api";
import { create } from "storybook/theming";
import { baseManagerConfig, baseManagerTheme } from "../../../src/storybook/manager";

addons.setConfig({
  ...baseManagerConfig,
  theme: create({
    ...baseManagerTheme,
    brandTitle: "@nozomiishii/config docs",
  }),
});
