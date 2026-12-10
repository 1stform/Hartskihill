import { gsap } from "gsap";

/*
  The skier's one run (D-064, D-065, D-067). It comes in at the top left,
  touches down on the peak of the logo's mountain and slides off its flank,
  jumps to the H of "Hart", rides the word, leaves the last letter and lands
  on the snow in the first floodlight, then skis out of the picture. One line
  down at a time: the logo, the headline, the snow. It plays once as the page
  opens, after the floodlights are on.

  On the logo the skier is small, as if far off, and it grows to its own size
  on the way down to the headline.

  The figure hangs by its feet from the top left corner of a layer over the
  header (.hh-skier), so x and y here are where its feet are on the page.
  Every place is measured when the run starts: the logo from its picture, the
  letters from a mark at the end of the headline (.hh-skier-mark), the snow
  line from the snowfield's top left corner. The headline and the snow line
  share one five degree slope, so a ride is a straight move down that slope
  and each jump is a throw under one gravity: a quadratic ease up and another
  down, their times set by the measured drop.

  With reduced motion the skier stands still on the H.
*/

const GRAVITY = 1500; // px per second squared
const TILT = 5; // degrees: the headline and the snow line
const COS = Math.cos((TILT * Math.PI) / 180);
const SIN = Math.sin((TILT * Math.PI) / 180);
const SLOPE = 0.0875; // the snow line's fall: --hh-drop is 8.75vw
const CAP = 0.7; // the top of the capitals above the baseline, in em
const RUN_UP = 1.35; // the ride along the letters, in em: the word "Hart"
const LAND_AT = 0.67; // the first floodlight, as a share of the width
// The mountain in the logo's picture, as shares of its width and height: the
// peak, and the foot of its right flank. The picture is 440 by 80.
const PEAK = [0.157, 0.04];
const FOOT = [0.355, 0.93];
const FLANK = (Math.atan2((FOOT[1] - PEAK[1]) * 80, (FOOT[0] - PEAK[0]) * 440) * 180) / Math.PI;

function measure(figure) {
  const layer = figure.parentElement;
  const mark = document.querySelector(".hh-title .hh-skier-mark");
  const logo = document.querySelector(".hh-top .hh-brand img");
  const snow = document.querySelector(".hh-snowfield");
  if (!mark || !logo || !snow) return null;
  const line = mark.parentElement;
  const em = parseFloat(getComputedStyle(line).fontSize);
  // A headline that has wrapped leaves the skier under other letters.
  if (mark.offsetTop > line.offsetTop + em) return null;

  const origin = layer.getBoundingClientRect();
  const size = figure.offsetWidth;
  const width = origin.width;
  // The mark has no size, so its box is one point however the headline is turned.
  const end = mark.getBoundingClientRect();
  const onLetters = (back) => ({
    x: end.left - origin.left - back * COS + CAP * em * SIN,
    y: end.top - origin.top - back * SIN - CAP * em * COS,
  });
  const picture = logo.getBoundingClientRect();
  const onLogo = ([x, y]) => ({
    x: picture.left - origin.left + x * picture.width,
    y: picture.top - origin.top + y * picture.height,
  });
  const field = snow.getBoundingClientRect();
  const onSnow = (x) => ({ x, y: field.top - origin.top + (x - (field.left - origin.left)) * SLOPE - 1 });

  const lip = onLetters(0);
  // Into the pool of the first floodlight, just short of its pole. Where the
  // headline already reaches that far (a phone), a jump of its own length, as
  // far as the window allows.
  const room = width - size * 0.6 - lip.x;
  if (room < size * 1.2) return null;
  const pool = LAND_AT * width - size * 1.8 - lip.x;
  const reach = Math.min(room, Math.max(pool, em * 1.4));
  return {
    em,
    size,
    width,
    // On the logo the skier is far off: a little over half the mountain's
    // height, so it stands on the peak without leaving the top of the page.
    far: gsap.utils.clamp(0.35, 1, (picture.height * 0.55) / size),
    // The first jump clears the logo's lettering.
    over: picture.height * 0.7,
    peak: onLogo(PEAK),
    foot: onLogo(FOOT),
    start: onLetters(RUN_UP * em),
    lip,
    land: onSnow(lip.x + reach),
    out: onSnow(width + size),
  };
}

// A throw from one point to another that first rises `rise`: its two times.
function thrown(from, to, rise) {
  const up = Math.sqrt((2 * rise) / GRAVITY);
  const down = Math.sqrt((2 * Math.max(rise + to.y - from.y, 1)) / GRAVITY);
  return { rise, up, down, air: up + down, speed: (to.x - from.x) / (up + down) };
}

