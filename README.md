# Shishi-odoshi

Willy Ko · CS331 · Off the Clock

[Open the clock](https://willyko1.github.io/spin-cycle/)

A Japanese garden shishi-odoshi fills with water, tips, and knocks against a stone as it swings back. I wondered if you could count those knocks to tell time.

The smallest scoop tips once per second. Sixty pours tip the middle scoop, and sixty of those tip the largest one. The last scoop empties every hour. A separate hand moves one position on the dial so you can still read the hour when the water is gone.

Turn on sound to hear the three pitches. Press **Watch the hour turn** to see the cascade around the next hour. After eight seconds, the clock goes back to local time. Press the same button again to leave the preview early.

The animation uses the device clock so it stays in sync even if you close the tab. The water levels represent fractions of a cycle. The scoop sizes are illustrative. Their actual timing ratio is 1:60:3600. The minute prints to the console at startup and whenever the live minute changes.

Open index.html locally, with bamboo.js and p5.min.js in the same directory.

[Shishi-odoshi at Shisen-do Temple, Kyoto](https://kyoto.travel/en/destinations/shisendo-temple/) · [p5.js 1.11.11 source and license](https://github.com/processing/p5.js/tree/v1.11.11)
