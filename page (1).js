import { PLAYERS, TEAMS, SEASON_GAMES, condition } from "@/lib/league";
import { getRecords } from "@/lib/standings";
import { TeamBadge, Crest } from "./Badge";
import Header from "./Header";

export const revalidate = 1800; // rebuild with fresh results at most every 30 minutes

const pct = (w, l, t) => (w + l + t ? (w + t / 2) / (w + l + t) : 0);
const fmtPct = (p) => p.toFixed(3).replace(/^0/, "");
const rec = (w, l, t) => `${w}-${l}${t ? `-${t}` : ""}`;

function buildStandings(records, streaks) {
  const rows = PLAYERS.map((p) => {
    const teams = p.teams.map(([abbr, paid, ou]) => {
      const [w, l, t] = records[abbr] || [0, 0, 0];
      const gp = w + l + t;
      const pace = gp ? ((w + t / 2) / gp) * SEASON_GAMES : 0;
      return { abbr, name: TEAMS[abbr]?.[0] || abbr, paid, ou, w, l, t, gp, pace, streak: streaks[abbr] || "", cond: condition(w, l, t) };
    });
    const w = teams.reduce((s, x) => s + x.w, 0);
    const l = teams.reduce((s, x) => s + x.l, 0);
    const t = teams.reduce((s, x) => s + x.t, 0);
    const paid = teams.reduce((s, x) => s + x.paid, 0);
    const ou = teams.reduce((s, x) => s + x.ou, 0);
    const pace = teams.reduce((s, x) => s + x.pace, 0);
    return { name: p.name, teams, w, l, t, paid, ou, pace, pct: pct(w, l, t), cond: condition(w, l, t) };
  });
  rows.sort((a, b) => (b.w + b.t / 2) - (a.w + a.t / 2) || b.pct - a.pct);
  const top = rows[0].w + rows[0].t / 2;
  rows.forEach((r, i) => { r.rank = i + 1; r.behind = top - (r.w + r.t / 2); });
  return rows;
}

export default async function Page() {
  const data = await getRecords();
  const rows = buildStandings(data.records, data.streaks);
  const maxWins = Math.max(...rows.map((r) => r.w), 1);

  return (
    <main className="wrap">
      <Header kicker="🏈 Season standings" data={data} />

      <section className="podium">
        {[rows[1], rows[0], rows[2]].map((r, i) => r && (
          <div key={r.name} className={`pod pod${r.rank}`}>
            <Crest name={r.name} teams={r.teams.map((t) => t.abbr)} tier={r.cond.tier} size={r.rank === 1 ? 92 : 72} leader={r.rank === 1} />
            <div className="podName">{r.name}</div>
            <div className="podRec">{rec(r.w, r.l, r.t)}</div>
            <div className="podStep">{r.rank}</div>
          </div>
        ))}
      </section>

      <section className="board">
        {rows.map((r) => (
          <details key={r.name} className={`card cond${r.cond.tier}`}>
            <summary>
              <span className="rank">{r.rank}</span>
              <Crest name={r.name} teams={r.teams.map((t) => t.abbr)} tier={r.cond.tier} size={46} leader={r.rank === 1} />
              <span className="who">
                <b>{r.name}</b>
                <span className="mini">{r.teams.map((t) => t.abbr).join(" · ")}</span>
              </span>
              <span className="nums">
                <b>{rec(r.w, r.l, r.t)}</b>
                <span className="mini">{r.rank === 1 ? "Leader" : `${r.behind} back`}</span>
              </span>
              <span className="chev">▾</span>
            </summary>
            <div className="bar"><span style={{ width: `${(r.w / maxWins) * 100}%` }} /></div>
            <div className="stats">
              <div><small>Win %</small><b>{fmtPct(r.pct)}</b></div>
              <div><small>Paid</small><b>${r.paid}</b></div>
              <div><small>$ per win</small><b>{r.w ? `$${(r.paid / r.w).toFixed(2)}` : "—"}</b></div>
              <div><small>Pace</small><b>{r.pace.toFixed(1)}</b></div>
              <div><small>O/U total</small><b>{r.ou.toFixed(1)}</b></div>
            </div>
            <div className="teams">
              {r.teams.map((t) => (
                <div key={t.abbr} className="team">
                  <TeamBadge abbr={t.abbr} tier={t.cond.tier} size={70} />
                  <div className="tName">{t.name}</div>
                  <div className="tRec">{rec(t.w, t.l, t.t)}{t.streak && <span className={t.streak.startsWith("W") ? "up" : "down"}> {t.streak}</span>}</div>
                  <div className={`tag t${t.cond.tier}`}>{t.cond.label}</div>
                  <div className="tMeta">${t.paid} · O/U {t.ou}</div>
                  <div className={t.pace >= t.ou ? "up" : "down"}>{t.pace >= t.ou ? "▲ Over" : "▼ Under"} pace ({t.pace.toFixed(1)})</div>
                </div>
              ))}
            </div>
          </details>
        ))}
      </section>

      <footer className="foot">
        Badges get more beat-up as losses pile up: Dominant → Tough → Scuffed → Battered → Wrecked.<br />
        Pace = current win rate over a {SEASON_GAMES}-game season. Records refresh automatically.
      </footer>
    </main>
  );
}
