"use strict";
const $ = (s) => document.getElementById(s),
  el = (tag, text, cls) => {
    const n = document.createElement(tag);
    if (text !== undefined) n.textContent = text;
    if (cls) n.className = cls;
    return n;
  };
let data = structuredClone(demo),
  report,
  previous,
  dirty = false,
  section = "",
  index = 0,
  readFields,
  page = 0,
  issues = true,
  en = !navigator.language.startsWith("ko"),
  frame = 0;
const t = (k, e) => (en ? e : k),
  format = (v) =>
    typeof v === "number"
      ? v.toLocaleString("en-US", { maximumFractionDigits: 4 })
      : v,
  pretty = (v) => JSON.stringify(v, null, 2);
const ko = {
  mana: "마나",
  damage: "피해",
  name: "이름",
  cooldownMs: "쿨다운 ms",
  hits: "타격 수",
  events: "이벤트",
  actor: "시전자",
  kind: "종류",
  target: "대상",
  value: "값",
  skill: "스킬",
  skills: "스킬",
  definitions: "상태 정의",
  durationMs: "지속시간 ms",
  enemyHp: "적 체력",
  hp: "체력",
  power: "효과량",
  tickMs: "주기 ms",
  cap: "중첩 한도",
  policy: "중첩 정책",
  status: "상태",
  action: "행동",
  amount: "수량",
  observed: "관측 결과",
  range: "사거리",
  actual: "실측값",
  maxWidth: "폭 제한",
  translations: "번역",
  locale: "언어",
  label: "이름",
  template: "문구 서식",
  displayed: "실제 문구",
  cues: "타임라인",
  group: "그룹",
  track: "트랙",
  offsetMs: "의도한 차이 ms",
  toleranceMs: "허용 오차 ms",
  manaPerSec: "초당 마나",
  maxSize: "최대 조합 수",
  limit: "표시 수",
  warningPct: "경고 기준 %",
  uptimePct: "가동률 %",
  effects: "시너지",
  from: "제공",
  to: "수신",
  bonusPct: "증가율 %",
  width: "가로",
  height: "세로",
  startX: "시작 X",
  startY: "시작 Y",
  stepMs: "간격 ms",
  speed: "초당 이동 칸",
  steps: "단계 수",
  radius: "반경",
  hazards: "공격 패턴",
  shape: "모양",
  size: "크기",
  angle: "각도",
  spread: "폭 / 각 / 속도",
  warningMs: "예고 시작 ms",
  startMs: "시작 ms",
  endMs: "종료 ms",
  targetFps: "목표 FPS",
  particleLimit: "입자 한도",
  drawLimit: "드로우 한도",
  particles: "입자",
  frames: "프레임",
  active: "활성 효과",
  expression: "수식",
  axis: "변수",
  start: "시작",
  end: "끝",
  step: "간격",
  expected: "예상 방향",
  maxJump: "변화량 한도",
  variables: "변수 목록",
  source: "원본",
  pixelsPerMeter: "미터당 픽셀",
  voiceLimit: "동시 재생 한도",
  ceilingDb: "피크 한도 dB",
  gainDb: "게인 dB",
  pan: "좌우",
  peakDb: "피크 dB",
  before: "변경 전",
  after: "변경 후",
  tolerancePct: "허용 변화 %",
  passed: "통과",
  pending: "대기",
  cases: "테스트",
  tested: "조합",
  alerts: "기준 초과",
  bestDps: "최고 DPS",
  changed: "변경",
  removed: "삭제",
  added: "추가",
  casts: "시전",
  voices: "동시 재생",
  route: "경로 길이",
  blockedMs: "차단 ms",
  peakCells: "위험 칸",
  maxError: "왕복 오차",
  rows: "변환 수",
  slow: "초과 프레임",
  min: "최소",
  max: "최대",
  current: "현재",
  strings: "문구",
  longest: "최장 폭",
  groups: "그룹",
  maxDrift: "최대 오차 ms",
  distanceScale: "거리 배율",
  overMs: "초과 시간 ms",
};
const tr = (k) => (en ? k : ko[k] || k);
function safe(fn) {
  try {
    $("msg").textContent = "";
    fn();
  } catch (e) {
    $("msg").textContent = e.message;
  }
}
function confirmEdit() {
  return (
    !dirty ||
    confirm(t("적용하지 않은 수정을 취소할까요?", "Discard unapplied changes?"))
  );
}
function commit(d, reset = true) {
  const r = api.run(d);
  previous = data;
  data = d;
  dirty = false;
  if (reset) {
    section = "";
    index = 0;
    frame = 0;
  }
  render(r);
}
function download(name, obj) {
  if (dirty)
    throw Error(t("먼저 변경을 적용하세요.", "Apply your edits first."));
  const a = el("a");
  a.download = name;
  a.href = URL.createObjectURL(
    new Blob([typeof obj === "string" ? obj : pretty(obj)]),
  );
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1200);
}
function choose(multiple, fn, accept = ".json") {
  const input = el("input");
  input.type = "file";
  input.accept = accept;
  input.multiple = multiple;
  input.onchange = async () => {
    try {
      if (input.files.length) await fn([...input.files]);
    } catch (e) {
      $("msg").textContent = e.message;
    }
  };
  input.click();
}
async function parseFile(f) {
  return JSON.parse((await f.text()).replace(/^\uFEFF/, ""));
}
function controls() {
  const lists = Object.keys(data).filter((k) => Array.isArray(data[k]));
  const general = Object.keys(data).filter(
    (k) => !lists.includes(k) && k !== "version",
  );
  if (general.length) lists.unshift("$");
  if (!lists.includes(section)) section = lists[0];
  $("picker").replaceChildren(
    ...lists.map(
      (k) => new Option(k === "$" ? t("실험 조건", "Settings") : tr(k), k),
    ),
  );
  $("picker").value = section;
  const root = section === "$",
    list = root ? [] : data[section],
    rule = api.schema.properties[section];
  $("select").hidden = root;
  $("props").replaceChildren();
  index = Math.max(0, Math.min(index, list.length - 1));
  $("row").replaceChildren(
    ...list.slice(Math.max(0, index - 250), index + 251).map((v, j) => {
      const i = j + Math.max(0, index - 250);
      return new Option(
        i +
          1 +
          " · " +
          (v.id ??
            v.caseId ??
            v.name ??
            v.track ??
            v.shape ??
            v.kind ??
            v.skill ??
            v.frame ??
            v.action ??
            v.from ??
            ""),
        i,
      );
    }),
  );
  $("row").value = index;
  $("minus").disabled = root || list.length <= rule.minItems;
  $("plus").disabled = root || list.length >= rule.maxItems;
  const current = root ? data : list[index];
  const refs = [];
  if (current)
    for (const key of root ? general : Object.keys(current)) {
      const s = root ? api.schema.properties[key] : rule.items.properties[key],
        value = current[key];
      const wide = ["expression", "template", "displayed", "active"].includes(
        key,
      );
      const label = el("label", tr(key), wide ? "full" : "");
      label.title = key;
      const input = el(s.enum ? "select" : wide ? "textarea" : "input");
      if (s.enum) for (const v of s.enum) input.add(new Option(v, v));
      if (typeof value === "boolean") {
        input.type = "checkbox";
        input.checked = value;
      } else if (typeof value === "number") {
        input.type = "number";
        input.step = "any";
      }
      input.value = value;
      input.oninput = () => (dirty = true);
      label.append(input);
      $("props").append(label);
      refs.push(
        (obj) =>
          (obj[key] =
            typeof value === "number"
              ? input.valueAsNumber
              : typeof value === "boolean"
                ? input.checked
                : input.value),
      );
    }
  $("apply").disabled = !current;
  readFields = () => {
    const next = structuredClone(data);
    const obj = root ? next : next[section][index];
    refs.forEach((fn) => fn(obj));
    return next;
  };
}
function modal(value, accept) {
  if (!confirmEdit()) return;
  $("editor").value = pretty(value);
  $("alert").textContent = "";
  $("ok").onclick = () => {
    try {
      accept(JSON.parse($("editor").value));
      $("dialog").close();
    } catch (e) {
      $("alert").textContent = e.message;
    }
  };
  $("dialog").showModal();
}
function results() {
  const list = issues ? report.issues : report.points;
  $("results").textContent =
    (issues ? t("검토 항목", "Findings") : t("측정값", "Values")) +
    " · " +
    list.length;
  $("switch").textContent = issues
    ? t("측정값 보기", "Values")
    : t("검토 항목", "Findings");
  $("list").replaceChildren();
  for (const x of list.slice(page * 10, page * 10 + 10)) {
    const row = el("div", undefined, "entry" + (issues ? " warn" : ""));
    for (const v of issues
      ? [x.code, x.item, x.detail]
      : [x.label, format(x.value), x.note])
      row.append(el("span", typeof v === "object" ? JSON.stringify(v) : v));
    $("list").append(row);
  }
  $("prev").disabled = !page;
  $("next").disabled = (page + 1) * 10 >= list.length;
  $("page").textContent =
    page + 1 + " / " + Math.max(1, Math.ceil(list.length / 10));
}
function render(r) {
  report = r || api.run(data);
  dirty = false;
  issues = !!report.issues.length;
  page = 0;
  document.documentElement.lang = en ? "en" : "ko";
  $("msg").textContent = "";
  for (const [id, labels] of Object.entries({
    lang: ["EN", "한국어"],
    reset: ["예제", "Demo"],
    open: ["입력 열기", "Open input"],
    save: ["설정 저장", "Save input"],
    undo: ["되돌리기", "Undo"],
    report: ["보고서 ↓", "Report ↓"],
    settings: ["입력 편집", "Edit inputs"],
    apply: ["변경 적용", "Apply"],
    out: ["내보내기", "Exports"],
    view: ["전체 결과", "Full result"],
    cancel: ["취소", "Cancel"],
    ok: ["적용", "Apply"],
    heading: ["JSON 편집", "Edit JSON"],
    hint: ["저장 전 입력을 검증합니다.", "Input is validated before use."],
  }))
    $(id).textContent = t(...labels);
  $("title").textContent = t(meta.info[0], meta.title);
  $("status").textContent =
    report.status.toUpperCase() + " · " + report.issues.length;
  $("hero").textContent = meta.info[2];
  $("why").textContent = t(meta.info[3], meta.info[1]);
  $("help").textContent = t(
    "위 목록에서 편집 대상을 고르세요. +로 행을 추가하고 JSON에서 여러 항목을 한 번에 편집할 수 있습니다.",
    "Select the section above. Add a row with + or use JSON to edit multiple values.",
  );
  $("stats").replaceChildren(
    ...Object.entries(report.metrics).map(([k, v]) => {
      const box = el("div", undefined, "stat");
      box.append(el("b", format(v)), el("span", tr(k)));
      return box;
    }),
  );
  $("undo").disabled = !previous;
  $("target").replaceChildren(
    ...Object.keys(report.artifacts).map((k) => new Option(k, k)),
  );
  $("log").textContent = pretty(report).slice(0, 40000);
  controls();
  results();
  draw();
}
$("apply").onclick = () => safe(() => commit(readFields(), false));
$("raw").onclick = () => modal(data, (d) => commit(d));
$("picker").onchange = (e) => {
  if (confirmEdit()) {
    section = e.target.value;
    index = 0;
    dirty = false;
    controls();
  } else e.target.value = section;
};
$("row").onchange = (e) => {
  if (confirmEdit()) {
    index = +e.target.value;
    dirty = false;
    controls();
  } else e.target.value = index;
};
$("plus").onclick = () =>
  modal(data[section][index] || demo[section][0], (v) => {
    const n = structuredClone(data);
    n[section].push(v);
    commit(n, false);
    index = n[section].length - 1;
    controls();
  });