function build(figure, m) {
  const body = figure.querySelector(".hh-skier-body");
  const first = thrown(m.foot, m.start, m.over);
  const second = thrown(m.lip, m.land, Math.min(m.size * 1.4, (m.land.x - m.lip.x) * 0.14));
  const pace = Math.max(first.speed, m.em * 2);
  const comeIn = 0.3;
  const slide = 0.2;
  const ride = (m.lip.x - m.start.x) / ((first.speed + second.speed) / 2);
  const away = (m.out.x - m.land.x) / Math.max(second.speed * 1.4, m.em * 4);

  // One jump: across at a steady pace, up and down under gravity, nose up
  // and then down, and the knees take the landing.
  const jump = (tl, at, from, to, t, level) =>
    tl
      .to(body, { scaleY: 1.06, duration: 0.12, ease: "power2.out" }, at)
      .to(figure, { x: to.x, duration: t.air, ease: "none" }, at)
      .to(figure, { y: from.y - t.rise, duration: t.up, ease: "power1.out" }, at)
      .to(figure, { y: to.y, duration: t.down, ease: "power1.in" }, `${at}+=${t.up}`)
      .to(figure, { rotation: level - 18, duration: t.up + 0.06, ease: "power1.out" }, at)
      .to(figure, { rotation: level + 9, duration: t.down - 0.06, ease: "sine.inOut" }, `${at}+=${t.up + 0.06}`)
      .to(body, { scaleY: 0.92, duration: t.air * 0.5, ease: "power1.inOut" }, `${at}+=0.12`)
      .to(figure, { rotation: level, duration: 0.14, ease: "power2.out" }, `${at}+=${t.air}`)
      .to(body, { scaleY: 0.72, duration: 0.1, ease: "power2.out" }, `${at}+=${t.air}`)
      .to(body, { scaleY: 0.88, duration: 0.4, ease: "back.out(2.2)" }, `${at}+=${t.air + 0.1}`);

  const tl = gsap.timeline({ delay: 1.5 });
  tl.set(figure, { x: m.peak.x - pace * comeIn, y: -4, rotation: 24, scale: m.far, autoAlpha: 1 })
    .set(body, { scaleY: 0.92 })
    // in at the top left, down onto the peak
    .to(figure, { x: m.peak.x, duration: comeIn, ease: "none" })
    .to(figure, { y: m.peak.y, duration: comeIn, ease: "power1.in" }, "<")
    .addLabel("peak")
    .to(body, { scaleY: 0.74, duration: 0.08, ease: "power2.out" }, "peak")
    .to(body, { scaleY: 0.86, duration: 0.2, ease: "power2.out" }, "peak+=0.08")
    // down the mountain's flank
    .to(figure, { rotation: FLANK, duration: 0.08, ease: "power2.out" }, "peak")
    .to(figure, { x: m.foot.x, y: m.foot.y, duration: slide, ease: "power1.in" }, "peak")
    .addLabel("first", `peak+=${slide}`);
  // to the headline, growing as it comes near
  jump(tl, "first", m.foot, m.start, first, TILT);
  tl.to(figure, { scale: 1, duration: first.air, ease: "power1.in" }, "first")
    .addLabel("ride", `first+=${first.air}`)
    // along the word, down the slope
    .to(figure, { x: m.lip.x, y: m.lip.y, duration: ride, ease: "none" }, "ride")
    .addLabel("second", `ride+=${ride}`);
  // to the snow
  jump(tl, "second", m.lip, m.land, second, TILT);
  tl.addLabel("land", `second+=${second.air}`)
    // and out of the picture
    .to(figure, { x: m.out.x, y: m.out.y, duration: away, ease: "power1.in" }, "land")
    .set(figure, { autoAlpha: 0 });
  return tl;
}

// Starts the run on `figure` (.hh-skier-fig) and returns a function that stops
// it and puts the figure back as the stylesheet left it.
export default function ride(figure) {
  if (!figure) return () => {};
  const body = figure.querySelector(".hh-skier-body");
  const clear = () => gsap.set([figure, body], { clearProps: "all" });
  // The letters set the run, so wait for the headline's face.
  const fonts = document.fonts ? document.fonts.ready : Promise.resolve();
  const mm = gsap.matchMedia();

  mm.add("(prefers-reduced-motion: reduce)", () => {
    let over = false;
    const stand = () => {
      const m = !over && measure(figure);
      if (m) gsap.set(figure, { x: m.start.x, y: m.start.y, rotation: TILT, autoAlpha: 1 });
      else clear();
    };
    fonts.then(stand);
    window.addEventListener("resize", stand);
    return () => {
      over = true;
      window.removeEventListener("resize", stand);
      clear();
    };
  });

  mm.add("(prefers-reduced-motion: no-preference)", () => {
    let timeline = null;
    let over = false;
    fonts.then(() => {
      const m = !over && measure(figure);
      if (m) timeline = build(figure, m);
    });
    return () => {
      over = true;
      if (timeline) timeline.kill();
      clear();
    };
  });

  return () => mm.revert();
}
