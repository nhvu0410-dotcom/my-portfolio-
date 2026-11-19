const canvas = document.querySelector("canvas");
const ctx = canvas.getContext("2d");
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
const layers = [3, 4, 4, 3].map((size, layer) => {
  const x = 229 + 145 * layer;
  const y = 235 - 18 * layer;
  return Array.from({length: size}, (_, i) => ({
    x: x + (i % 2 - .5) * 30,
    y: y + (i - (size - 1) / 2) * 63
  }));
});

const examples = [
  {src: "dog.jpg", logits: [4.2, 1.3, -0.8]},
  {src: "cat.jpg", logits: [1.5, 4.4, -1.1]},
  {src: "car.jpg", logits: [-0.5, -0.7, 4.1]}
];
const photos = examples.map(({src}) => {
  const photo = new Image();
  photo.src = src;
  return photo;
});
const result = document.querySelector(".prediction");
const resultLabels = result.querySelectorAll("strong span");
const clamp = value => Math.min(1, Math.max(0, value));
const duration = 5900;
let elapsed = 0;

function dot(x, y, radius, fill) {
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, 2 * Math.PI);
  ctx.fillStyle = fill;
  ctx.fill();
}

function smooth(t) {
  return t * t * (3 - 2 * t);
}

// Horizontal tangents keep each signal on the same curve as its connection.
function onLink(from, to, t) {
  const dx = to.x - from.x;
  return {
    x: from.x + dx * (1.5 * t - 1.5 * t * t + t * t * t),
    y: from.y + (to.y - from.y) * smooth(t)
  };
}