$("minus").onclick = () =>
  safe(() => {
    if (confirmEdit()) {
      const n = structuredClone(data);
      n[section].splice(index, 1);
      commit(n, false);
    }
  });
$("cancel").onclick = () => $("dialog").close();
$("reset").onclick = () => {
  if (confirmEdit()) commit(structuredClone(demo));
};
$("save").onclick = () => safe(() => download("input.json", data));
$("report").onclick = () => safe(() => download("report.json", report));
$("download").onclick = () =>
  safe(() => {
    const key = $("target").value;
    download(key, report.artifacts[key]);
  });
$("lang").onclick = () => {
  if (confirmEdit()) {
    en = !en;
    render(report);
  }
};
$("undo").onclick = () => {
  if (previous && confirmEdit()) {
    data = previous;
    previous = null;
    section = "";
    frame = 0;
    render();
  }
};
$("prev").onclick = () => {
  page--;
  results();
};
$("next").onclick = () => {
  page++;
  results();
};
$("switch").onclick = () => {
  issues = !issues;
  page = 0;
  results();
};
$("open").onclick = () => {
  if (confirmEdit()) choose(false, async ([f]) => commit(await parseFile(f)));
};

function draw() {
  $("plot").replaceChildren();
  $("slider").replaceChildren();
  const r = report,
    rows = r.points;
  const chart = (h = 310, w = 680) => {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 " + w + " " + h);
    $("plot").append(svg);
    return (tag, attrs, text) => {
      const node = document.createElementNS(svg.namespaceURI, tag);
      for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
      if (text !== undefined) node.textContent = text;
      svg.append(node);
      return node;
    };
  };
  const accent = "var(--accent)",
    muted = "#9eafc6",
    light = "#f4f7fa",
    red = "#ff977a";
  const text = (x, y, v, color = light, attr = {}) =>
    s("text", { x, y, fill: color, "font-size": 13, ...attr }, v);
  const rect = (x, y, w, h, c, rx = 3) =>
    s("rect", { x, y, width: w, height: h, fill: c, rx });
  const line = (x, y, u, v, c) =>
    s("line", { x1: x, x2: u, y1: y, y2: v, stroke: c, "stroke-width": 1.5 });
  const at = (x, y, c, a = 5) => s("circle", { cx: x, cy: y, r: a, fill: c });
  let s;
  for (const row of r.artifacts["strings.json"].slice(0, 5)) {
    const box = el("div", undefined, "sampletext");
    box.append(
      el(
        "small",
        row.locale.toUpperCase() +
          "   /   " +
          row.skill +
          "   ·   " +
          row.width +
          " / " +
          data.maxWidth,
      ),
      document.createTextNode(row.text),
    );
    $("plot").append(box);
  }
}
if (api.fromForge) {
  $("special").hidden = false;
  $("special").textContent = meta.i === 11 ? "Forge A → B" : "＋ Forge";
  $("special").onclick = () => {
    if (confirmEdit())
      choose(false, async ([a]) => {
        const first = await parseFile(a);
        if (meta.i === 11)
          choose(false, async ([b]) =>
            commit(api.fromForge(first, await parseFile(b))),
          );
        else commit(api.fromForge(first));
      });
  };
}
if (api.mix) {
  $("special").hidden = false;
  $("special").textContent = "WAV × N";
  $("special").onclick = () =>
    choose(
      true,
      async (files) => {
        const map = new Map();
        for (const f of files)
          map.set(f.name.replace(/\.wav$/i, ""), await f.arrayBuffer());
        if (dirty) throw Error("Apply edits first");
        const mix = api.mix(data, map);
        $("msg").textContent = "PCM · " + JSON.stringify(mix);
        report.artifacts["pcm.json"] = mix;
        $("target").add(new Option("pcm.json", "pcm.json"));
        $("target").value = "pcm.json";
      },
      ".wav",
    );
}
render();
