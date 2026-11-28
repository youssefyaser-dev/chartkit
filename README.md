# Chartkit

A small charting library with no dependencies. It covers the parts that are easy to get wrong: round axis ticks, linear and band scales, monotone cubic curves (no overshoot between points) and donut arcs. The page renders everything as plain SVG with a hover crosshair and tooltip.

The data is a sample: a year of figures for an imaginary bakery.

## Run

```
npm test
npm start   # http://localhost:8822
```

## Layout

- `src/scale.js` niceTicks, linear, band, formatNumber
- `src/paths.js` linePath, smoothPath, areaPath, donutSlices
- `src/data.js` sample figures
- `app.js` dashboard
- `tests/` node:test suite

![light](docs/screenshots/dashboard.png)
![dark](docs/screenshots/dashboard-dark.png)
