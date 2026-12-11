import { FALLBACK, PLAYERS } from "./league";

const FEED = "https://site.api.espn.com/apis/v2/sports/football/nfl/standings";
const ALIAS = { WSH: "WAS", LA: "LAR", JAC: "JAX" };

// Who owns each team
export const OWNER = Object.fromEntries(PLAYERS.flatMap((p) => p.teams.map(([abbr]) => [abbr, p.name])));

// Pulls every team's record and details from ESPN's free public standings feed.
// Cached for 30 minutes, so the site refreshes itself without anyone touching it.
export async function getRecords() {
  try {
    let json;
    if (process.env.STANDINGS_FIXTURE) {
      // local testing only
      json = JSON.parse(require("fs").readFileSync(process.env.STANDINGS_FIXTURE, "utf8"));
    } else {
      const res = await fetch(FEED, { next: { revalidate: 1800 } });
      if (!res.ok) throw new Error(`feed ${res.status}`);
      json = await res.json();
    }
    const records = {}, streaks = {}, teams = [];
    for (const conf of json.children || []) {
      const confName = conf.abbreviation || ((conf.name || "").includes("American") ? "AFC" : "NFC");
      for (const e of conf.standings?.entries || []) {
        let abbr = e.team?.abbreviation;
        abbr = ALIAS[abbr] || abbr;
        const num = (n) => e.stats?.find((s) => s.name === n)?.value;
        const txt = (n) => e.stats?.find((s) => s.name === n)?.displayValue || "";
        const w = num("wins") ?? 0, l = num("losses") ?? 0, t = num("ties") ?? 0;
        records[abbr] = [w, l, t];
        streaks[abbr] = txt("streak");
        teams.push({
          abbr, conf: confName, w, l, t,
          seed: num("playoffSeed") ?? 99, gb: txt("gamesBehind"),
          pf: num("pointsFor") ?? 0, pa: num("pointsAgainst") ?? 0, diff: num("pointDifferential") ?? 0,
          streak: txt("streak"), clinch: txt("clincher"),
          home: e.stats?.find((s) => s.name === "Home")?.summary || "",
          road: e.stats?.find((s) => s.name === "Road")?.summary || "",
          div: txt("divisionRecord"),
        });
      }
    }
    if (teams.length < 32) throw new Error("incomplete feed");
    return { records, streaks, teams, live: true, fetchedAt: new Date().toISOString() };
  } catch (err) {
    return { records: FALLBACK.records, streaks: {}, teams: [], live: false, fetchedAt: FALLBACK.asOf, error: String(err.message || err) };
  }
}

export function updatedLabel({ live, fetchedAt }) {
  return live
    ? new Date(fetchedAt).toLocaleString("en-US", { timeZone: "America/New_York", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }) + " ET"
    : `${fetchedAt} (backup data)`;
}
