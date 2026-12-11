import { TEAMS, condition } from "@/lib/league";
import { getRecords, OWNER } from "@/lib/standings";
import { TeamBadge } from "../Badge";
import Header from "../Header";

export const revalidate = 1800;

const sign = (n) => (n > 0 ? `+${n}` : `${n}`);

export default async function Stats() {
  const data = await getRecords();
  const teams = data.teams.map((t) => ({ ...t, gp: t.w + t.l + t.t }));

  const boards = [
    { id: "diff", title: "Point differential", note: "Best overall sign of team strength", key: (t) => t.diff, fmt: (t) => sign(t.diff) },
    { id: "off", title: "Points scored / game", note: "Offense", key: (t) => (t.gp ? t.pf / t.gp : 0), fmt: (t) => (t.gp ? (t.pf / t.gp).toFixed(1) : "—") },
    { id: "def", title: "Points allowed / game", note: "Defense (lower is better)", key: (t) => (t.gp ? -t.pa / t.gp : 0), fmt: (t) => (t.gp ? (t.pa / t.gp).toFixed(1) : "—") },
  ];

  // Each person's combined point differential
  const owners = {};
  teams.forEach((t) => { const o = OWNER[t.abbr]; if (o) { owners[o] ||= { diff: 0, pf: 0, pa: 0 }; owners[o].diff += t.diff; owners[o].pf += t.pf; owners[o].pa += t.pa; } });
  const ownerRows = Object.entries(owners).sort((a, b) => b[1].diff - a[1].diff);
  const maxAbs = Math.max(1, ...ownerRows.map(([, v]) => Math.abs(v.diff)));

  const hot = [...teams].filter((t) => t.streak).sort((a, b) => parseInt(b.streak.slice(1)) * (b.streak[0] === "W" ? 1 : -1) - parseInt(a.streak.slice(1)) * (a.streak[0] === "W" ? 1 : -1));

  return (
    <main className="wrap">
      <Header kicker="📊 Team stats" data={data} />
      {!data.live ? (
        <div className="card note">Stats load from ESPN once the site is online.</div>
      ) : (
        <>
          <section className="card">
            <h2>Point differential by owner</h2>
            <p className="mini">All four teams combined. Teams that outscore opponents tend to win more going forward.</p>
            {ownerRows.map(([name, v]) => (
              <div key={name} className="divRow">
                <b>{name}</b>
                <div className="divTrack">
                  <span className={v.diff >= 0 ? "pos" : "neg"}
                    style={{ width: `${(Math.abs(v.diff) / maxAbs) * 50}%`, [v.diff >= 0 ? "left" : "right"]: "50%" }} />
                </div>
                <span className={v.diff >= 0 ? "up" : "down"}>{sign(v.diff)}</span>
              </div>
            ))}
          </section>

          <section className="card">
            <h2>Hot & cold streaks</h2>
            <div className="streaks">
              {[...hot.slice(0, 4), ...hot.slice(-4).reverse()].map((t, i) => (
                <div key={t.abbr + i} className={`streak ${t.streak[0] === "W" ? "hotS" : "coldS"}`}>
                  <TeamBadge abbr={t.abbr} tier={condition(t.w, t.l, t.t).tier} size={36} />
                  <b>{t.streak}</b>
                  <span className="mini">{OWNER[t.abbr] || "—"}</span>
                </div>
              ))}
            </div>
          </section>

          {boards.map((b) => {
            const sorted = [...teams].sort((x, y) => b.key(y) - b.key(x));
            return (
              <section key={b.id} className="card">
                <h2>{b.title}</h2>
                <p className="mini">{b.note}</p>
                <div className="rankList">
                  {sorted.map((t, i) => (
                    <div key={t.abbr} className={`rankRow ${OWNER[t.abbr] ? "owned" : ""}`}>
                      <span className="seed">{i + 1}</span>
                      <TeamBadge abbr={t.abbr} tier={condition(t.w, t.l, t.t).tier} size={26} />
                      <span className="sName"><b>{TEAMS[t.abbr]?.[0]}</b> <span className="mini">{OWNER[t.abbr] || ""}</span></span>
                      <span className="sRec">{b.fmt(t)}</span>
                    </div>
                  ))}
                </div>
              </section>
            );
          })}
        </>
      )}
    </main>
  );
}
