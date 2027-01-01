import { defineRule } from "@oxlint/plugins";
import type { ESTree, SourceCode } from "@oxlint/plugins";

import { allowlistSchema, reportAllowed } from "../lib/allowlist.ts";
import { imported } from "../lib/import-binding.ts";
import { helperFunction, namedFunction } from "../lib/local-helper.ts";
import type { FunctionNode } from "../lib/local-helper.ts";
import { testApiName } from "../lib/test-context.ts";
import { isTestSupportFile } from "../lib/test-file.ts";

type Region = number;

type Owner =
  | "test"
  | "warm"
  | { hook: Region; warms: boolean }
  | { helper: FunctionNode };

interface Load {
  node: ESTree.ImportExpression;
  key: string;
}

interface Warmed<T> {
  value: T;
  region: Region;
}

const everywhere: Region = -Infinity;

const warmers = new Set(["describe", "suite"]);

const tests = new Set(["test", "it"]);

const warmHooks = new Set(["beforeAll"]);

const hooks = new Set([
  "beforeEach",
  "afterEach",
  "afterAll",
  "onTestFinished",
  "onTestFailed",
  "aroundEach",
  "extend",
]);

const mocks = new Set(["mock", "unmock", "doMock", "doUnmock"]);

const mockModules = new Set(["vitest", "vite-plus/test"]);

const extension = /\.[cm]?[jt]sx?$/u;

function calleeMember(node: ESTree.Node) {
  return node.type === "MemberExpression" &&
    !node.computed &&
    node.property.type === "Identifier"
    ? node.property.name
    : undefined;
}

function apiKind(
  source: SourceCode,
  call: ESTree.CallExpression,
  support: boolean,
) {
  const root = testApiName(source, call.callee) ?? "";
  const testApi = support || tests.has(root) || warmers.has(root);
  const member = testApi ? (calleeMember(call.callee) ?? "") : "";

  if (hooks.has(root) || hooks.has(member)) {
    return "hook";
  }

  if (warmHooks.has(root) || warmHooks.has(member)) {
    return "warmHook";
  }

  if (warmers.has(root)) {
    return "warm";
  }

  return tests.has(root) ? "test" : undefined;
}

function enclosingFunction(node: ESTree.Node) {
  for (
    let current: ESTree.Node | null = node.parent;
    current;
    current = current.parent
  ) {
    if (
      current.type === "ArrowFunctionExpression" ||
      current.type === "FunctionExpression" ||
      current.type === "FunctionDeclaration"
    ) {
      return current;
    }
  }

  return null;
}

function regionOf(
  source: SourceCode,
  call: ESTree.CallExpression,
  support: boolean,
) {
  const suite = enclosingFunction(call);
  const parent = suite?.parent;

  return suite &&
    parent?.type === "CallExpression" &&
    parent.arguments.includes(suite) &&
    apiKind(source, parent, support) === "warm"
    ? suite.range[0]
    : everywhere;
}

function covers(region: Region, position: number) {
  return position >= region;
}

function sameModule(a: string, b: string) {
  if (a === b) {
    return true;
  }

  const bareA = a.replace(extension, "");
  const bareB = b.replace(extension, "");

  return bareA === bareB && (bareA === a || bareB === b);
}

function specifierOf(source: ESTree.Expression) {
  if (source.type === "Literal") {
    return source.value;
  }

  return source.type === "TemplateLiteral" && source.expressions.length === 0
    ? source.quasis[0]?.value.cooked
    : undefined;
}

function importedKey(node: ESTree.ImportExpression) {
  const specifier = specifierOf(node.source);

  return typeof specifier === "string" ? specifier : undefined;
}

function mockArgument(source: SourceCode, node: ESTree.ImportExpression) {
  const call = node.parent;

  if (
    call.type !== "CallExpression" ||
    !call.arguments.includes(node) ||
    call.callee.type !== "MemberExpression" ||
    call.callee.object.type !== "Identifier" ||
    !mocks.has(calleeMember(call.callee) ?? "")
  ) {
    return false;
  }

  const binding = imported(source, call.callee.object);

  return binding
    ? mockModules.has(binding.module) && binding.name === "vi"
    : call.callee.object.name === "vi";
}

function reachable(
  root: FunctionNode,
  calls: Map<FunctionNode, Set<FunctionNode>>,
) {
  const seen = new Set<FunctionNode>();
  const queue = [root];

  for (let next = queue.pop(); next !== undefined; next = queue.pop()) {
    if (!seen.has(next)) {
      seen.add(next);

      queue.push(...(calls.get(next) ?? []));
    }
  }

  return seen;
}

function append<K, V>(map: Map<K, V[]>, key: K, value: V) {
  const list = map.get(key);

  if (list) {
    list.push(value);
  } else {
    map.set(key, [value]);
  }
}

