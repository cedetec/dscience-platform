import Bubble from "./MessageBubble";
import { render, screen } from "@testing-library/react";

const originalSetting = process.env.REACT_APP_SHOW_RAG_SOURCES;
const originalMode = process.env.NODE_ENV;

afterEach(() => {
  process.env.NODE_ENV = originalMode;
  if (originalSetting === undefined) delete process.env.REACT_APP_SHOW_RAG_SOURCES;
  else process.env.REACT_APP_SHOW_RAG_SOURCES = originalSetting;
});

test.each([
  ["production", undefined, false],
  ["development", undefined, true],
  ["production", "true", true],
  ["development", "false", false],
])("fuentes del chat en %s con ajuste %s", (mode, setting, visible) => {
  process.env.NODE_ENV = mode;
  if (setting === undefined) delete process.env.REACT_APP_SHOW_RAG_SOURCES;
  else process.env.REACT_APP_SHOW_RAG_SOURCES = setting;
  const { container } = render(<Bubble role="assistant" content="Abre **Ingesta**. [U06.00] [U06.02]"
    retrieval="reused" sources={[{ id: "U06.00", title: "Carga", excerpt: "Selecciona el archivo" }]} />);
  expect(screen.getByText("Ingesta")).toBeVisible();
  expect(Boolean(container.querySelector("details"))).toBe(visible);
  expect(container.textContent.includes("[U06.02]")).toBe(visible);
  expect(container.textContent.includes("Fuentes del turno anterior")).toBe(visible);
});
