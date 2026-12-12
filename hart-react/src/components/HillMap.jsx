import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";

const places = [
  ["Magic carpet", "Beginner", 32, 62, "The moving carpet serves the learning area. A conveyor-only ticket is available. Anyone walking beside a learner on the hill needs a ticket too.", "/rates", "Conveyor rates"],
  ["Platter lift", "Check run signs", 51, 28, "Ask the lift attendant about loading and unloading. Check the posted difficulty of each run before riding up.", "/hours", "Check lift status"],
  ["Terrain park", "Freestyle features", 77, 42, "Start with small features that match your ability. Check the entrance signs and inspect landings before riding.", "/events", "Park events"],
  ["Rental shop", "Equipment pickup", 25, 84, "Pick up pre-booked gear at the base by the magic carpet. Staff can help with sizing. You can also buy your lift ticket here.", "/pre-book-equipment", "Reserve equipment"],
  ["Lodge", "Tickets and food", 66, 81, "The upstairs concession sells lift tickets. If you’re here to watch without a pass, stay in the lodge or parking lot.", "/contact", "Getting here"],
];

// An illustrated area index. Its landmarks are schematic, never route coordinates.
function draw(canvas) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.scale(2,2);
  const shape = (fill, path) => {
    ctx.fillStyle = fill;
    ctx.fill(new Path2D(path));
  };
  const stroke = (color, width, path) => {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.stroke(new Path2D(path));
  };
  ctx.fillStyle = "#96b5db";
  ctx.fillRect(0,0,720,510);
  shape("#5875a1","M0 62L85 14L113 30L141 19L214 55L365 7L425 34L500 11L629 67L674 25L720 56V200H0Z");
  shape("#e7eff7","M43 38L85 14L113 30L141 19L190 44L143 32L145 42L94 25L84 36L77 29Z");
  shape("#213d68","M0 58Q130 129 282 69T720 54V510H0Z");
  shape("#e3edf9","M0 196Q158 83 302 66T605 111L720 177V510H0Z");
  shape("#f9fbff","M330 67Q423 51 474 69Q422 136 517 234T542 374Q442 283 265 332T0 359V283Q231 232 330 67");
  shape("#c3d7ec","M310 67Q164 216 191 254T0 314V194Q122 93 310 67");
  shape("#f3f7fc","M0 406Q186 335 372 380T720 303V510H0Z");
  let seed = 157;
  const rand = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const tree = (x,y,h) => {
    ctx.save();
    ctx.translate(x,y);
    ctx.scale(h,h);
    shape("#8aa8cc","M0 0L.8 .16L.18 -.08Z");
    shape("#152e56","M0 -1L-.19 -.52L-.1 -.55L-.28 0H.28L.1 -.55L.19 -.52Z");
    shape("#325887","M0 -1L.19 -.52L.1 -.55L.28 0H0Z");
    shape("#abc5df","M0 -1L-.105 -.73L0 -.78L.10 -.74Z");
    ctx.restore();
  };
  for (let y=62;y<510;y+=8) {
    for (let x=0;x<720;x+=10) {
      const edge = x < 135+58*Math.sin(y/60) || x > 658 + 28*Math.sin(y/39);
      const island = (x>412+y*.23 && x<478+y*.16 && y<286) ||
        (x>279-y*.36 && x<304-y*.34 && y<236) || (y>467 && x>350);
      if (y>57 + 35*Math.cos(x/106) && rand() < .55 && (edge || island))
        tree(x+rand()*8,y,9+y*.058+rand()*13);
    }
  }
  stroke("#99b4d6",17,"M129 363L320 252");
  stroke("#234471",9,"M129 363L320 252");
  ctx.setLineDash([2,5]);
  stroke("#e1eeff",7,"M129 363L320 252");
  ctx.setLineDash([]);
  stroke("#29446c",2,"M364 52L352 356");
  for (let i=0; i<6; i++) {
    const x=364-i*2, y=52+i*60;
    stroke("#20375c",4,`M${x} ${y}v26 M${x-9} ${y}h18`);
    stroke("#ffc83d",3,`M${x-8} ${y+2}h16`);
  }
  for (let i=0;i<3;i++) {
    const x = 519 + 48*i, y=123 + 77*i;
    shape("#afc6e2",`M${x} ${y}l32 -6l24 18l-32 9Z`);
    stroke("#b55128",4,`M${x} ${y}l32 -6`);
  }
  function cabin(x,y,s) {
    ctx.save();
    ctx.translate(x,y);
    ctx.scale(s,s);
    shape("#a0badb","M0 0L38 12H122L87 -7Z");
    shape("#b34625","M0 0V-42L22 -65L46 -43V0Z");
    shape("#713439","M46 0V-43H92V0Z");
    shape("#233961","M-6 -40L22 -70H74L100 -40H47L22 -61L3 -40Z");
    shape("white","M23 -70H75L98 -46H46Z");
    shape("#f7ce61","M8 -34H35V-21H8Z M55 -34H66V-19H55Z M72 -34H83V-19H72Z");
    shape("#243457","M15 0V-16H27V0Z");
    ctx.restore();
  }
  cabin(199,425,.8);
  cabin(492,436,1.26);
  for (let i=0;i<42;i++) tree(rand()*720,488+rand()*56,28+rand()*55);
}

export default function HillMap() {
  const ref = useRef(null);
  const [selected, select] = useState(0);
  const [name, level,,, body, to, action] = places[selected];
  useEffect(() => {
    if (typeof Path2D !== "undefined") draw(ref.current);
  },[]);
  return (
    <section id="map" tabIndex={-1}>
      <h2 className="hill-title">Explore the hill</h2>
      <p>Illustrated area guide. Follow posted trail signs for routes, difficulty and closures.</p>
      <div className="map-layout">
        <div className="hill-map">
          <canvas ref={ref} width="1440" height="1020" aria-hidden="true" />
          {places.map(([label,,x,y],i) => (
            <button type="button" key={label} aria-label={`${i+1} · ${label}`} aria-pressed={selected === i}
              style={{left:x+"%",top:y+"%"}} onClick={() => select(i)}><span>{i+1}</span></button>
          ))}
        </div>
        <div className="map-legend">
          {places.map(([label],i) => (
            <button type="button" key={label} aria-pressed={selected === i} onClick={() => select(i)}>
              <b>{i+1}</b> {label}
            </button>
          ))}
          <div aria-live="polite" className="place-info">
            <h3>{name}</h3><strong>{level}</strong>
            <p>{body}</p><Link to={to}>{action}</Link>
          </div>
        </div>
      </div>
    </section>
  );
}
