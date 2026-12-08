import { buildVisualRuntimeCss } from "@/lib/visual/visualRuntime";

export function VisualRuntimeStyleTag() {
  const css = buildVisualRuntimeCss();
  return <style id="delta-visual-runtime" dangerouslySetInnerHTML={{ __html: css }} />;
}
