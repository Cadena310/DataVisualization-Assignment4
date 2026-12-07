# Assignment 4 - US Nuclear Energy Choropleths
[![JavaScript](https://img.shields.io/badge/JavaScript-ES6-yellow.svg)](https://shields.io/) [![D3](https://img.shields.io/badge/D3-v7-orange.svg)](https://d3js.org/) [![Observable](https://img.shields.io/badge/Observable-Notebook-blue.svg)](https://observablehq.com/)

> Data Visualization. US state maps built with D3 in the Albers USA projection: a base map, a map colored by Census division, and three nuclear power choropleths, each with a legend. The choropleths show total nuclear generation in 2023, nuclear's share of each state's electricity in 2023, and the percent change from 2000 to 2023. Sequential color scales are used for the 2023 amounts and shares, and a diverging scale for the change. States with no nuclear power are shown in grey.

**Installation**
---
1. `git clone https://github.com/Cadena310/DataVisualization-Assignment4.git`
2. `cd DataVisualization-Assignment4`
3. `python -m http.server 8080` (or `npx http-server`)
4. Open `http://localhost:8080` in a browser

**Walkthrough**
---
All the maps share one projection and the same drawing pattern. Each part changes only the data joined to the states and the fill color. The legends use the `Legend` function from the [D3 color legend](https://observablehq.com/@d3/color-legend) notebook.

### Part 1a - Base map
**Goal:** draw the US states with an Albers USA projection.

**Step 1: load the GeoJSON and fit the projection.** `fitSize` scales and centers the projection so the map fills the 800×600 SVG.
```js
mapData = d3.json(".../us-states.geosjson")
w = 800
h = 600
projection1 = d3.geoAlbersUsa().fitSize([w, h], mapData)
```

**Step 2: draw one `<path>` per state.** `d3.geoPath` turns each state's GeoJSON feature into an SVG path string.
```js
{
  var projection = projection1;
  var mapSvg = d3.create("svg").attr("width", w).attr("height", h);
  var path = d3.geoPath().projection(projection);

  mapSvg.selectAll("path")
    .data(mapData.features)
    .enter()
    .append("path")
    .attr("d", path)
    .attr("fill", "Grey")
    .attr("stroke", "black")

  return mapSvg.node();
}
```

![Base map of the US states in the Albers USA projection](images/base-map.png)

*Part 1a - Base map of the US states (Albers USA projection)*

### Part 1b - Census divisions
**Goal:** color each state by its US Census division.

**Step 1: build a lookup from state name to division.** The map data and the division CSV are separate files, so I joined them with a `Map` keyed by state name.
```js
census = d3.csv(".../us-regions.csv")
division = census.map(row => [row.State, row.Division])
lookupDivision = new Map(census.map(row => [row.State, row.Division]))

findDivision = function findDivision(d) {
  return lookupDivision.get(d.properties.name)
}

allDivisions = [...new Set(census.map(row => row.Division))]
```

**Step 2: use a categorical color scale.** Divisions have no order, so I used `scaleOrdinal` with a categorical scheme.
```js
var colorScale = d3.scaleOrdinal()
  .domain(allDivisions)
  .range(d3.schemeObservable10);

mapSvg.selectAll("path")
  .data(mapData.features)
  .join("path")
  .attr("d", path)
  .attr("fill", d => colorScale(findDivision(d)))
  .attr("stroke", "black")
```

![US states colored by Census division](images/census-divisions.png)

*Part 1b - States colored by their 9 US Census divisions*

### Part 2a - 2023 nuclear generation
**Goal:** a choropleth of the total nuclear electricity each state produced in 2023.

**Step 1: filter and sum.** I kept only the 2023 nuclear (`NU`) rows, then totaled each state's sectors with `reduce`.
```js
electricityData = d3.json(".../us-electricity.json")

NU2023 = electricityData.filter(d => d.Year == "2023" && d.FuelCode == "NU")
States = [...new Set(NU2023.map(d => d.StateCode))]

lookupData = new Map(
  States.map(givenState => {
    const givenStateRow = NU2023.filter(d => d.StateCode == givenState)
    const totalNuclear = givenStateRow.reduce((sum, d) => sum + +d.Data, 0)
    return [givenState, totalNuclear]
  })
)
```

**Step 2: build a sequential scale that skips zeros.** Many states produce no nuclear power. If zero were the low end of the scale, they would blend in with the smallest producers. So the scale starts at the smallest *non-zero* value, and zero states get their own grey.
```js
totalStateData_NU = [...lookupData.values()]
minData = Math.min(...totalStateData_NU.filter(d => d > 0))
maxData = Math.max(...totalStateData_NU)

colorScale = d3.scaleSequential()
  .domain([minData, maxData])
  .interpolator(d3.interpolateGreens)

zero_check = function zero_check(d) {
  const num = lookupData.get(d);
  if (num == 0) { return "grey"; }
  else          { return colorScale(num); }
}
```

**Step 3: draw the map with a legend.** States are filled through `zero_check`. The legend is the D3 color legend, and I added a grey dot to explain "No Nuclear Energy".
```js
mapSvg.selectAll("path")
  .data(mapData.features)
  .join("path")
  .attr("d", path)
  .attr("fill", d => zero_check(d.properties.postal))
  .attr("stroke", "black")

mapSvg.append("g")
  .attr("transform", "translate(480, 20)")
  .append(() => Legend(colorScale, {title: "Total Nuclear Energy by State, 2023 (Billion)", width: 260}))

mapSvg.append("circle").attr("cx", 480).attr("cy", 550).attr("r", 8).style("fill", "grey")
mapSvg.append("text").attr("x", 490).attr("y", 555).text("No Nuclear Energy").style("font-size", "10")
```

![Choropleth of total nuclear energy by state, 2023](images/nuclear-2023.png)

*Part 2a - Total nuclear generation by state, 2023 (sequential green scale; grey = no nuclear)*

### Part 2b - 2023 nuclear share
**Goal:** show nuclear as a *percentage* of each state's total electricity. Raw totals mostly reflect how big a state is.

**Step 1: get each state's total across all fuel types.**
```js
data2023 = electricityData.filter(d => d.Year == "2023")

totalsByState = new Map(
  States.map(givenState => {
    const givenStateRow = data2023.filter(d => d.StateCode == givenState)
    const totalEnergy = givenStateRow.reduce((sum, d) => sum + +d.Data, 0)
    return [givenState, totalEnergy]
  })
)
```

**Step 2: divide nuclear by the total.**
```js
pctByState = new Map(
  NU2023.map(row => {
    const NU = lookupData.get(row.StateCode)          // nuclear amount
    const total = totalsByState.get(row.StateCode)    // all energy
    const pct = (NU / total) * 100
    return [row.StateCode, pct]
  })
)
```

**Step 3: switch to a yellow-red scale.** The scale runs from the smallest non-zero share up to 100%, and uses the same zero check as before.
```js
allPctValues = [...pctByState.values()]
minData2B = Math.min(...allPctValues.filter(d => d > 0))
maxData2B = Math.max(...allPctValues)

colorScale2B = d3.scaleSequential()
  .domain([minData2B, 100])
  .interpolator(d3.interpolateYlOrRd)

zero_check2B = function zero_check2B(d) {
  const num = pctByState.get(d);
  if (num == 0) { return "grey" }
  else          { return colorScale2B(num) }
}
```

![Choropleth of nuclear share of each state's electricity, 2023](images/nuclear-share-2023.png)

*Part 2b - Nuclear as a percentage of each state's total electricity, 2023 (sequential yellow-red scale)*

### Part 2c - Change from 2000 to 2023
**Goal:** show how each state's nuclear output changed between 2000 and 2023.

**Step 1: repeat the totals for 2000.**
```js
data2000 = electricityData.filter(d => d.Year == "2000")
NU2000 = electricityData.filter(d => d.Year == "2000" && d.FuelCode == "NU")
States2000 = [...new Set(NU2000.map(d => d.StateCode))]

lookupData_2000 = new Map(
  States2000.map(givenState => {
    const givenStateRow = NU2000.filter(d => d.StateCode == givenState)
    const totalNuclear = givenStateRow.reduce((sum, d) => sum + +d.Data, 0)
    return [givenState, totalNuclear]
  })
)
```

**Step 2: compute the percent change, handling missing values.** A state with no nuclear power in 2000 has no meaningful percent change (it would divide by zero). So I return `null` for those states and color them grey.
```js
DifBetween = new Map(
  States.map(row => {
    const totals2k = lookupData_2000.get(row)
    if (totals2k == 0) { return [row, null] }
    const totals2k23 = lookupData.get(row)
    const pctChange = ((totals2k23 - totals2k) / totals2k) * 100
    return [row, pctChange]
  })
)
```

**Step 3: use a diverging scale centered on zero.** Red means a decrease, yellow means about the same, and green means an increase.
```js
minData2C = Math.min(...DifBetween.values())
maxData2C = Math.max(...DifBetween.values())

colorScale2C = d3.scaleDiverging()
  .domain([minData2C, 0, 100])
  .interpolator(d3.interpolateRdYlGn)

zero_check2C = function zero_check2C(d) {
  const num = DifBetween.get(d);
  if (num == null) { return "grey" }
  else             { return colorScale2C(num) }
}
```

![Choropleth of percent change in nuclear energy by state, 2000-2023](images/nuclear-change-2000-2023.png)

*Part 2c - Percent change in nuclear generation, 2000 to 2023 (diverging red-yellow-green scale)*

**Step 4: sanity-check the results.** I checked Illinois, the largest producer, by hand. Its output rose about 9% between 2000 and 2023 (the formula below returns -9.3 because it subtracts in the opposite order). I also noted that Iowa, Massachusetts and Vermont went from some nuclear power to none.
```js
IL_NU_2023 = lookupData.get("IL")
IL_NU_2000 = lookupData_2000.get("IL")
((IL_NU_2000 - IL_NU_2023) / IL_NU_2000) * 100
```

**Data**
---
State energy production from the U.S. Energy Information Administration's [State Energy Data System (SEDS)](https://www.eia.gov/state/seds/), US state boundaries (GeoJSON), and US Census regions and divisions.

**Lessons learned**
---
Map projections and GeoJSON in D3, joining tabular data to map features with a `Map` lookup, why raw totals should be normalized into percentages, handling zero and missing values in a color scale, and choosing between categorical, sequential and diverging scales.
