// ===== Your league: edit names, teams, prices and over/under lines here =====
export const LEAGUE_NAME = "2026 NFL Wins Draft";
export const SEASON_GAMES = 17;

// team: [abbreviation, price paid, preseason over/under wins]
export const PLAYERS = [
  { name: "Evan",  teams: [["SEA", 19, 10.5], ["MIN", 13, 8.5], ["SF", 11, 10.5], ["NYJ", 7, 5.5]] },
  { name: "Barry", teams: [["BUF", 23, 10.5], ["HOU", 17, 9.5], ["PIT", 5, 8.5], ["LV", 3, 5.5]] },
  { name: "Liam",  teams: [["KC", 19, 10.5], ["PHI", 19, 10.5], ["CAR", 10, 7.5], ["CLE", 2, 6.5]] },
  { name: "Rich",  teams: [["CIN", 17, 9.5], ["DEN", 16, 9.5], ["TB", 11, 8.5], ["TEN", 6, 6.5]] },
  { name: "Tyler", teams: [["NE", 19, 9.5], ["IND", 11, 7.5], ["WAS", 11, 7.5], ["NYG", 9, 7.5]] },
  { name: "John",  teams: [["JAX", 14, 8.5], ["CHI", 13, 9.5], ["NO", 12, 7.5], ["LAC", 11, 9.5]] },
  { name: "Leo",   teams: [["LAR", 24, 10.5], ["DET", 23, 10.5], ["ARI", 1, 4.5], ["MIA", 1, 4.5]] },
  { name: "Sean",  teams: [["BAL", 22, 11.5], ["GB", 11, 10.5], ["ATL", 10, 6.5], ["DAL", 7, 9.5]] },
];
// ============================================================================

// Team colours (primary, secondary)
export const TEAMS = {
  ARI: ["Cardinals", "#97233F", "#FFB612"], ATL: ["Falcons", "#A71930", "#111111"],
  BAL: ["Ravens", "#241773", "#9E7C0C"],    BUF: ["Bills", "#00338D", "#C60C30"],
  CAR: ["Panthers", "#0085CA", "#101820"],  CHI: ["Bears", "#0B162A", "#C83803"],
  CIN: ["Bengals", "#FB4F14", "#111111"],   CLE: ["Browns", "#311D00", "#FF3C00"],
  DAL: ["Cowboys", "#003594", "#869397"],   DEN: ["Broncos", "#FB4F14", "#002244"],
  DET: ["Lions", "#0076B6", "#B0B7BC"],     GB:  ["Packers", "#203731", "#FFB612"],
  HOU: ["Texans", "#03202F", "#A71930"],    IND: ["Colts", "#002C5F", "#A2AAAD"],
  JAX: ["Jaguars", "#006778", "#D7A22A"],   KC:  ["Chiefs", "#E31837", "#FFB81C"],
  LV:  ["Raiders", "#111111", "#A5ACAF"],   LAC: ["Chargers", "#0080C6", "#FFC20E"],
  LAR: ["Rams", "#003594", "#FFA300"],      MIA: ["Dolphins", "#008E97", "#FC4C02"],
  MIN: ["Vikings", "#4F2683", "#FFC62F"],   NE:  ["Patriots", "#002244", "#C60C30"],
  NO:  ["Saints", "#D3BC8D", "#101820"],    NYG: ["Giants", "#0B2265", "#A71930"],
  NYJ: ["Jets", "#125740", "#FFFFFF"],      PHI: ["Eagles", "#004C54", "#A5ACAF"],
  PIT: ["Steelers", "#FFB612", "#101820"],  SF:  ["49ers", "#AA0000", "#B3995D"],
  SEA: ["Seahawks", "#002244", "#69BE28"],  TB:  ["Buccaneers", "#D50A0A", "#34302B"],
  TEN: ["Titans", "#0C2340", "#4B92DB"],    WAS: ["Commanders", "#5A1414", "#FFB612"],
};

// Last known records, used only if the live feed can't be reached
export const FALLBACK = {
  asOf: "2026-12-11",
  records: {
    SEA: [7, 5, 0], MIN: [10, 3, 0], SF: [11, 1, 0], NYJ: [4, 8, 0], BUF: [10, 2, 0], HOU: [5, 7, 0], PIT: [8, 4, 0], LV: [5, 7, 0],
    KC: [9, 3, 0], PHI: [4, 8, 0], CAR: [6, 6, 0], CLE: [7, 5, 0], CIN: [8, 4, 0], DEN: [9, 3, 0], TB: [4, 8, 0], TEN: [2, 10, 0],
    NE: [7, 6, 0], IND: [3, 9, 0], WAS: [5, 6, 0], NYG: [7, 4, 0], JAX: [8, 4, 0], CHI: [10, 2, 0], NO: [3, 9, 0], LAC: [1, 11, 0],
    LAR: [7, 5, 0], DET: [9, 3, 0], ARI: [4, 9, 0], MIA: [1, 11, 0], BAL: [4, 8, 0], GB: [7, 5, 0], ATL: [3, 9, 0], DAL: [5, 8, 0],
  },
};

// Condition tiers: the worse the record, the more beat-up the badge
export function condition(w, l, t) {
  const gp = w + l + t;
  if (!gp) return { tier: 1, label: "Fresh" };
  const pct = (w + t / 2) / gp;
  if (pct >= 0.7) return { tier: 0, label: "Dominant" };
  if (pct >= 0.55) return { tier: 1, label: "Tough" };
  if (pct >= 0.4) return { tier: 2, label: "Scuffed" };
  if (pct >= 0.25) return { tier: 3, label: "Battered" };
  return { tier: 4, label: "Wrecked" };
}
