# Shishi-odoshi

Willy Ko · CS331 · Off the Clock

[Open the tipping bamboo water clock](https://willyko1.github.io/spin-cycle/)

A drop falls every second. When the upper bamboo tube collects 60 drops, it tips and pours into the lower tube. After 60 pours, the lower tube empties and the hour hand advances. The dial keeps the hour visible while the tubes refill.

I borrowed the idea from a Japanese garden shishi-odoshi. The sound comes from the back of the bamboo knocking against a stone as it returns. Turn on sound to hear a higher knock for the minute and a lower one for the hour. The drops are silent.

**Watch the hour turn** previews the last four seconds of this hour and the first four seconds of the next. Press the same button to leave the preview early.

Open index.html with tipping.js and p5.min.js in the same directory. The p5.js sketch reads the device clock and prints the local minute on startup and whenever it changes. The tube sizes are illustrative. The fill levels show the fraction of the current minute and hour.

[Shishi-odoshi at Shisen-do Temple, Kyoto](https://kyoto.travel/en/destinations/shisendo-temple/) · [p5.js 1.11.11 source and license](https://github.com/processing/p5.js/tree/v1.11.11)
