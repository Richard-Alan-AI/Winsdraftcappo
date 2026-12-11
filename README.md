# NFL Wins Draft – live standings site

Standings, Playoffs and Stats pages that update themselves from ESPN's free public NFL feed (every ~30 minutes).

## Put it online (Netlify, free)
1. GitHub: create a new repository called `wins-draft`, click "uploading an existing file", select ALL the files in this folder (Ctrl+A) and drag them in. There are no subfolders, so nothing gets lost, click "Commit changes".
2. Netlify: Add new project → Import an existing project → GitHub → pick `wins-draft` → Deploy.
3. Done. No passwords or database needed.

## Change players, teams, prices or over/under lines
Edit `lib/league.js` (the PLAYERS list at the top), then upload it to GitHub again. Netlify rebuilds automatically.
