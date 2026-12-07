import define1 from "./a33468b95d0b15b0@817.js";

function _1(htl){return(
htl.html`<style>
#info.box {
  display: flex;
  justify-content: space-between;
  font-family: Arial;
}
  
#left .name {
  color: green;
}
#right {
  text-align: right;
}
#right .course-title,
       .date  {
  color: Red;
  font-style: italic;
  font-weight: normal;
}

#middle .assign {
  align-content:end;
}
</style>

<div id="info"
  <div class="box">
    <div id="left"> <!-- My info -->
      <h3 class="name">Alexander Cadena</h3>
    </div>
    <div id="middle">
      <h1 class="assign">Assignment 4</h1>
    </div>
    <div id="right">  <!-- Class Info -->
      <h3 class="course-title">Data Visualization</h4>
      <h4 class="date">2026-04-03</h4>
    </div>
  </div>
</div>`
)}

function _2(htl){return(
htl.html`<h1>1. US Map</h1>`
)}

function _3(htl){return(
htl.html`<h2>1a. Base Map (15 pts)</h2>`
)}

function _mapData(d3){return(
d3.json("https://gist.githubusercontent.com/dakoop/771a0c3ca9c75c7c7fdc33b12b578724/raw/025cbd5dd1a263659bfb62594d0fe0463e008283/us-states.geosjson")
)}

function _w(){return(
800
)}

function _h(){return(
600
)}

function _projection1(d3,w,h,mapData){return(
d3.geoAlbersUsa().fitSize([w,h], mapData)
)}

