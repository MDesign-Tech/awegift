import fs from "node:fs";
import path from "node:path";
import ts from "typescript";

const root = process.cwd();
const localeCodes = ["en", "fr", "rw"] as const;
const messagesDirectory = path.join(root, "messages");
const sourceDirectory = path.join(root, "src");
const categoryKeys = [
  "packaging",
  "invitations",
  "signage",
  "awards",
  "corporateGifts",
  "promotionalMaterials",
  "customGifts",
  "wallArt",
  "uncategorized",
];

type JsonRecord = Record<string, unknown>;

function readDictionary(locale: string): JsonRecord {
  return JSON.parse(
    fs.readFileSync(path.join(messagesDirectory, `${locale}.json`), "utf8"),
  ) as JsonRecord;
}

function flattenKeys(
  value: JsonRecord,
  prefix = "",
  result = new Set<string>(),
): Set<string> {
  for (const [key, child] of Object.entries(value)) {
    const fullKey = prefix ? `${prefix}.${key}` : key;
    if (typeof child === "object" && child !== null && !Array.isArray(child)) {
      flattenKeys(child as JsonRecord, fullKey, result);
    } else {
      result.add(fullKey);
    }
  }
  return result;
}

function getValue(value: JsonRecord, key: string): unknown {
  return key.split(".").reduce<unknown>((current, segment) => {
    if (typeof current !== "object" || current === null) return undefined;
    return (current as JsonRecord)[segment];
  }, value);
}

function getPlaceholders(value: unknown): string[] {
  if (typeof value !== "string") return [];
  return [...value.matchAll(/\{([A-Za-z0-9_]+)\}/g)]
    .map((match) => match[1])
    .sort();
}

function collectSourceFiles(directory: string): string[] {
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const entryPath = path.join(directory, entry.name);
    if (entry.isDirectory()) return collectSourceFiles(entryPath);
    return /\.(tsx?|jsx?)$/.test(entry.name) && !entry.name.endsWith(".d.ts")
      ? [entryPath]
      : [];
  });
}

function unwrapCall(expression: ts.Expression): ts.CallExpression | undefined {
  let current = expression;
  while (ts.isAwaitExpression(current) || ts.isParenthesizedExpression(current)) {
    current = current.expression;
  }
  return ts.isCallExpression(current) ? current : undefined;
}

function readNamespace(call: ts.CallExpression): string | undefined {
  if (!ts.isIdentifier(call.expression)) return undefined;
  if (call.expression.text !== "useTranslations" && call.expression.text !== "getTranslations") {
    return undefined;
  }
  const firstArgument = call.arguments[0];
  if (!firstArgument) return undefined;
  if (ts.isStringLiteral(firstArgument)) return firstArgument.text;
  if (!ts.isObjectLiteralExpression(firstArgument)) return undefined;
  const namespace = firstArgument.properties.find(
    (property): property is ts.PropertyAssignment =>
      ts.isPropertyAssignment(property) &&
      ((ts.isIdentifier(property.name) && property.name.text === "namespace") ||
        (ts.isStringLiteral(property.name) && property.name.text === "namespace")),
  );
  return namespace && ts.isStringLiteral(namespace.initializer)
    ? namespace.initializer.text
    : undefined;
}

function isLikelyVisibleText(value: string): boolean {
  const normalized = value.replace(/\s+/g, " ").trim();
  return (
    normalized.length > 1 &&
    /[\p{L}]{2}/u.test(normalized) &&
    !/^(?:AweGift|RWF)$/i.test(normalized)
  );
}

const dictionaries = Object.fromEntries(
  localeCodes.map((locale) => [locale, readDictionary(locale)]),
) as Record<(typeof localeCodes)[number], JsonRecord>;
const englishKeys = flattenKeys(dictionaries.en);
const failures: string[] = [];

for (const locale of localeCodes.slice(1)) {
  const keys = flattenKeys(dictionaries[locale]);
  const missing = [...englishKeys].filter((key) => !keys.has(key));
  const extra = [...keys].filter((key) => !englishKeys.has(key));
  console.log(`${locale.toUpperCase()}: ${keys.size}/${englishKeys.size} keys`);
  if (missing.length) failures.push(`${locale} missing keys: ${missing.join(", ")}`);
  if (extra.length) failures.push(`${locale} extra keys: ${extra.join(", ")}`);
}
console.log(`EN: ${englishKeys.size}/${englishKeys.size} keys`);

