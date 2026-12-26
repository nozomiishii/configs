// baseMain.stories の既定グロブ（src/**/*.stories.tsx）をそのまま動作確認するための非公開フィクスチャ（tsdown の配布対象外）
import preview from "../../.storybook/preview";

interface PreviewFixtureProps {
  accentColor: string;
  label: string;
  publishedDate: Date | number;
}

const PreviewFixture = ({ accentColor, label, publishedDate }: PreviewFixtureProps) => (
  <main style={{ fontFamily: "system-ui, sans-serif", padding: "24px" }}>
    <style>{".fixture-button:hover { opacity: 0.75; }"}</style>
    <h1>{label}</h1>
    <p>Current ISO time (MockDate): {new Date().toISOString()}</p>
    <p>Published date: {new Date(publishedDate).toISOString()}</p>
    <button
      className="fixture-button"
      style={{
        backgroundColor: accentColor,
        border: "none",
        borderRadius: "6px",
        color: "#ffffff",
        cursor: "pointer",
        padding: "8px 16px",
      }}
      type="button"
    >
      Action
    </button>
  </main>
);

const meta = preview.meta({
  args: {
    accentColor: "#1d4ed8",
    label: "Storybook Base Config",
    publishedDate: new Date("2000-01-01T00:00:00.000Z"),
  },
  component: PreviewFixture,
  tags: ["autodocs"],
  title: "Storybook/BaseConfig",
});

export const Default = meta.story();

export const HoverState = meta.story({
  parameters: {
    pseudo: {
      hover: true,
    },
  },
});
