// Puts the flat files into the folders Next.js needs (GitHub's web upload can't keep folders).
const fs = require("fs");
const map = {
  "Badge.js": "app/Badge.js", "Header.js": "app/Header.js", "Nav.js": "app/Nav.js",
  "globals.css": "app/globals.css", "layout.js": "app/layout.js", "page.js": "app/page.js",
  "playoffs-page.js": "app/playoffs/page.js", "stats-page.js": "app/stats/page.js",
  "league.js": "lib/league.js", "standings.js": "lib/standings.js",
};
for (const [from, to] of Object.entries(map)) {
  if (!fs.existsSync(from)) continue;
  fs.mkdirSync(require("path").dirname(to), { recursive: true });
  fs.copyFileSync(from, to);
  console.log(`arranged ${from} -> ${to}`);
}
