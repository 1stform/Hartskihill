import { useEffect, useRef } from "react";

// A still, layered winter landscape behind the run. All coordinates below
// are fractions of the sky so the ridge stays aligned with the snow line.
function paint(canvas, width, height) {
  const scale = Math.min(window.devicePixelRatio, 2);
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(height * scale);
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.scale(scale, scale);

  // Keep the same stars and trees on resize.
  let seed = 57;
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const small = width <= 640;
  const unit = Math.min(width / 3, height);
  const polygon = (color, points) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    for (const [x, y] of points) ctx.lineTo(x * width, y * height);
    ctx.closePath();
    ctx.fill();
  };

  for (let i = 0; i < (small ? 68 : 160); i++) {
    const x = random() * width;
    const y = random() * height * (x > width * 0.72 ? 0.48 : small ? 0.21 : 0.37);
    const r = 0.3 + random() * 0.9;
    ctx.fillStyle = `rgba(255,255,245,${random() * 0.7 + 0.15})`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, 2 * Math.PI);
    ctx.fill();
    if (i % 17 === 0) {
      ctx.fillRect(x - 2.6, y - 0.35, 5.2, 0.7);
      ctx.fillRect(x - 0.35, y - 3.4, 0.7, 6.8);
    }
  }

  const moonX = width * (small ? 0.87 : 0.765);
  const moonY = height * (small ? 0.21 : 0.20);
  const radius = unit * 0.072;
  const glow = ctx.createRadialGradient(moonX, moonY, radius, moonX, moonY, radius * 3);
  glow.addColorStop(0, "rgba(255,231,184,0.19)");
  glow.addColorStop(1, "rgba(255,231,184,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, width, height);
  ctx.fillStyle = "#ffedca";
  ctx.beginPath();
  ctx.arc(moonX, moonY, radius, 0, 2 * Math.PI);
  ctx.fill();

  // Set the peaks lower on phones to leave room for the wider lettering.
  const points = (pairs) => pairs.map(([x,y]) => [x, small ? 0.32 + 0.68 * y : y]);
  polygon("#6074b4", points([[0,.74],[.09,.46],[.15,.58],[.24,.47],[.43,.71],
    [.56,.52],[.61,.57],[.71,.32],[.74,.4],[.76,.38],[.81,.5],[.92,.36],[1,.51],[1,1],[0,1]]));
  polygon("#364f91", points([[0,.54],[.05,.45],[.07,.49],[.1,.48],[.15,.63],[.28,.68],
    [.49,.77],[.6,.65],[.64,.53],[.66,.54],[.7,.44],[.73,.48],[.8,.29],[.814,.34],
    [.83,.36],[.87,.5],[.9,.54],[.94,.48],[.956,.49],[1,.35],[1,1],[0,1]]));
  polygon("#a2b4dc", points([[.73,.48],[.8,.29],[.78,.42],[.775,.398],[.747,.51],[.752,.46],[.716,.55]]));
  polygon("#718bc5", points([[.8,.29],[.814,.34],[.83,.36],[.87,.5],[.826,.408],[.834,.46],[.81,.37],[.804,.43]]));
  polygon("#9aabda", points([[.59,.66],[.70,.44],[.687,.5],[.68,.493],[.657,.574],[.66,.54]]));
  polygon("#8da4d5", points([[.94,.53],[1,.35],[.984,.45],[.98,.43]]));
  polygon("#213a77", points([[0,.56],[.1,.63],[.43,.8],[.67,.67],[.734,.57],[.745,.59],[.802,.45],[.865,.61],[.94,.53],[1,.55],[1,1],[0,1]]));

  // Graduated stands of spruce give the hill depth without moving as
  // the visitor scrolls. Each stand follows its own rolling contour.
  for (const [count, color, level, size] of [
    [280, "#172f60", .66, .078],
    [145, "#0c2146", .8, .16],
  ]) {
    const ground = (x) => (small ? .15 : 0) + level - .065 * Math.cos(15 * x) - .09 * x;
    for (let i = 0; i < count; i++) {
      const x = i / count;
      const y = ground(x);
      const h = unit * size * (.22 + random());
      const w = h * (.11 + random() * .09) / width;
      polygon(color, [[x,y-h/height],[x-w,y+.01],[x+w,y+.01]]);
    }
    polygon(color, [...Array.from({length:count+1},(_,i) => [i/count,ground(i/count)]),[1,1],[0,1]]);
  }
  // Keep white lettering legible across the distant peaks.
  const shade = ctx.createLinearGradient(0, 0, width, 0);
  shade.addColorStop(0, "rgba(9,24,63,.46)");
  shade.addColorStop(small ? .74 : .58, "rgba(12,31,78,.61)");
  shade.addColorStop(small ? .86 : .73, "rgba(12,31,78,0)");
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, width, height);
}

export default function WinterSky() {
  const scene = useRef(null);
  useEffect(() => {
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(([{contentRect: {width, height}}]) => {
      if (width && height) paint(scene.current, width, height);
    });
    observer.observe(scene.current);
    return () => observer.disconnect();
  }, []);
  return <canvas className="hh-landscape" ref={scene} aria-hidden="true" />;
}