function _8(projection1,d3,w,h,mapData)
{
  var projection = projection1;
  
  //Create SVG element
  var mapSvg = d3.create("svg")
  	.attr("width", w)
	  .attr("height", h);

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


function _9(htl){return(
htl.html`<h2>1b. Census Divisions (10 pts)</h2>`
)}

function _census(d3){return(
d3.csv("https://gist.githubusercontent.com/dakoop/771a0c3ca9c75c7c7fdc33b12b578724/raw/025cbd5dd1a263659bfb62594d0fe0463e008283/us-regions.csv")
)}

function _division(census){return(
census.map(row => [row.State, row.Division])
)}

function _lookupDivision(census){return(
new Map(census.map(row => [row.State, row.Division]))
)}

function _findDivision(lookupDivision){return(
function findDivision (d) {
  return lookupDivision.get(d.properties.name)
}
)}

function _allDivisions(census){return(
[...new Set(census.map(row => row.Division))]
)}

function _15(projection1,d3,w,h,allDivisions,mapData,findDivision)
{
  // Set dimensions for the map
  var projection = projection1;
  
  //Create SVG element
  var mapSvg = d3.create("svg")
  	.attr("width", w)     // w = 800
	  .attr("height", h);   // h = 600

  // Generate the map path
  var path = d3.geoPath().projection(projection);

  // Set the color scale for the legend
  var colorScale = d3.scaleOrdinal()
    .domain(allDivisions)
    .range(d3.schemeObservable10);

  // Draw the map
  mapSvg.selectAll("path")
    .data(mapData.features)
    .join("path")
    .attr("d", path)
    .attr("fill", d => colorScale(findDivision(d)))
    .attr("stroke", "black")
  
  return mapSvg.node();
}


function _16(htl){return(
htl.html`<h1>2. Renewable Energy by State</h1>`
)}

function _17(htl){return(
htl.html`<h2>a. 2023 Nuclear Energy (15 pts)</h2>`
)}

function _electricityData(d3){return(
d3.json("https://gist.githubusercontent.com/dakoop/771a0c3ca9c75c7c7fdc33b12b578724/raw/025cbd5dd1a263659bfb62594d0fe0463e008283/us-electricity.json")
)}

function _NU2023(electricityData){return(
electricityData.filter(d => d.Year == "2023" && d.FuelCode == "NU")
)}

function _States(NU2023){return(
[...new Set(NU2023.map(d => d.StateCode))]
)}

function _lookupData(States,NU2023){return(
new Map(
  States.map(givenState => {
    const givenStateRow = NU2023.filter(d => d.StateCode == givenState)

    const totalNuclear = givenStateRow.reduce((sum, d) => sum + +d.Data, 0)

    return [givenState, totalNuclear]
    
  })
)
)}

function _totalStateData_NU(lookupData){return(
[...lookupData.values()]
)}

function _minData(totalStateData_NU){return(
Math.min(...totalStateData_NU.filter(d => d > 0))
)}

function _maxData(totalStateData_NU){return(
Math.max(...totalStateData_NU)
)}

function _colorScale(d3,minData,maxData){return(
d3.scaleSequential()
      .domain([minData,maxData])
      .interpolator(d3.interpolateGreens)
)}

function _zero_check(lookupData,colorScale){return(
function zero_check(d)
{
  const num = lookupData.get(d);
  if (num == 0)
  {
    return "grey";
  }
  else
  {
    return colorScale(num);
  }
}
)}

function _27(projection1,d3,w,h,mapData,zero_check,Legend,colorScale)
{
  // Set dimensions for the map
  var projection = projection1;
  
  //Create SVG element
  var mapSvg = d3.create("svg")
  	.attr("width", w)
	  .attr("height", h);

  // Generate the map path
  var path = d3.geoPath().projection(projection);

  // Draw the map
  mapSvg.selectAll("path")
    .data(mapData.features)
    .join("path")
    .attr("d", path)
    .attr("fill", d => zero_check(d.properties.postal))
    .attr("stroke", "black")

  // Map Legend
  mapSvg.append("g")
    .attr("transform", "translate(480, 20)")
    .append(() => Legend(colorScale,
                         {title:"Total Nuclear Energy by State, 2023 (Billion)",
                           width:260}))
  
  // Makeshift Legend to show the color of states that have no nuclear energy
  // Shows a circle
  mapSvg.append("circle")
    .attr("cx", 480)
    .attr("cy", 550)
    .attr("r", 8)
    .style("fill", "grey")

  // Shows the text for no nuclear energy
  mapSvg.append("text")
    .attr("x", 490)
    .attr("y", 555)
    .text("No Nuclear Energy")
    .style("font-size", "10")
  
  return mapSvg.node();
}


function _28(htl){return(
htl.html`<h2>b. 2023 Nuclear Energy Percentage (15 pts)</h2>`
)}

function _data2023(electricityData){return(
electricityData.filter(d => d.Year == "2023")
)}

function _totalsByState(States,data2023){return(
new Map(
  States.map(givenState => {
    const givenStateRow = data2023.filter(d => d.StateCode == givenState)

    const totalEnergy = givenStateRow.reduce((sum, d) => sum + +d.Data, 0)

    return [givenState, totalEnergy]
    
  })
)
)}

function _pctByState(NU2023,lookupData,totalsByState){return(
new Map(

  // Gather the data from the NU2023 data set
  NU2023.map(row => {
    
    //  Variiable to hold the Nuclear Energy Data Usage
    const NU = lookupData.get(row.StateCode)

    //  Variable to hold the totals amount based on the state code
    const total = totalsByState.get(row.StateCode)

    // Calculating the pct of nuclear energy based on total energy
    const pct = (NU / total) * 100

    // Return the grouping of State the pct of nuclear 
    return [row.StateCode, pct]
  })
)
)}

function _allPctValues(pctByState){return(
[...pctByState.values()]
)}

function _minData2B(allPctValues){return(
Math.min(...allPctValues.filter(d => d > 0))
)}

function _maxData2B(allPctValues){return(
Math.max(...allPctValues)
)}

function _colorScale2B(d3,minData2B){return(
d3.scaleSequential()
      .domain([minData2B,100])
      .interpolator(d3.interpolateYlOrRd)
)}

function _zero_check2B(pctByState,colorScale2B){return(
function zero_check2B(d)
{
  const num = pctByState.get(d);
  if (num == 0)
  {
    return "grey"
  }
  else
  {
    return colorScale2B(num)
  }
}
)}

function _findPct(pctByState){return(
function findPct (d) {
  return pctByState.get(d.properties.postal)
}
)}

function _38(projection1,d3,w,h,mapData,zero_check2B,Legend,colorScale2B)
{
  // Set dimensions for the map
  var projection = projection1;
  
  //Create SVG element
  var mapSvg = d3.create("svg")
  	.attr("width", w)
	  .attr("height", h);

  // Generate the map path
  var path = d3.geoPath().projection(projection);

  // Draw the map
  mapSvg.selectAll("path")
    .data(mapData.features)
    .join("path")
    .attr("d", path)
    .attr("fill", d => zero_check2B(d.properties.postal))
    .attr("stroke", "black")

  // Map Legend
  mapSvg.append("g")
    .attr("transform", "translate(480, 20)")
    .append(() => Legend(colorScale2B,
                         {title:"Percentage of Nuclear Energy by State, 2023",
                          width:260}))

    // Makeshift Legend to show the color of states that have no nuclear energy
    // Shows a circle
  mapSvg.append("circle")
    .attr("cx", 480)
    .attr("cy", 550)
    .attr("r", 8)
    .style("fill", "grey")

  mapSvg.append("text")
    .attr("x", 490)
    .attr("y", 555)
    .text("No Nuclear Energy")
    .style("font-size", "10")
  
  return mapSvg.node();
}


function _39(htl){return(
htl.html`<h2>c. 2000-2023 Difference</h2>`
)}

function _data2000(electricityData){return(
electricityData.filter(d => d.Year == "2000")
)}

function _NU2000(electricityData){return(
electricityData.filter(d => d.Year == "2000" && d.FuelCode == "NU")
)}

function _States2000(NU2000){return(
[...new Set(NU2000.map(d => d.StateCode))]
)}

function _lookupData_2000(States2000,NU2000){return(
new Map(
  States2000.map(givenState => {
    const givenStateRow = NU2000.filter(d => d.StateCode == givenState)

    const totalNuclear = givenStateRow.reduce((sum, d) => sum + +d.Data, 0)

    return [givenState, totalNuclear]
    
  })
)
)}

function _totalsByState_2000(States,data2000){return(
new Map(
  States.map(givenState => {
    const givenStateRow = data2000.filter(d => d.StateCode == givenState)

    const totalEnergy = givenStateRow.reduce((sum, d) => sum + +d.Data, 0)

    return [givenState, totalEnergy]
    
  })
)
)}

function _DifBetween(States,lookupData_2000,lookupData){return(
new Map(

  States.map(row => {

    const totals2k = lookupData_2000.get(row)

    if (totals2k == 0)
    {
      return [row, null]
    }

    const totals2k23 = lookupData.get(row)

    const pctChange = ((totals2k23 - totals2k) / totals2k) * 100
    
    return [row, pctChange]
  })
)
)}

function _removeNan(DifBetween){return(
[...DifBetween.values().filter(d => d !== null)]
)}

function _minData2C(DifBetween){return(
Math.min(...DifBetween.values())
)}

function _maxData2C(DifBetween){return(
Math.max(...DifBetween.values())
)}

function _colorScale2C(d3,minData2C){return(
d3.scaleDiverging()
      .domain([minData2C,0,100])
      .interpolator(d3.interpolateRdYlGn)
)}

function _zero_check2C(DifBetween,colorScale2C){return(
function zero_check2C(d)
{
  const num = DifBetween.get(d);
  if (num == null)
  {
    return "grey"
  }
  else
  {
    return colorScale2C(num)
  }
}
)}

function _52(projection1,d3,w,h,mapData,zero_check2C,Legend,colorScale2C)
{
  var projection = projection1;
  
  //Create SVG element
  var mapSvg = d3.create("svg")
  	.attr("width", w)
	  .attr("height", h);

  var path = d3.geoPath().projection(projection);

  //  
  mapSvg.selectAll("path")
    .data(mapData.features)
    .join("path")
    .attr("d", path)
    .attr("fill", d => zero_check2C(d.properties.postal))
    .attr("stroke", "black")

  // Map Legend 
  mapSvg.append("g")
    .attr("transform", "translate(480, 20)")
    .append(() => Legend(colorScale2C,
                         {title:"% Change in Nuclear Energy by State (2000-2023)",
                          width:260}))

  // Makeshift Legend to show the color of states that have no nuclear energy
    // Shows a circle
  mapSvg.append("circle")
    .attr("cx", 480)
    .attr("cy", 550)
    .attr("r", 8)
    .style("fill", "grey")
    // Shows the text for no nuclear energy
  mapSvg.append("text")
    .attr("x", 490)
    .attr("y", 555)
    .text("No Nuclear Energy")
    .style("font-size", "10")
  
  return mapSvg.node();
}


function _IL_NU_2023(lookupData){return(
lookupData.get("IL")
)}

function _IL_NU_2000(lookupData_2000){return(
lookupData_2000.get("IL")
)}

function _55(IL_NU_2000,IL_NU_2023){return(
((IL_NU_2000 - IL_NU_2023) / IL_NU_2000) * 100
)}

function _56(md){return(
md`// NOtes:

IA, MA, VT went from some NU energy to 0 in 2k23

Didnt see any that went from 0 to NU energy`
)}

export default function define(runtime, observer) {
  const main = runtime.module();
  main.variable(observer()).define(["htl"], _1);
  main.variable(observer()).define(["htl"], _2);
  main.variable(observer()).define(["htl"], _3);
  main.variable(observer("mapData")).define("mapData", ["d3"], _mapData);
  main.variable(observer("w")).define("w", _w);
  main.variable(observer("h")).define("h", _h);
  main.variable(observer("projection1")).define("projection1", ["d3","w","h","mapData"], _projection1);
  main.variable(observer()).define(["projection1","d3","w","h","mapData"], _8);
  main.variable(observer()).define(["htl"], _9);
  main.variable(observer("census")).define("census", ["d3"], _census);
  main.variable(observer("division")).define("division", ["census"], _division);
  main.variable(observer("lookupDivision")).define("lookupDivision", ["census"], _lookupDivision);
  main.variable(observer("findDivision")).define("findDivision", ["lookupDivision"], _findDivision);
  main.variable(observer("allDivisions")).define("allDivisions", ["census"], _allDivisions);
  main.variable(observer()).define(["projection1","d3","w","h","allDivisions","mapData","findDivision"], _15);
  main.variable(observer()).define(["htl"], _16);
  main.variable(observer()).define(["htl"], _17);
  main.variable(observer("electricityData")).define("electricityData", ["d3"], _electricityData);
  main.variable(observer("NU2023")).define("NU2023", ["electricityData"], _NU2023);
  main.variable(observer("States")).define("States", ["NU2023"], _States);
  main.variable(observer("lookupData")).define("lookupData", ["States","NU2023"], _lookupData);
  main.variable(observer("totalStateData_NU")).define("totalStateData_NU", ["lookupData"], _totalStateData_NU);
  main.variable(observer("minData")).define("minData", ["totalStateData_NU"], _minData);
  main.variable(observer("maxData")).define("maxData", ["totalStateData_NU"], _maxData);
  main.variable(observer("colorScale")).define("colorScale", ["d3","minData","maxData"], _colorScale);
  main.variable(observer("zero_check")).define("zero_check", ["lookupData","colorScale"], _zero_check);
  main.variable(observer()).define(["projection1","d3","w","h","mapData","zero_check","Legend","colorScale"], _27);
  main.variable(observer()).define(["htl"], _28);
  main.variable(observer("data2023")).define("data2023", ["electricityData"], _data2023);
  main.variable(observer("totalsByState")).define("totalsByState", ["States","data2023"], _totalsByState);
  main.variable(observer("pctByState")).define("pctByState", ["NU2023","lookupData","totalsByState"], _pctByState);
  main.variable(observer("allPctValues")).define("allPctValues", ["pctByState"], _allPctValues);
  main.variable(observer("minData2B")).define("minData2B", ["allPctValues"], _minData2B);
  main.variable(observer("maxData2B")).define("maxData2B", ["allPctValues"], _maxData2B);
  main.variable(observer("colorScale2B")).define("colorScale2B", ["d3","minData2B"], _colorScale2B);
  main.variable(observer("zero_check2B")).define("zero_check2B", ["pctByState","colorScale2B"], _zero_check2B);
  main.variable(observer("findPct")).define("findPct", ["pctByState"], _findPct);
  main.variable(observer()).define(["projection1","d3","w","h","mapData","zero_check2B","Legend","colorScale2B"], _38);
  main.variable(observer()).define(["htl"], _39);
  main.variable(observer("data2000")).define("data2000", ["electricityData"], _data2000);
  main.variable(observer("NU2000")).define("NU2000", ["electricityData"], _NU2000);
  main.variable(observer("States2000")).define("States2000", ["NU2000"], _States2000);
  main.variable(observer("lookupData_2000")).define("lookupData_2000", ["States2000","NU2000"], _lookupData_2000);
  main.variable(observer("totalsByState_2000")).define("totalsByState_2000", ["States","data2000"], _totalsByState_2000);
  main.variable(observer("DifBetween")).define("DifBetween", ["States","lookupData_2000","lookupData"], _DifBetween);
  main.variable(observer("removeNan")).define("removeNan", ["DifBetween"], _removeNan);
  main.variable(observer("minData2C")).define("minData2C", ["DifBetween"], _minData2C);
  main.variable(observer("maxData2C")).define("maxData2C", ["DifBetween"], _maxData2C);
  main.variable(observer("colorScale2C")).define("colorScale2C", ["d3","minData2C"], _colorScale2C);
  main.variable(observer("zero_check2C")).define("zero_check2C", ["DifBetween","colorScale2C"], _zero_check2C);
  const child1 = runtime.module(define1);
  main.import("Legend", child1);
  main.variable(observer()).define(["projection1","d3","w","h","mapData","zero_check2C","Legend","colorScale2C"], _52);
  main.variable(observer("IL_NU_2023")).define("IL_NU_2023", ["lookupData"], _IL_NU_2023);
  main.variable(observer("IL_NU_2000")).define("IL_NU_2000", ["lookupData_2000"], _IL_NU_2000);
  main.variable(observer()).define(["IL_NU_2000","IL_NU_2023"], _55);
  main.variable(observer()).define(["md"], _56);
  return main;
}