export const noColdImportInTest = defineRule({
  meta: {
    type: "problem",
    schema: allowlistSchema,
    docs: {
      description:
        "Keep the first, cold dynamic import of a module outside test assertion budgets.",
    },
    messages: {
      cold: "Only a test reaches this dynamic import, so the configured test timeout measures a cold module load instead of the assertion and fails under CI load. Import the same specifier once at module scope or in describe; vi.resetModules() re-imports in tests then only re-evaluate it.",
      coldHook:
        "This dynamic import runs inside a hook, so a cold module load competes with the hook's own timeout instead of the assertion it sets up for. Import the same specifier once at module scope or in describe; vi.resetModules() re-imports in tests then only re-evaluate it.",
      stale:
        "This file now has {{count}} cold imports in tests; lower its no-cold-import-in-test allowlist entry for {{path}} to {{count}}, or remove the entry at 0.",
    },
  },
  create(context) {
    const source = context.sourceCode;
    const support = isTestSupportFile(context.physicalFilename);
    const stack: (Owner | undefined)[] = [];
    const warm: Warmed<string>[] = [];
    const inTests: Load[] = [];
    const inHooks: (Load & { region: Region })[] = [];
    const inHelpers = new Map<FunctionNode, Load[]>();
    const calls = new Map<FunctionNode, Set<FunctionNode>>();
    const fromTests: { helper: FunctionNode; site: number }[] = [];
    const fromWarm: Warmed<FunctionNode>[] = [];

    function ownerOf(node: FunctionNode) {
      const call = node.parent;

      if (call.type === "CallExpression" && call.arguments.includes(node)) {
        const kind = apiKind(source, call, support);

        if (kind === "hook" || kind === "warmHook") {
          return {
            hook: regionOf(source, call, support),
            warms: kind === "warmHook",
          };
        }

        if (kind !== undefined) {
          return kind;
        }
      }

      const helper = namedFunction(node);

      return helper === undefined ? undefined : { helper };
    }

    function owner() {
      return (
        stack.findLast((entry): entry is Owner => entry !== undefined) ?? "warm"
      );
    }

    function enter(node: FunctionNode) {
      stack.push(ownerOf(node));
    }

    function isWarm(list: readonly Warmed<string>[], key: string, at: number) {
      return list.some(
        ({ value, region }) => sameModule(value, key) && covers(region, at),
      );
    }

    function passedHelpers(node: ESTree.CallExpression) {
      const kind = apiKind(source, node, support);

      if (kind === undefined || kind === "hook") {
        return;
      }

      for (const argument of node.arguments) {
        const helper = helperFunction(source, argument);

        if (!helper) {
          continue;
        }

        if (kind === "test") {
          fromTests.push({ helper, site: argument.range[0] });
        } else {
          fromWarm.push({
            value: helper,
            region:
              kind === "warm" ? everywhere : regionOf(source, node, support),
          });
        }
      }
    }

    function called(node: ESTree.CallExpression, current: Owner) {
      const helper = helperFunction(source, node.callee);

      if (!helper) {
        return;
      }

      if (current === "warm") {
        fromWarm.push({ value: helper, region: everywhere });
      } else if (current === "test") {
        fromTests.push({ helper, site: node.range[0] });
      } else if ("hook" in current) {
        fromWarm.push({ value: helper, region: current.hook });
      } else {
        const set = calls.get(current.helper);

        if (set) {
          set.add(helper);
        } else {
          calls.set(current.helper, new Set([helper]));
        }
      }
    }

    function exit() {
      stack.pop();
    }

    return {
      FunctionDeclaration: enter,
      FunctionExpression: enter,
      ArrowFunctionExpression: enter,
      "FunctionDeclaration:exit": exit,
      "FunctionExpression:exit": exit,
      "ArrowFunctionExpression:exit": exit,
      ImportDeclaration(node) {
        const erased =
          node.importKind === "type" ||
          (node.specifiers.length > 0 &&
            node.specifiers.every(
              (specifier) =>
                specifier.type === "ImportSpecifier" &&
                specifier.importKind === "type",
            ));

        if (!erased) {
          warm.push({ value: node.source.value, region: everywhere });
        }
      },
      ImportExpression(node) {
        const key = importedKey(node);
        const current = owner();

        if (key === undefined || mockArgument(source, node)) {
          return;
        }

        if (current === "warm") {
          warm.push({ value: key, region: everywhere });
        } else if (current === "test") {
          inTests.push({ node, key });
        } else if ("hook" in current) {
          inHooks.push({ node, key, region: current.hook });
        } else {
          append(inHelpers, current.helper, { node, key });
        }
      },
      CallExpression(node) {
        const current = owner();

        passedHelpers(node);

        if (
          typeof current === "object" &&
          "hook" in current &&
          !current.warms
        ) {
          return;
        }

        called(node, current);
      },
      "Program:exit"(program) {
        for (const { value: root, region } of fromWarm) {
          for (const helper of reachable(root, calls)) {
            for (const { key } of inHelpers.get(helper) ?? []) {
              warm.push({ value: key, region });
            }
          }
        }

        const hookReports: ESTree.ImportExpression[] = [];

        for (const { key, node, region } of inHooks.toSorted(
          (a, b) => a.node.range[0] - b.node.range[0],
        )) {
          if (!isWarm(warm, key, node.range[0])) {
            hookReports.push(node);
          }

          warm.push({ value: key, region });
        }

        const coldLoads = new Set<ESTree.Node>([
          ...inTests.flatMap(({ key, node }) =>
            isWarm(warm, key, node.range[0]) ? [] : [node],
          ),
          ...fromTests.flatMap(({ helper, site }) =>
            [...reachable(helper, calls)].flatMap((inner) =>
              (inHelpers.get(inner) ?? []).flatMap(({ key, node }) =>
                isWarm(warm, key, site) ? [] : [node],
              ),
            ),
          ),
        ]);

        const hookNodes = new Set<ESTree.Node>(hookReports);

        reportAllowed(
          context,
          program,
          [...new Set([...hookReports, ...coldLoads])].toSorted(
            (a, b) => a.range[0] - b.range[0],
          ),
          "cold",
          undefined,
          (node) => (hookNodes.has(node) ? "coldHook" : "cold"),
        );
      },
    };
  },
});
