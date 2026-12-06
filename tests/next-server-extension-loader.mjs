import { existsSync, statSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { resolve as resolvePath } from "node:path";
import ts from "typescript";
import { pathToFileURL } from "node:url";

const isFile = (filePath) => existsSync(filePath) && statSync(filePath).isFile();

export async function resolve(specifier, context, nextResolve) {
  if (specifier === "next/image") {
    return { shortCircuit: true, url: new URL("./next-image-stub.mjs", import.meta.url).href };
  }
  if (specifier === "next/link") {
    return { shortCircuit: true, url: new URL("./next-link-stub.mjs", import.meta.url).href };
  }
  if (specifier.startsWith("next/") && !specifier.endsWith(".js")) {
    return nextResolve(`${specifier}.js`, context);
  }

  if (specifier.startsWith("@/")) {
    const basePath = resolvePath(process.cwd(), specifier.slice(2));
    const candidates = [
      basePath,
      `${basePath}.ts`,
      `${basePath}.tsx`,
      `${basePath}.js`,
      `${basePath}.mjs`,
      resolvePath(basePath, "index.ts"),
      resolvePath(basePath, "index.tsx"),
      resolvePath(basePath, "index.js"),
    ];
    const target = candidates.find(isFile);
    if (target) {
      return nextResolve(pathToFileURL(target).href, context);
    }
  }

  if ((specifier.startsWith("./") || specifier.startsWith("../")) && context.parentURL) {
    const baseUrl = new URL(specifier, context.parentURL);
    if (!/\.[cm]?[jt]sx?$/.test(baseUrl.pathname)) {
      const basePath = resolvePath(baseUrl.pathname.slice(1));
      const candidates = [
        `${basePath}.ts`,
        `${basePath}.tsx`,
        `${basePath}.js`,
        `${basePath}.mjs`,
        resolvePath(basePath, "index.ts"),
        resolvePath(basePath, "index.tsx"),
        resolvePath(basePath, "index.js"),
      ];
      const target = candidates.find(isFile);
      if (target) {
        return { shortCircuit: true, url: pathToFileURL(target).href };
      }
    }
  }

  return nextResolve(specifier, context);
}

export async function load(url, context, nextLoad) {
  if (url.startsWith("file:") && (url.endsWith(".ts") || url.endsWith(".tsx"))) {
    const source = await readFile(new URL(url), "utf8");
    const output = ts.transpileModule(source, {
      compilerOptions: {
        jsx: ts.JsxEmit.ReactJSX,
        module: ts.ModuleKind.ESNext,
        target: ts.ScriptTarget.ES2022,
      },
      fileName: new URL(url).pathname,
    });

    return { format: "module", shortCircuit: true, source: output.outputText };
  }

  return nextLoad(url, context);
}
