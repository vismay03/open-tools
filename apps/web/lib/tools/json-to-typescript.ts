export interface JsonToTsOptions {
  rootName: string;
  declarationKind: "interface" | "type";
  exportTypes: boolean;
  optionalProperties: boolean;
  readonlyProperties: boolean;
}

export interface JsonToTsResult {
  ok: boolean;
  output: string;
  error?: string;
}

const VALID_IDENTIFIER = /^[A-Za-z_$][A-Za-z0-9_$]*$/;

function toPascalCase(raw: string): string {
  const cleaned = raw
    .replace(/[^A-Za-z0-9]+/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join("");

  if (!cleaned) return "GeneratedType";
  return /^\d/.test(cleaned) ? `Type${cleaned}` : cleaned;
}

function singularize(name: string): string {
  if (name.endsWith("ies") && name.length > 3) {
    return `${name.slice(0, -3)}y`;
  }
  if (name.endsWith("s") && !name.endsWith("ss") && name.length > 1) {
    return name.slice(0, -1);
  }
  return `${name}Item`;
}

function formatPropertyKey(key: string): string {
  return VALID_IDENTIFIER.test(key) ? key : JSON.stringify(key);
}

interface GeneratedBlock {
  name: string;
  body: string;
  isObject: boolean;
}

export function jsonToTypeScript(
  input: string,
  options: JsonToTsOptions
): JsonToTsResult {
  if (!input.trim()) {
    return { ok: true, output: "" };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(input);
  } catch (err) {
    return {
      ok: false,
      output: "",
      error: err instanceof Error ? err.message : "Invalid JSON",
    };
  }

  const rootName = toPascalCase(options.rootName || "Root");
  const blocks: GeneratedBlock[] = [];
  const usedNames = new Set<string>();
  const shapeToName = new Map<string, string>();

  function reserveName(preferred: string): string {
    let candidate = toPascalCase(preferred);
    if (!usedNames.has(candidate)) {
      usedNames.add(candidate);
      return candidate;
    }
    let counter = 2;
    while (usedNames.has(`${candidate}${counter}`)) {
      counter++;
    }
    const unique = `${candidate}${counter}`;
    usedNames.add(unique);
    return unique;
  }

  function inferObjectType(
    objects: Record<string, unknown>[],
    suggestedName: string
  ): string {
    const allKeys = new Set<string>();
    for (const obj of objects) {
      for (const k of Object.keys(obj)) {
        allKeys.add(k);
      }
    }

    const fieldLines: string[] = [];
    const signatureParts: string[] = [];

    for (const key of allKeys) {
      let presentCount = 0;
      const values: unknown[] = [];
      for (const obj of objects) {
        if (Object.prototype.hasOwnProperty.call(obj, key)) {
          presentCount++;
          values.push(obj[key]);
        }
      }

      const isOptional =
        options.optionalProperties || presentCount < objects.length;

      const memberType = inferUnionFromValues(
        values,
        `${suggestedName}${toPascalCase(key)}`
      );
      const readonlyPrefix = options.readonlyProperties ? "readonly " : "";
      const optMarker = isOptional ? "?" : "";
      const propKey = formatPropertyKey(key);
      fieldLines.push(`  ${readonlyPrefix}${propKey}${optMarker}: ${memberType};`);
      signatureParts.push(`${propKey}${optMarker}:${memberType}`);
    }

    const shapeKey = signatureParts.join("|");
    const existingName = shapeToName.get(shapeKey);
    if (existingName) {
      return existingName;
    }

    const typeName = reserveName(suggestedName);
    shapeToName.set(shapeKey, typeName);

    const body =
      fieldLines.length > 0 ? `{\n${fieldLines.join("\n")}\n}` : `{}`;
    blocks.push({ name: typeName, body, isObject: true });
    return typeName;
  }

  function inferUnionFromValues(values: unknown[], suggestedName: string): string {
    if (values.length === 0) return "unknown";

    const primitives = new Set<string>();
    const objectValues: Record<string, unknown>[] = [];
    const arrayValues: unknown[][] = [];

    for (const value of values) {
      if (value === null) {
        primitives.add("null");
      } else if (Array.isArray(value)) {
        arrayValues.push(value);
      } else if (typeof value === "object") {
        objectValues.push(value as Record<string, unknown>);
      } else {
        primitives.add(typeof value);
      }
    }

    const parts = Array.from(primitives);

    if (objectValues.length > 0) {
      parts.push(inferObjectType(objectValues, suggestedName));
    }

    if (arrayValues.length > 0) {
      const flatItems = arrayValues.flat();
      if (flatItems.length === 0) {
        parts.push("unknown[]");
      } else {
        const itemType = inferUnionFromValues(
          flatItems,
          singularize(suggestedName)
        );
        const wrapped = itemType.includes(" | ") ? `(${itemType})` : itemType;
        parts.push(`${wrapped}[]`);
      }
    }

    const uniqueParts = Array.from(new Set(parts));
    return uniqueParts.join(" | ");
  }

  const exportPrefix = options.exportTypes ? "export " : "";

  if (
    parsed !== null &&
    typeof parsed === "object" &&
    !Array.isArray(parsed)
  ) {
    inferObjectType([parsed as Record<string, unknown>], rootName);
  } else {
    const inferred = inferUnionFromValues([parsed], rootName);
    const reservedRoot = reserveName(rootName);
    blocks.push({
      name: reservedRoot,
      body: inferred,
      isObject: false,
    });
  }

  const formattedBlocks = blocks
    .slice()
    .reverse()
    .map((block) => {
      if (block.isObject && options.declarationKind === "interface") {
        return `${exportPrefix}interface ${block.name} ${block.body}`;
      }
      return `${exportPrefix}type ${block.name} = ${block.body};`;
    });

  return {
    ok: true,
    output: formattedBlocks.join("\n\n"),
  };
}
