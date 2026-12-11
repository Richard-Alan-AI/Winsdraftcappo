import { LEAGUE_NAME } from "@/lib/league";
import { updatedLabel } from "@/lib/standings";

export default function Header({ kicker, data }) {
  return (
    <header className="hero">
      <div className="kicker">{kicker}</div>
      <h1>{LEAGUE_NAME}</h1>
      <div className={`sync ${data.live ? "on" : "off"}`}>
        <span className="dot" /> {data.live ? "Live from ESPN" : "Live feed unavailable"} · updated {updatedLabel(data)}
      </div>
    </header>
  );
}
