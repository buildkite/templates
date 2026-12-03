import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync, mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { spawnSync } from "node:child_process";
import { parse } from "yaml";

const pipeline = parse(
  readFileSync(new URL("./pipeline.yaml", import.meta.url), "utf8")
);
function enabled(expression: string, branch: string, requested?: string) {
  return Function(
    "build",
    `return (${expression})`
  )({
    branch,
    env: (name: string) =>
      name === "PUBLISH_TEMPLATES" ? (requested ?? "") : ""
  });
}
test("main documentation merges cannot generate images, publish records, or trigger publication builds", () => {
  for (const step of pipeline.steps.filter(
    (s: any) => ["generate_images", "publish"].includes(s.key) || s.trigger
  )) {
    assert.equal(enabled(step.if, "main"), false, step.key || step.trigger);
    assert.equal(enabled(step.if, "main", "false"), false);
    assert.equal(enabled(step.if, "main", "true"), true);
    assert.equal(enabled(step.if, "feature", "true"), false);
  }
});
test("normal npm publication commands make no requests that could overwrite live YAML", () => {
  const dir = mkdtempSync(join(tmpdir(), "template-publication-"));
  try {
    const trap = join(dir, "network-trap.mjs");
    writeFileSync(
      trap,
      'globalThis.fetch = () => { throw new Error("Unexpected network request during documentation publication") };'
    );
    const pkg = JSON.parse(
      readFileSync(new URL("../package.json", import.meta.url), "utf8")
    );
    for (const script of ["publishContent", "publishCategories"]) {
      const args = pkg.scripts[script].split(" ");
      const result = spawnSync(
        process.execPath,
        [
          "--import",
          resolve("node_modules/tsx/dist/loader.mjs"),
          "--import",
          trap,
          ...args.slice(1)
        ],
        {
          cwd: resolve("."),
          encoding: "utf8",
          env: {
            ...process.env,
            BUILDKITE_BRANCH: "main",
            PUBLISH_TEMPLATES: "",
            DATO_API_TOKEN: "must-not-be-used"
          }
        }
      );
      assert.equal(result.status, 0, result.stderr);
      assert.match(result.stdout, /Publication skipped/);
    }
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

import {
  publicationRequested,
  assertPublicationRequested
} from "./lib/publication-policy.ts";
test("full publication requires an exact opt-in on main, including direct publishers", () => {
  for (const env of [
    {},
    { BUILDKITE_BRANCH: "main" },
    { BUILDKITE_BRANCH: "main", PUBLISH_TEMPLATES: "1" },
    { BUILDKITE_BRANCH: "feature", PUBLISH_TEMPLATES: "true" }
  ]) {
    assert.equal(publicationRequested(env), false);
    assert.throws(
      () => assertPublicationRequested(env),
      /requires a main build/
    );
  }
  assert.equal(
    publicationRequested({
      BUILDKITE_BRANCH: "main",
      PUBLISH_TEMPLATES: "true"
    }),
    true
  );
  for (const name of ["publishContent.ts", "publishCategories.ts"]) {
    const source = readFileSync(new URL(name, import.meta.url), "utf8");
    assert.ok(
      source.indexOf("assertPublicationRequested(process.env)") <
        source.indexOf("const client = buildClient")
    );
  }
});

test("publication containers receive the explicit authorization and branch", () => {
  const publish = pipeline.steps.find((step: any) => step.key === "publish");
  for (const step of publish.steps) {
    const docker = step.plugins
      .flatMap((plugin: any) => Object.entries(plugin))
      .find(([key]: any) => key.startsWith("docker#"))[1];
    assert.ok(docker.environment.includes("BUILDKITE_BRANCH"));
    assert.ok(docker.environment.includes("PUBLISH_TEMPLATES"));
  }
});
