import preview from "../../.storybook/preview";
import { NotFound } from "./not-found";

const meta = preview.meta({
  component: NotFound,
  tags: ["autodocs"],
  title: "Components/NotFound",
});

export const Default = meta.story();
