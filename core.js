"use strict";
function assert(ok, msg) {
  if (!ok) throw Error(msg);
}
const unique = (arr) => new Set(arr).size === arr.length;
const idRule = { type: "string", pattern: "^[a-z][a-z0-9_]{0,39}$" };
const nameRule = {
  type: "string",
  pattern: "^\\S(?:[^\\u0000-\\u001f]*\\S)?$",
  minLength: 1,
  maxLength: 80,
};
const num = (minimum = 0, maximum = 600000, type = "integer") => ({
  type,
  minimum,
  maximum,
});
const str = { type: "string" };
const obj = (properties) => ({
  type: "object",
  properties,
  required: Object.keys(properties),
  additionalProperties: false,
});
const arr = (items, minItems = 0, maxItems = 500) => ({
  type: "array",
  items,
  minItems,
  maxItems,
});
function check(v, r, path = "$") {
  const need = (ok, why) => assert(ok, path + " " + why);
  if (r.const !== undefined) need(v === r.const, "expected " + r.const);
  if (r.enum) need(r.enum.includes(v), "expected " + r.enum.join("|"));
  switch (r.type) {
    case "object":
      need(v && typeof v === "object" && !Array.isArray(v), "expected object");
      for (const k of Object.keys(v))
        need(Object.hasOwn(r.properties, k), "unknown field " + k);
      for (const [k, sub] of Object.entries(r.properties))
        check(v[k], sub, path + "." + k);
      break;
    case "array":
      need(
        Array.isArray(v) && v.length >= r.minItems && v.length <= r.maxItems,
        "expected " + r.minItems + ".." + r.maxItems + " items",
      );
      v.forEach((a, i) => check(a, r.items, path + "[" + i + "]"));
      break;
    case "string":
      need(
        typeof v === "string" &&
          (!r.pattern || new RegExp(r.pattern).test(v)) &&
          (!r.maxLength || [...v].length <= r.maxLength),
        "invalid string",
      );
      break;
    case "integer":
    case "number":
      need(
        Number.isFinite(v) &&
          (r.type !== "integer" || Number.isInteger(v)) &&
          v >= r.minimum &&
          v <= r.maximum,
        "expected " + r.type + " " + r.minimum + ".." + r.maximum,
      );
      break;
    case "boolean":
      need(typeof v === "boolean", "expected boolean");
      break;
  }
}

const round = (x) => Math.round(x * 1e6) / 1e6;
const present = (a, key) =>
  assert(unique(a.map((s) => s[key])), "Duplicate " + key);
const byId = (a) => {
  present(a, "id");
  return new Map(a.map((s) => [s.id, s]));
};
function run(data) {
  check(data, schema);
  const issues = [],
    points = [],
    exports = {};
  const flag = (code, item, detail) => issues.push({ code, item, detail });
  const point = (label, value, note) =>
    points.push({
      label: String(label),
      value: round(value),
      note: String(note),
    });
  const file = (key, value) => (exports[key] = value);
  const details = compute(data, { flag, point, file });
  return {
    status: issues.length ? "review" : "valid",
    issues,
    points,
    ...details,
    artifacts: exports,
  };
}
function compile(data) {
  const { artifacts, ...report } = run(data);
  return { "engine/input.json": data, "review.json": report, ...artifacts };
}
function revise(data, edits) {
  assert(Array.isArray(edits) && edits.length > 0, "Expected edits[]");
  const result = structuredClone(data);
  for (const edit of edits) {
    const { path, before, after } = edit;
    assert(
      Array.isArray(path) && path.length && path.length <= 3,
      "Use a path array",
    );
    let parent = result;
    for (let i = 0; i < path.length; i++) {
      const key = path[i];
      assert(
        parent &&
          typeof parent === "object" &&
          Object.hasOwn(parent, key) &&
          (Array.isArray(parent)
            ? Number.isSafeInteger(key)
            : typeof key === "string"),
        "Invalid path",
      );
      if (i === path.length - 1) {
        assert(
          JSON.stringify(parent[key]) === JSON.stringify(before),
          "Stale value at " + path.join("."),
        );
        parent[key] = after;
      } else parent = parent[key];
    }
  }
  run(result);
  return result;
}

