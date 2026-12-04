/**
 * Confere se as peças do fluxo de commits e releases continuam coerentes.
 *
 *   npm run release:check    → todas as verificações
 *   npm run changelog:check  → só o git-cliff (cliff.toml válido e renderizando)
 *
 * Release Please é dono da versão e do CHANGELOG.md; o git-cliff só complementa.
 * Este script falha se alguma configuração fizer as duas ferramentas disputarem o mesmo arquivo.
 */
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

const root = resolve(import.meta.dirname, "..");
const read = (file) => readFileSync(resolve(root, file), "utf8");
const readJson = (file) => JSON.parse(read(file));

const failures = [];
const check = (ok, message) => {
  console.log(`${ok ? "✔" : "✘"} ${message}`);
  if (!ok) failures.push(message);
};

/** Executa o git-cliff pelo launcher JS do pacote (funciona em qualquer sistema). */
function cliff(...args) {
  const cli = resolve(root, "node_modules/git-cliff/lib/cli/cli.js");
  return spawnSync(process.execPath, [cli, ...args], {
    cwd: root,
    encoding: "utf8",
  });
}

function checkChangelog() {
  check(existsSync(resolve(root, "cliff.toml")), "cliff.toml existe");
  for (const [label, args] of [
    ["última versão (--latest)", ["--latest"]],
    ["alterações não lançadas (--unreleased)", ["--unreleased"]],
  ]) {
    const result = cliff(...args);
    const ok = result.status === 0 && /^## /m.test(result.stdout);
    check(ok, `git-cliff renderiza ${label}`);
    if (!ok) console.error(result.stderr || result.stdout);
  }
}

async function checkRelease() {
  const pkg = readJson("package.json");
  const manifest = readJson(".release-please-manifest.json");
  const config = readJson("release-please-config.json");
  const rootPackage = config.packages?.["."];

  check(
    rootPackage !== undefined,
    'release-please-config.json define o pacote raiz (".")',
  );
  check(
    config["release-type"] === "node",
    "release-type é node (atualiza package.json e lock)",
  );
  check(
    config["include-v-in-tag"] === true,
    "tags no formato vX.Y.Z (include-v-in-tag)",
  );
  check(
    manifest["."] === pkg.version,
    `versão do manifesto (${manifest["."]}) igual à do package.json (${pkg.version})`,
  );
  check(
    /^\d+\.\d+\.\d+$/.test(pkg.version),
    "versão do package.json segue SemVer X.Y.Z",
  );

  // Uma única fonte de CHANGELOG.md: o git-cliff não pode escrever onde o Release Please escreve.
  const changelogPath = config["changelog-path"] ?? "CHANGELOG.md";
  const cliffOutputs = Object.values(pkg.scripts ?? {})
    .filter((script) => script.includes("git-cliff"))
    .flatMap((script) =>
      [...script.matchAll(/(?:--output|-o)[ =]+(\S+)/g)].map((m) => m[1]),
    );
  check(
    !cliffOutputs.includes(changelogPath),
    `git-cliff não escreve em ${changelogPath} (arquivo do Release Please)`,
  );

  // O título do PR de release vira commit na main: precisa passar no Commitlint.
  const { default: commitlint } = await import(
    pathToFileURL(resolve(root, "commitlint.config.js"))
  );
  const titleScope = /^chore\((\w+)\):/.exec(
    config["pull-request-title-pattern"] ?? "",
  )?.[1];
  const scopes = commitlint.rules["scope-enum"][2];
  check(
    titleScope !== undefined && scopes.includes(titleScope),
    `título do PR de release usa escopo permitido pelo Commitlint (${titleScope})`,
  );

  const workflow = existsSync(
    resolve(root, ".github/workflows/release-please.yml"),
  )
    ? read(".github/workflows/release-please.yml")
    : "";
  check(
    workflow.includes("googleapis/release-please-action@"),
    "workflow release-please.yml existe",
  );
  check(
    /googleapis\/release-please-action@[0-9a-f]{40}/.test(workflow),
    "action do Release Please fixada por SHA completo",
  );
  check(
    existsSync(resolve(root, ".husky/commit-msg")),
    "hook .husky/commit-msg existe",
  );
}

const onlyChangelog = process.argv.includes("--changelog");
if (!onlyChangelog) await checkRelease();
checkChangelog();

if (failures.length > 0) {
  console.error(`\n${failures.length} verificação(ões) falharam.`);
  process.exit(1);
}
console.log("\nTudo certo.");
