import { TEAMS, condition } from "@/lib/league";
import { getRecords, OWNER } from "@/lib/standings";
import { TeamBadge } from "../Badge";
import Header from "../Header";

export const revalidate = 1800;

const CLINCH = { z: "Bye", "*": "#1 seed", y: "Div champ", x: "Clinched", e: "Out" };
const rec = (t) => `${t.w}-${t.l}${t.t ? `-${t.t}` : ""}`;

function Conf({ name, teams }) {
  const list = teams.filter((t) => t.conf === name).sort((a, b) => a.seed - b.seed);
  const inn = list.filter((t) => t.seed <= 7);
  const hunt = list.filter((t) => t.seed > 7 && t.clinch !== "e").slice(0, 4);
  const out = list.filter((t) => t.clinch === "e");
  return (
    <section className="confCard">
      <h2>{name}</h2>
      {inn.map((t) => (
        <div key={t.abbr} className={`seedRow ${OWNER[t.abbr] ? "owned" : ""}`}>
          <span className="seed">{t.seed}</span>
          <TeamBadge abbr={t.abbr} tier={condition(t.w, t.l, t.t).tier} size={34} />
          <span className="sName">
            <b>{TEAMS[t.abbr]?.[0] || t.abbr}</b>
            <span className="mini">{OWNER[t.abbr] ? `Owned by ${OWNER[t.abbr]}` : "—"}</span>
          </span>
          <span className="sRec">{rec(t)}</span>
          <span className={`pill ${t.seed <= 4 ? "div" : "wc"}`}>{CLINCH[t.clinch] || (t.seed <= 4 ? "DIV" : "WC")}</span>
        </div>
      ))}
      {hunt.length > 0 && <div className="huntTitle">In the hunt</div>}
      {hunt.map((t) => (
        <div key={t.abbr} className="huntRow">
          <span>{TEAMS[t.abbr]?.[0]} <span className="mini">{OWNER[t.abbr] || ""}</span></span>
          <span>{rec(t)}</span>
        </div>
      ))}
      {out.length > 0 && <div className="outRow">Eliminated: {out.map((t) => t.abbr).join(", ")}</div>}
    </section>
  );
}

export default async function Playoffs() {
  const data = await getRecords();
  const playoffTeams = data.teams.filter((t) => t.seed <= 7);
  // How many playoff teams each person has right now
  const byOwner = {};
  playoffTeams.forEach((t) => { if (OWNER[t.abbr]) (byOwner[OWNER[t.abbr]] ||= []).push(t.abbr); });
  const owners = Object.entries(byOwner).sort((a, b) => b[1].length - a[1].length);

  return (
    <main className="wrap">
      <Header kicker="🎯 Playoff picture" data={data} />
      {!data.live ? (
        <div className="card note">The playoff picture loads from ESPN once the site is online.</div>
      ) : (
        <>
          <section className="card ownerPlayoffs">
            <h2>Who has teams in right now</h2>
            {owners.map(([name, abbrs]) => (
              <div key={name} className="opRow">
                <b>{name}</b>
                <span className="opTeams">{abbrs.map((a) => <TeamBadge key={a} abbr={a} tier={condition(...(data.records[a] || [0, 0, 0])).tier} size={28} />)}</span>
                <span className="opCount">{abbrs.length}</span>
              </div>
            ))}
          </section>
          <div className="confs">
            <Conf name="AFC" teams={data.teams} />
            <Conf name="NFC" teams={data.teams} />
          </div>
        </>
      )}
    </main>
  );
}
