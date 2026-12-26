import { definePreview } from "@storybook/tanstack-react";
import { basePreview } from "../../../src/storybook/preview";
import "../src/styles/app.css";

export default definePreview({
  ...basePreview,
});
