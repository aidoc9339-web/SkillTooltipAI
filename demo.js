const demo = {
  version: 1,
  maxWidth: 65,
  skills: [
    {
      id: "flare",
      name: "Solar Pulse",
      damage: 240,
      mana: 12,
      cooldownMs: 1500,
      hits: 1,
    },
    {
      id: "bolt",
      name: "Storm Arc",
      damage: 85,
      mana: 9,
      cooldownMs: 1200,
      hits: 3,
    },
    {
      id: "frost",
      name: "Frost Veil",
      damage: 160,
      mana: 8,
      cooldownMs: 2000,
      hits: 2,
    },
    {
      id: "nova",
      name: "Nightfall",
      damage: 580,
      mana: 30,
      cooldownMs: 4000,
      hits: 1,
    },
  ],
  translations: [
    {
      skill: "flare",
      locale: "ko",
      label: "화염 파동",
      template: "{name} 피해 {damage} × {hits}회 · 마나 {mana} · {seconds}초",
      displayed: "화염 파동 피해 200 × 1회 · 마나 12 · 1.5초",
    },
    {
      skill: "flare",
      locale: "en",
      label: "Solar Pulse",
      template: "{name} {damage} × {hits} hits · {mana} MP · {seconds}s",
      displayed: "",
    },
    {
      skill: "flare",
      locale: "ja",
      label: "太陽波",
      template: "{name} {damage} × {hits}回 · MP {mana} · {seconds}秒",
      displayed: "",
    },
    {
      skill: "flare",
      locale: "zh",
      label: "烈阳波",
      template: "{name} {damage} × {hits}次 · 法力 {mana} · {seconds}秒",
      displayed: "",
    },
  ],
};
const meta = {
  i: 3,
  p: "SkillTooltipAI",
  title: "SkillTooltip AI",
  info: [
    "스킬 설명 검수",
    "Generate localized skill descriptions and audit displayed values and missing tokens",
    "KO · EN · JA · ZH",
    "문구 서식에 {name}, {damage}, {mana}, {seconds}, {hits}를 넣으세요. 글자 폭은 추정치이며 폰트별 확인이 필요합니다.",
  ],
};