function draw(time) {
  const sample = Math.floor(time / duration) % examples.length;
  const phase = time % duration;
  const logits = examples[sample].logits;
  const largest = Math.max(...logits);
  const prediction = logits.indexOf(largest);
  const active = (phase - 2600) / 650;
  const showResult = phase >= 4900;

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  layers.forEach((nodes, layer) => {
    const x = 229 + 145 * layer;
    const y = 235 - 18 * layer;
    const height = 29 + (nodes.length - 1) * 32;
    const glass = ctx.createLinearGradient(x - 50, y - height, x + 60, y + height);
    glass.addColorStop(0, "#ffffffeb");
    glass.addColorStop(.55, "#d4d5e480");
    glass.addColorStop(1, "#aaa4c968");
    ctx.beginPath();
    ctx.moveTo(x - 65, y - height - 32);
    ctx.lineTo(x + 65, y - height + 32);
    ctx.lineTo(x + 65, y + height + 32);
    ctx.lineTo(x - 65, y + height - 32);
    ctx.closePath();
    ctx.fillStyle = glass;
    ctx.fill();
    ctx.strokeStyle = "#aaa4bb";
    ctx.lineWidth = 2;
    ctx.stroke();
    const next = layers[layer + 1] || [];
    nodes.forEach((node, i) => {
      next.forEach((target, j) => {
        ctx.beginPath();
        ctx.moveTo(node.x, node.y);
        const mid = (node.x + target.x) / 2;
        ctx.bezierCurveTo(mid, node.y, mid, target.y, target.x, target.y);
        ctx.strokeStyle = active >= 2 && layer === 2 && j === prediction ? "#8061cbba" : "#77708955";
        ctx.lineWidth = 1.6;
        ctx.stroke();
        if (!reducedMotion.matches && (i + j) % 3 === 0) {
          const t = active - layer;
          if (t < 0 || t > 1) return;
          for (let k = 4; k >= 0; k--) {
            const point = onLink(node, target, clamp(t - k * .035));
            dot(point.x, point.y, 5 - k * .7, k ? "#926fec66" : "#7547d4");
          }
        }
      });
      const intensity = reducedMotion.matches ? 0 : clamp(1 - Math.abs(active - layer) * 1.9);
      if (intensity > 0) dot(node.x, node.y, 10 + 10 * intensity, "rgba(139,97,215," + .2 * intensity + ")");
      ctx.shadowColor = "#9886bc";
      ctx.shadowBlur = 7;
      dot(node.x, node.y, 9, active >= 3 && layer === 3 && i === prediction ? "#7a4ee5" : "#575270");
      ctx.shadowBlur = 0;
      dot(node.x - 1, node.y - 2, 4, "#eee8ff");
    });
  });
  const entry = reducedMotion.matches ? 0 : smooth(clamp(phase / 1850));
  const dissolve = clamp((phase - 1850) / 750);
  const x = 74 + 155 * entry;
  const y = 235 - 18 * Math.sin(Math.PI * entry);
  const size = 114 - 58 * entry;
  const photo = photos[sample];
  if (photo.naturalWidth && dissolve < 1) {
    ctx.save();
    ctx.globalAlpha = 1 - dissolve;
    ctx.beginPath();
    ctx.roundRect(x - size/2, y - size/2, size, size, 10);
    ctx.shadowColor = "#39304744";
    ctx.shadowBlur = 13;
    ctx.shadowOffsetY = 4;
    ctx.fillStyle = "#fff";
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;
    ctx.clip();
    const crop = Math.min(photo.naturalWidth, photo.naturalHeight);
    ctx.drawImage(photo, (photo.naturalWidth-crop)/2, (photo.naturalHeight-crop)/2, crop, crop, x-size/2, y-size/2, size, size);
    ctx.restore();
  }
  if (!reducedMotion.matches && dissolve > 0 && phase < 2800) {
    for (let k = 0; k < 36; k++) {
      const node = layers[0][k % 3];
      const t = smooth(dissolve);
      const scatter = Math.sin(Math.PI * t);
      const startX = x + (k % 6 - 2.5) * 9;
      const startY = y + (Math.floor(k / 6) - 2.5) * 9;
      dot(startX + (node.x - startX) * t + 13 * Math.sin(k) * scatter,
          startY + (node.y - startY) * t + 17 * Math.cos(k) * scatter,
          2.4 + t, k % 2 ? "#9472ce" : "#625080");
    }
  }
  const end = layers[3][prediction];
  if (active >= 3) {
    const progress = clamp((phase - 4550) / 350);
    ctx.beginPath();
    ctx.moveTo(end.x, end.y);
    ctx.lineTo(end.x + (755-end.x)*progress, end.y + (206-end.y)*progress);
    ctx.strokeStyle = "#8466c5";
    ctx.stroke();
  }
  result.hidden = !showResult;
  if (showResult && result.dataset.sample !== String(sample)) {
    result.dataset.sample = String(sample);
    resultLabels.forEach((label, i) => label.hidden = i !== prediction);
    const sum = logits.reduce((total, logit) => total + Math.exp(logit-largest), 0);
    result.querySelector("output").textContent = (100 / sum).toFixed(1) + "%";
  }
}

let frame;
let previous;
function animate(now) {
  if (previous !== undefined) elapsed += now - previous;
  previous = now;
  draw(elapsed);
  frame = requestAnimationFrame(animate);
}
function restart() {
  cancelAnimationFrame(frame);
  previous = undefined;
  if (!document.hidden) frame = requestAnimationFrame(animate);
}
document.addEventListener("visibilitychange", restart);
restart();
document.querySelector("#inquiry").addEventListener("submit", event => {
  event.preventDefault();
  const data = new FormData(event.currentTarget);
  const subject = "AI project inquiry from " + data.get("name");
  const body = [
    "Name: " + data.get("name"),
    "Email: " + data.get("email"),
    "Company: " + (data.get("company") || "Independent client"),
    "",
    data.get("brief")
  ].join("\r\n");
  location.href = "mailto:nhv0410@gmail.com?subject=" + encodeURIComponent(subject) +
    "&body=" + encodeURIComponent(body);
});
