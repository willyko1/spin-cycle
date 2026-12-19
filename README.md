# Spin Cycle

Willy Ko · CS331 Data Visualization · Assignment 1, Off the Clock

A laundromat where the wash never finishes. Each washer keeps its own time. Mint counts hours on a 12-hour cycle, pink counts minutes, and yellow counts seconds. The water rises through each cycle. When the seconds drum empties, the minutes drum gains a little water. At noon and midnight all three drain together.

Open **index.html** in a browser. The clock uses your device’s local time and works offline. Tap a machine or press 1, 2, or 3 for extra suds. Tap the cat or press C to wake it up.

The display uses p5.js hour(), minute(), and second(). The sketch maps each cycle to a water height and dial angle. It prints the minute on startup and once each time the minute changes. The skyline follows the hour. The scene rearranges itself on portrait screens and respects reduced motion.

## Files

- index.html sets up the page.
- sketch.js draws the scene, runs the clock, and handles interaction.
- p5.min.js is p5.js 1.11.11 from the course template. See [p5.js](https://github.com/processing/p5.js/tree/v1.11.11) for source and license.

The artwork and lettering are drawn in code. No external images, fonts, or network requests are needed.
