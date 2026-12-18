// Club finance data for the 2024/25 season.
//
// revenue: total revenue in € millions, from the Deloitte Football Money League 2026
//          (published 22 January 2026).
// wages:   estimated annual player wage bill in € millions, from Capology via FBref
//          (as compiled by Planet Football). These are estimates of player salaries only,
//          not the full "staff costs" in a club's accounts, so real wage ratios are higher.
//          null means no estimate is available (Capology covers only the big five leagues).

const CLUBS = [
  { rank: 1,  name: "Real Madrid",        country: "Spain",    revenue: 1161.0, wages: 273.0 },
  { rank: 2,  name: "Barcelona",          country: "Spain",    revenue: 974.8,  wages: 192.3 },
  { rank: 3,  name: "Bayern Munich",      country: "Germany",  revenue: 860.6,  wages: 264.2 },
  { rank: 4,  name: "Paris Saint-Germain",country: "France",   revenue: 837.0,  wages: 205.1 },
  { rank: 5,  name: "Liverpool",          country: "England",  revenue: 836.1,  wages: 154.6 },
  { rank: 6,  name: "Manchester City",    country: "England",  revenue: 829.3,  wages: 242.4 },
  { rank: 7,  name: "Arsenal",            country: "England",  revenue: 821.7,  wages: 206.7 },
  { rank: 8,  name: "Manchester United",  country: "England",  revenue: 793.1,  wages: 216.9 },
  { rank: 9,  name: "Tottenham Hotspur",  country: "England",  revenue: 672.6,  wages: 125.8 },
  { rank: 10, name: "Chelsea",            country: "England",  revenue: 584.1,  wages: 203.4 },
  { rank: 11, name: "Inter",              country: "Italy",    revenue: 537.5,  wages: 144.5 },
  { rank: 12, name: "Borussia Dortmund",  country: "Germany",  revenue: 531.3,  wages: 111.5 },
  { rank: 13, name: "Atlético Madrid",    country: "Spain",    revenue: 454.5,  wages: 136.4 },
  { rank: 14, name: "Aston Villa",        country: "England",  revenue: 450.2,  wages: 129.1 },
  { rank: 15, name: "Milan",              country: "Italy",    revenue: 410.4,  wages: 97.6 },
  { rank: 16, name: "Juventus",           country: "Italy",    revenue: 401.7,  wages: 111.1 },
  { rank: 17, name: "Newcastle United",   country: "England",  revenue: 398.4,  wages: 124.0 },
  { rank: 18, name: "VfB Stuttgart",      country: "Germany",  revenue: 296.3,  wages: 38.5 },
  { rank: 19, name: "Benfica",            country: "Portugal", revenue: 283.4,  wages: null },
  { rank: 20, name: "West Ham United",    country: "England",  revenue: 276.0,  wages: 108.3 },
];
