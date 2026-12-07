# Assignment 4 - US Nuclear Energy Choropleths
[![JavaScript](https://img.shields.io/badge/JavaScript-ES6-yellow.svg)](https://shields.io/) [![D3](https://img.shields.io/badge/D3-v7-orange.svg)](https://d3js.org/) [![Observable](https://img.shields.io/badge/Observable-Notebook-blue.svg)](https://observablehq.com/)

> Data Visualization. US state maps built with D3 in the Albers USA projection: a base map, a map colored by Census division, and three nuclear power choropleths, each with a legend. The choropleths show total nuclear generation in 2023, nuclear's share of each state's electricity in 2023, and the percent change from 2000 to 2023. Sequential color scales are used for the 2023 amounts and shares, and a diverging scale for the change. States with no nuclear power are shown in grey.

<img src="images/nuclear-2023.png" alt="Choropleth of total nuclear energy by state, 2023" width="49%"> <img src="images/nuclear-change-2000-2023.png" alt="Choropleth of percent change in nuclear energy by state, 2000-2023" width="49%">

**Installation**
---
1. `git clone https://github.com/Cadena310/DataVisualization-Assignment4.git`
2. `cd DataVisualization-Assignment4`
3. `python -m http.server 8080` (or `npx http-server`)
4. Open `http://localhost:8080` in a browser

**Usage example**
---
```js
// Diverging color scale for % change in nuclear generation, 2000 -> 2023
d3.scaleDiverging()
  .domain([minData2C, 0, 100])
  .interpolator(d3.interpolateRdYlGn)
```

**Data**
---
State energy production from the U.S. Energy Information Administration's [State Energy Data System (SEDS)](https://www.eia.gov/state/seds/), US state boundaries (GeoJSON), and US Census regions and divisions.

**Lessons learned**
---
Map projections and GeoJSON in D3, joining tabular data to map features with a `Map` lookup, normalizing raw totals into percentages, and choosing between sequential and diverging color scales.