for (const key of englishKeys) {
  const expected = getPlaceholders(getValue(dictionaries.en, key)).join(",");
  for (const locale of localeCodes.slice(1)) {
    const actual = getPlaceholders(getValue(dictionaries[locale], key)).join(",");
    if (expected !== actual) {
      failures.push(`${locale} placeholder mismatch at ${key}: expected {${expected}}, got {${actual}}`);
    }
  }
}

for (const key of categoryKeys) {
  for (const locale of localeCodes) {
    if (typeof getValue(dictionaries[locale], `Categories.${key}`) !== "string") {
      failures.push(`${locale} missing category translation Categories.${key}`);
    }
  }
}
console.log(`Category translations: ${categoryKeys.length} keys in EN, FR, RW`);

const hardcoded = new Map<string, Set<string>>();
let checkedTranslationCalls = 0;
const usedKeys = new Set<string>();

for (const file of collectSourceFiles(sourceDirectory)) {
  const text = fs.readFileSync(file, "utf8");
  const source = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, file.endsWith(".tsx") ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
  const translators = new Map<string, string>();
  const candidates = new Set<string>();

  function collectTranslators(node: ts.Node): void {
    if (ts.isVariableDeclaration(node) && ts.isIdentifier(node.name) && node.initializer) {
      const call = unwrapCall(node.initializer);
      const namespace = call ? readNamespace(call) : undefined;
      if (namespace) translators.set(node.name.text, namespace);
    }
    ts.forEachChild(node, collectTranslators);
  }

  function inspect(node: ts.Node): void {
    if (ts.isCallExpression(node) && ts.isIdentifier(node.expression)) {
      const namespace = translators.get(node.expression.text);
      const keyArgument = node.arguments[0];
      if (namespace && keyArgument && ts.isStringLiteral(keyArgument)) {
        const key = `${namespace}.${keyArgument.text}`;
        checkedTranslationCalls += 1;
        usedKeys.add(key);
        if (typeof getValue(dictionaries.en, key) !== "string") {
          const position = source.getLineAndCharacterOfPosition(node.getStart());
          failures.push(
            `${path.relative(root, file)}:${position.line + 1} references missing key ${key}`,
          );
        }
      }
    }

    if (ts.isJsxText(node)) {
      const value = node.text.replace(/\s+/g, " ").trim();
      if (isLikelyVisibleText(value)) candidates.add(value);
    }

    if (ts.isJsxAttribute(node) && node.name && ts.isIdentifier(node.name)) {
      const name = node.name.text;
      const initializer = node.initializer;
      if (
        ["alt", "aria-label", "placeholder", "title", "value"].includes(name) &&
        initializer &&
        ts.isStringLiteral(initializer) &&
        isLikelyVisibleText(initializer.text)
      ) {
        candidates.add(`${name}="${initializer.text}"`);
      }
    }

    ts.forEachChild(node, inspect);
  }

  collectTranslators(source);
  inspect(source);

  if (candidates.size) hardcoded.set(path.relative(root, file), candidates);
}

console.log(`Static translation calls checked: ${checkedTranslationCalls}`);
console.log(`Unique referenced translation keys: ${usedKeys.size}`);
const hardcodedCount = [...hardcoded.values()].reduce(
  (total, entries) => total + entries.size,
  0,
);
console.log(`Hardcoded JSX text/label candidates: ${hardcodedCount} across ${hardcoded.size} files`);

const showAll = process.argv.includes("--show-hardcoded");
let shown = 0;
const displayLimit = showAll ? Number.POSITIVE_INFINITY : 40;
for (const [file, entries] of hardcoded) {
  for (const entry of entries) {
    if (shown >= displayLimit) break;
    console.log(`  ${file}: ${entry}`);
    shown += 1;
  }
  if (shown >= displayLimit) break;
}
if (!showAll && hardcodedCount > shown) {
  console.log(`  ... ${hardcodedCount - shown} more; rerun with --show-hardcoded`);
}

if (failures.length) {
  console.error(failures.join("\n"));
  process.exitCode = 1;
}
