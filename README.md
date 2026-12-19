# 자격루 / Water Clock

Willy Ko · CS331 · Off the Clock

[Open the clock](https://willyko1.github.io/spin-cycle/)

I wanted to see what happens if you treat a minute as something you can collect. One drop falls each second. The water lifts a float until it releases a ball into the minutes box. The sixtieth ball triggers the hours box, and the process starts over.

The idea comes from Jagyeongnu, the self-striking water clock Jang Yeong-sil and his collaborators built in 1434 under King Sejong. Their clock used rising water and floating rods to release balls that triggered time signals. The three boxes and 24-hour reading are a modern interpretation.

The boxes read hours, minutes and seconds from left to right in local time. “Watch the hour change” shows the last five seconds before the next hour, then returns to live time. The console logs the current minute at startup and when the actual minute changes.

Open index.html in a browser. The project includes p5.js 1.11.11 from the course template.

- [Jagyeongnu, Encyclopedia of Korean Culture](https://encykorea.aks.ac.kr/Article/E0047854)
- [Water clock mechanism, National Institute of Korean History](https://contents.history.go.kr/data/pdf/eh/eh_n0400_0010.pdf#page=4)
- [p5.js source and license](https://github.com/processing/p5.js/tree/v1.11.11)
