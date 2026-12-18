# Football Club Finances 2024/25

A dashboard comparing Europe's 20 richest football clubs in the 2024/25 season: revenue and where it comes from (TV, matchday, commercial), player wage bills, profit or loss after tax, and each club's biggest transfers. Click any club to open its own breakdown.

It is plain HTML, CSS and JavaScript with no build step, hosted on GitHub Pages.

## Files

- `index.html` is the page layout.
- `style.css` holds the colors and layout, including dark mode.
- `data.js` holds the club numbers. Edit this file to update or add clubs.
- `app.js` draws the headline tiles, the charts, the sortable table and the club breakdown pop-up.

## Sources

- Revenue: [Deloitte Football Money League 2026](https://www.deloitte.com/uk/en/services/financial-advisory/analysis/deloitte-football-money-league.html) (2024/25 season).
- Player wages: estimates from [Capology](https://www.capology.com/) via [FBref](https://fbref.com/en/comps/Big5/wages/Big-5-European-Leagues-Wages). These cover player salaries only, not full staff costs.
- Profit / loss: each club's 2024/25 accounts or reporting on them (the exact source for each club is in `data.js`).
- Transfers: each club's 2024–25 season page on Wikipedia.

## Run it locally

Open `index.html` in any web browser.