const schema = {
  type: "object",
  properties: {
    version: { const: 1 },
    maxWidth: { type: "integer", minimum: 1, maximum: 5000 },
    skills: {
      type: "array",
      items: {
        type: "object",
        properties: {
          id: {
            type: "string",
            maxLength: 500,
            pattern: "^[A-Za-z_][a-zA-Z0-9_-]{0,63}$",
          },
          name: { type: "string", maxLength: 500, pattern: "\\S" },
          damage: { type: "number", minimum: 0, maximum: 1000000000 },
          mana: { type: "number", minimum: 0, maximum: 1000000000 },
          cooldownMs: { type: "integer", minimum: 0, maximum: 1000000000 },
          hits: { type: "integer", minimum: 1, maximum: 10000 },
        },
        required: ["id", "name", "damage", "mana", "cooldownMs", "hits"],
        additionalProperties: false,
      },
      minItems: 1,
      maxItems: 500,
    },
    translations: {
      type: "array",
      items: {
        type: "object",
        properties: {
          skill: { type: "string", maxLength: 500, pattern: "\\S" },
          locale: { enum: ["ko", "en", "ja", "zh"] },
          label: { type: "string", maxLength: 500, pattern: "\\S" },
          template: { type: "string", maxLength: 500, pattern: "\\S" },
          displayed: { type: "string", maxLength: 500 },
        },
        required: ["skill", "locale", "label", "template", "displayed"],
        additionalProperties: false,
      },
      minItems: 0,
      maxItems: 3000,
    },
  },
  required: ["version", "maxWidth", "skills", "translations"],
  additionalProperties: false,
};
function compute(d, { flag, point, file }) {
  const skills = byId(d.skills),
    rows = [],
    seen = new Set();
  for (const row of d.translations) {
    const s = skills.get(row.skill),
      k = row.skill + "." + row.locale;
    assert(s, "Unknown skill " + row.skill);
    assert(!seen.has(k), "Duplicate translation " + k);
    seen.add(k);
    const vars = {
      name: row.label,
      damage: s.damage,
      mana: s.mana,
      hits: s.hits,
      seconds: s.cooldownMs / 1000,
    };
    const text = row.template.replace(/\{([^{}]*)\}/g, (m, key) =>
      Object.hasOwn(vars, key) ? vars[key] : m,
    );
    if (/[{}]/.test(text)) flag("TOKEN", k, text);
    for (const key of Object.keys(vars))
      if (!row.template.includes("{" + key + "}")) flag("OMITTED", k, key);
    const width = [...text].reduce(
      (sum, c) =>
        sum + (/\p{Mark}/u.test(c) ? 0 : c.codePointAt(0) > 255 ? 2 : 1),
      0,
    );
    if (width > d.maxWidth) flag("WIDTH", k, width);
    if (row.displayed && text !== row.displayed)
      flag("MISMATCH", k, { expected: text, actual: row.displayed });
    rows.push({ skill: s.id, locale: row.locale, text, width });
    point(k, width, text);
  }
  for (const id of skills.keys())
    for (const lang of ["ko", "en", "ja", "zh"])
      if (!seen.has(id + "." + lang)) flag("MISSING", id, lang);
  const templates = {
    ko: "{name} 피해 {damage} × {hits}회 · 마나 {mana} · {seconds}초",
    en: "{name} {damage} × {hits} hits · {mana} MP · {seconds}s",
    ja: "{name} {damage} × {hits}回 · MP {mana} · {seconds}秒",
    zh: "{name} 伤害 {damage} × {hits}次 · 法力 {mana} · {seconds}秒",
  };
  const missing = [];
  for (const s of d.skills)
    for (const locale of Object.keys(templates))
      if (!seen.has(s.id + "." + locale))
        missing.push({
          skill: s.id,
          locale,
          label: s.name,
          template: templates[locale],
          displayed: "",
        });
  file("strings.json", rows);
  file("all-locales.json", {
    ...d,
    translations: [...d.translations, ...missing],
  });
  return {
    metrics: {
      skills: skills.size,
      strings: rows.length,
      longest: Math.max(...rows.map((r) => r.width)),
    },
  };
}
function fromForge(src, second) {
  function rows(c) {
    assert(
      c?.version === 1 && Array.isArray(c.skills),
      "Expected Forge catalog",
    );
    return c.skills.map(({ id, name, damage, mana, cooldownMs, hits }) => ({
      id,
      name,
      damage,
      mana,
      cooldownMs,
      hits,
    }));
  }
  const skills = rows(src);
  const d = { version: 1, maxWidth: 65, skills, translations: [] };
  run(d);
  return d;
}
const api = { schema, run, compile, revise, fromForge };
if (typeof module !== "undefined") module.exports = api;
