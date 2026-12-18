// Club finance data for the 2024/25 season. All money is in € millions unless a
// text field says otherwise.
//
// revenue, broadcast, matchday, commercial:
//   Deloitte Football Money League 2026 (published 22 January 2026).
// wages:
//   Estimated annual player wage bill from Capology via FBref (compiled by Planet Football).
//   Player salaries only, not a club's full "staff costs". null = no estimate available.
// profit:
//   Net result after tax for the 2024/25 financial year, from each club's published accounts
//   or reporting on them (see profitSource). English clubs report in pounds; converted at
//   £1 = €1.19 (approximate 2024/25 average). VfB Stuttgart reports by calendar year, so its
//   figure is for 2024.
// signing, sale:
//   Biggest reported transfer fee paid and received between July 2024 and February 2025
//   (loans excluded), as listed on each club's 2024–25 season page on Wikipedia. Fees are
//   shown in the currency they were reported in and often exclude add-ons.

const GBP_TO_EUR = 1.19;
const gbp = v => Math.round(v * GBP_TO_EUR * 10) / 10;

const CLUBS = [
  {
    rank: 1, name: "Real Madrid", country: "Spain",
    revenue: 1161.0, broadcast: 334.9, matchday: 232.5, commercial: 593.6,
    wages: 273.0, profit: 24.0,
    profitSource: "Real Madrid annual results, 2024/25",
    signing: { player: "Kylian Mbappé", club: "Paris Saint-Germain", fee: "Free transfer" },
    sale: { player: "Joselu", club: "Al-Gharafa", fee: "about €1.5m" },
  },
  {
    rank: 2, name: "Barcelona", country: "Spain",
    revenue: 974.8, broadcast: 242.8, matchday: 209.7, commercial: 522.3,
    wages: 192.3, profit: -17.0,
    profitSource: "FC Barcelona annual report 2024/25, via Inside World Football",
    signing: { player: "Dani Olmo", club: "RB Leipzig", fee: "€55m" },
    sale: { player: "Vitor Roque", club: "Palmeiras", fee: "€25.5m" },
  },
  {
    rank: 3, name: "Bayern Munich", country: "Germany",
    revenue: 860.6, broadcast: 251.9, matchday: 147.2, commercial: 461.5,
    wages: 264.2, profit: 27.1,
    profitSource: "FC Bayern annual results, 2024/25",
    signing: { player: "Michael Olise", club: "Crystal Palace", fee: "€53m" },
    sale: { player: "Matthijs de Ligt", club: "Manchester United", fee: "€45m" },
  },
  {
    rank: 4, name: "Paris Saint-Germain", country: "France",
    revenue: 837.0, broadcast: 293.2, matchday: 176.6, commercial: 367.1,
    wages: 205.1, profit: -40.1,
    profitSource: "PSG accounts 2024/25, via Inside World Football",
    signing: { player: "Khvicha Kvaratskhelia", club: "Napoli", fee: "€70m" },
    sale: { player: "Xavi Simons", club: "RB Leipzig", fee: "€50m" },
  },
  {
    rank: 5, name: "Liverpool", country: "England",
    revenue: 836.1, broadcast: 320.7, matchday: 149.8, commercial: 365.7,
    wages: 154.6, profit: gbp(8.27),
    profitSource: "Club accounts 2024/25 (£8.3m), via SportsPro",
    signing: { player: "Giorgi Mamardashvili", club: "Valencia", fee: "£25m (joined in 2025)" },
    sale: { player: "Fábio Carvalho", club: "Brentford", fee: "£20m" },
  },
  {
    rank: 6, name: "Manchester City", country: "England",
    revenue: 829.3, broadcast: 331.5, matchday: 89.3, commercial: 408.4,
    wages: 242.4, profit: gbp(-9.92),
    profitSource: "Club accounts 2024/25 (−£9.9m), via SportsPro",
    signing: { player: "Omar Marmoush", club: "Eintracht Frankfurt", fee: "£59m" },
    sale: { player: "Julián Álvarez", club: "Atlético Madrid", fee: "£64.4m plus add-ons" },
  },
  {
    rank: 7, name: "Arsenal", country: "England",
    revenue: 821.7, broadcast: 324.6, matchday: 183.1, commercial: 314.0,
    wages: 206.7, profit: gbp(-1.38),
    profitSource: "Club accounts 2024/25 (−£1.4m), via SportsPro",
    signing: { player: "Riccardo Calafiori", club: "Bologna", fee: "£33.6m" },
    sale: { player: "Emile Smith Rowe", club: "Fulham", fee: "£27m" },
  },
  {
    rank: 8, name: "Manchester United", country: "England",
    revenue: 793.1, broadcast: 205.8, matchday: 190.7, commercial: 396.6,
    wages: 216.9, profit: gbp(-33.02),
    profitSource: "Club accounts 2024/25 (−£33.0m), via SportsPro",
    signing: { player: "Leny Yoro", club: "Lille", fee: "£52.2m" },
    sale: { player: "Mason Greenwood", club: "Marseille", fee: "£26.6m" },
  },
  {
    rank: 9, name: "Tottenham Hotspur", country: "England",
    revenue: 672.6, broadcast: 192.4, matchday: 150.5, commercial: 329.7,
    wages: 125.8, profit: gbp(-94.67),
    profitSource: "Club accounts 2024/25 (−£94.7m), via SportsPro",
    signing: { player: "Dominic Solanke", club: "Bournemouth", fee: "£65m" },
    sale: { player: "Oliver Skipp", club: "Leicester City", fee: "£20m" },
  },
  {
    rank: 10, name: "Chelsea", country: "England",
    revenue: 584.1, broadcast: 241.8, matchday: 103.2, commercial: 239.0,
    wages: 203.4, profit: gbp(-262.44),
    profitSource: "Club accounts 2024/25 (−£262.4m), via SportsPro",
    signing: { player: "Pedro Neto", club: "Wolves", fee: "£51.3m" },
    sale: { player: "Conor Gallagher", club: "Atlético Madrid", fee: "£36m" },
  },
  {
    rank: 11, name: "Inter", country: "Italy",
    revenue: 537.5, broadcast: 277.0, matchday: 108.0, commercial: 152.5,
    wages: 144.5, profit: 35.4,
    profitSource: "Inter financial statements 2024/25",
    signing: { player: "Davide Frattesi", club: "Sassuolo", fee: "€27m (loan made permanent)" },
    sale: { player: "Lucien Agoumé", club: "Sevilla", fee: "€5m" },
  },
  {
    rank: 12, name: "Borussia Dortmund", country: "Germany",
    revenue: 531.3, broadcast: 227.2, matchday: 94.9, commercial: 209.2,
    wages: 111.5, profit: 6.5,
    profitSource: "BVB annual report 2024/25 (group, IFRS)",
    signing: { player: "Maximilian Beier", club: "Hoffenheim", fee: "€28.5m" },
    sale: { player: "Niclas Füllkrug", club: "West Ham United", fee: "€27m" },
  },
  {
    rank: 13, name: "Atlético Madrid", country: "Spain",
    revenue: 454.5, broadcast: 218.6, matchday: 79.9, commercial: 156.0,
    wages: 136.4, profit: -6.0,
    profitSource: "Atlético de Madrid annual accounts 2024/25",
    signing: { player: "Julián Álvarez", club: "Manchester City", fee: "€75m" },
    sale: { player: "João Félix", club: "Chelsea", fee: "€52m" },
  },
  {
    rank: 14, name: "Aston Villa", country: "England",
    revenue: 450.2, broadcast: 286.7, matchday: 80.2, commercial: 83.3,
    wages: 129.1, profit: gbp(17.03),
    profitSource: "Club accounts 2024/25 (£17.0m), via SportsPro",
    signing: { player: "Amadou Onana", club: "Everton", fee: "£50m" },
    sale: { player: "Jhon Durán", club: "Al Nassr", fee: "£71m" },
  },
  {
    rank: 15, name: "Milan", country: "Italy",
    revenue: 410.4, broadcast: 160.9, matchday: 87.0, commercial: 162.5,
    wages: 97.6, profit: 2.9,
    profitSource: "AC Milan financial statements 2024/25, via Calcio e Finanza",
    signing: { player: "Santiago Giménez", club: "Feyenoord", fee: "€32m" },
    sale: { player: "Luka Romero", club: "Cruz Azul", fee: "€3.3m" },
  },
  {
    rank: 16, name: "Juventus", country: "Italy",
    revenue: 401.7, broadcast: 177.4, matchday: 64.5, commercial: 159.8,
    wages: 111.1, profit: -58.0,
    profitSource: "Juventus financial statements 2024/25, via Calcio e Finanza",
    signing: { player: "Teun Koopmeiners", club: "Atalanta", fee: "€54.7m" },
    sale: { player: "Matías Soulé", club: "Roma", fee: "€25.6m" },
  },
  {
    rank: 17, name: "Newcastle United", country: "England",
    revenue: 398.4, broadcast: 191.6, matchday: 67.6, commercial: 139.2,
    wages: 124.0, profit: gbp(34.73),
    profitSource: "Club accounts 2024/25 (£34.7m), via SportsPro",
    signing: { player: "Lewis Hall", club: "Chelsea", fee: "£28m" },
    sale: { player: "Miguel Almirón", club: "Atlanta United", fee: "£11m" },
  },
  {
    rank: 18, name: "VfB Stuttgart", country: "Germany",
    revenue: 296.3, broadcast: 120.5, matchday: 70.2, commercial: 105.6,
    wages: 38.5, profit: 15.4,
    profitSource: "VfB Stuttgart annual results, calendar year 2024",
    signing: { player: "Deniz Undav", club: "Brighton", fee: "€26.7m" },
    sale: { player: "Hiroki Itō", club: "Bayern Munich", fee: "€30m" },
  },
  {
    rank: 19, name: "Benfica", country: "Portugal",
    revenue: 283.4, broadcast: 148.4, matchday: 62.8, commercial: 72.1,
    wages: null, profit: 34.4,
    profitSource: "Benfica SAD accounts 2024/25, via Diário de Notícias",
    signing: { player: "Vangelis Pavlidis", club: "AZ Alkmaar", fee: "€18m" },
    sale: { player: "João Neves", club: "Paris Saint-Germain", fee: "€59.9m" },
  },
  {
    rank: 20, name: "West Ham United", country: "England",
    revenue: 276.0, broadcast: 157.5, matchday: 47.1, commercial: 71.4,
    wages: 108.3, profit: gbp(-103.59),
    profitSource: "Club accounts 2024/25 (−£103.6m), via SportsPro",
    signing: { player: "Max Kilman", club: "Wolves", fee: "£40m" },
    sale: { player: "Flynn Downes", club: "Southampton", fee: "Undisclosed" },
  },
];
