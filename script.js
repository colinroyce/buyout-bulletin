// Set the dimensions for the map
const width = 960;
const height = 600;

// Create the SVG element and append it to the #map div
const svg = d3.select("#map")
    .append("svg")
    .attr("width", width)
    .attr("height", height);

// Define the projection - geoAlbersUsa is perfect for continental US
const projection = d3.geoAlbersUsa()
    .scale(1300)
    .translate([width / 2, height / 2]);

// Create a path generator using the projection
const path = d3.geoPath().projection(projection);

// Load the TopoJSON data
d3.json("https://cdn.jsdelivr.net/npm/us-atlas@3/states-10m.json")
    .then(function(data) {
        // Convert TopoJSON to GeoJSON
        const states = topojson.feature(data, data.objects.states);
        
        // Draw the states
        svg.selectAll("path")
            .data(states.features)
            .enter()
            .append("path")
            .attr("d", path)
            .attr("fill", "white")
            .attr("stroke", "black")
            .attr("stroke-width", 1);
        
        // Load and plot the deals
        return d3.json("deals.json");
    })
    .then(function(deals) {
        // Add circles for each deal
        svg.selectAll("circle")
            .data(deals)
            .enter()
            .append("circle")
            .attr("cx", d => projection([d.lng, d.lat])[0])
            .attr("cy", d => projection([d.lng, d.lat])[1])
            .attr("r", 8)
            .attr("fill", "red")
            .attr("stroke", "white")
            .attr("stroke-width", 2)
            .style("cursor", "pointer")
            .on("click", function(event, d) {
                window.open(d.pressReleaseUrl, "_blank");
            })
            .on("mouseover", function(event, d) {
                d3.select(this)
                    .attr("r", 12)
                    .attr("fill", "darkred");
                
                // Show tooltip
                svg.append("text")
                    .attr("id", "tooltip")
                    .attr("x", projection([d.lng, d.lat])[0])
                    .attr("y", projection([d.lng, d.lat])[1] - 15)
                    .attr("text-anchor", "middle")
                    .attr("fill", "red")
                    .attr("font-size", "20px")
                    .attr("font-weight", "bold")    
                    .text(d.company);
            })
            .on("mouseout", function() {
                d3.select(this)
                    .attr("r", 8)
                    .attr("fill", "red");
                
                // Remove tooltip
                svg.select("#tooltip").remove();
            });
    });