import fs from "node:fs";
import { Linter } from "eslint";

const TARGETS = new Set(["player", "audio", "particles", "gameState", "wave"]);
const files = process.argv.slice(2);
if (!files.length) {
  console.error("kullanim: node rewrite_globals.mjs <dosya...>");
  process.exit(1);
}

function collect(text, filename) {
  const refs = [];
  const rule = {
    meta: { type: "problem", schema: [] },
    create(context) {
      return {
        "Program:exit"() {
          const scope = context.sourceCode.getScope(context.sourceCode.ast);
          for (const ref of scope.through) {
            if (TARGETS.has(ref.identifier.name)) refs.push(ref.identifier);
          }
        },
      };
    },
  };
  const linter = new Linter();
  linter.verify(
    text,
    {
      plugins: { z: { rules: { r: rule } } },
      languageOptions: { ecmaVersion: 2022, sourceType: "script" },
      rules: { "z/r": "error" },
    },
    { filename }
  );
  return refs;
}

for (const file of files) {
  const text = fs.readFileSync(file, "utf8");
  const refs = collect(text, file);
  const edits = [];
  const manual = [];

  for (const node of refs) {
    const parent = node.parent;
    const isAssignTarget =
      (parent && parent.type === "AssignmentExpression" && parent.left === node) ||
      (parent && parent.type === "UpdateExpression" && parent.argument === node);
    const isShorthand = parent && parent.type === "Property" && parent.shorthand && parent.value === node;

    if (isShorthand) {
      manual.push(`${node.loc.start.line}: ${node.name} <- object shorthand`);
      continue;
    }
    if (isAssignTarget) {
      manual.push(`${node.loc.start.line}: ${node.name} <- atama`);
      continue;
    }
    edits.push({ start: node.range[0], end: node.range[1], name: node.name });
  }

  edits.sort((a, b) => b.start - a.start);
  let out = text;
  for (const e of edits) {
    out = out.slice(0, e.start) + `dep('${e.name}')` + out.slice(e.end);
  }
  fs.writeFileSync(file, out, "utf8");
  console.log(`${file}: ${edits.length} okuma degistirildi, ${manual.length} manuel`);
  for (const m of manual) console.log("   ", m);
}
