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
const playback = document.querySelector("#playback");
const clamp = value => Math.min(1, Math.max(0, value));
const duration = 7500;
let elapsed = reducedMotion.matches ? 5500 : 0;
let paused = reducedMotion.matches;

function dot(x, y, radius, fill) {
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, 2 * Math.PI);
  ctx.fillStyle = fill;
  ctx.fill();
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
    glass.addColorStop(0, "#fbfcffdf");
    glass.addColorStop(.55, "#d4d5e480");
    glass.addColorStop(1, "#acaec872");
    ctx.beginPath();
    ctx.moveTo(x - 65, y - height - 32);
    ctx.lineTo(x + 65, y - height + 32);
    ctx.lineTo(x + 65, y + height + 32);
    ctx.lineTo(x - 65, y + height - 32);
    ctx.closePath();
    ctx.fillStyle = glass;
    ctx.fill();
    ctx.strokeStyle = "#999dad";
    ctx.lineWidth = 2;
    ctx.stroke();
    const next = layers[layer + 1] || [];
    nodes.forEach((node, i) => {
      next.forEach((target, j) => {
        ctx.beginPath();
        ctx.moveTo(node.x, node.y);
        ctx.lineTo(target.x, target.y);
        ctx.strokeStyle = active >= 2 && layer === 2 && j === prediction ? "#8061cbba" : "#746c9b68";
        ctx.lineWidth = 1.6;
        ctx.stroke();
        if ((i + j) % 3 === 0) {
          const t = active - layer;
          if (t < 0 || t > 1) return;
          dot(node.x + t * (target.x - node.x), node.y + t * (target.y - node.y), 3.6, "#7151e9");
        }
      });
      ctx.shadowColor = "#8971ff";
      ctx.shadowBlur = 13;
      dot(node.x, node.y, 9, active >= 3 && layer === 3 && i === prediction ? "#7a4ee5" : "#575270");
      ctx.shadowBlur = 0;
      dot(node.x - 1, node.y - 2, 4, "#eee8ff");
    });
  });
  const entry = clamp((phase - 700) / 1150);
  const dissolve = clamp((phase - 1850) / 750);
  const x = 74 + 155 * entry;
  const y = 235;
  const size = 114 - 58 * entry;
  const photo = photos[sample];
  if (photo.naturalWidth && dissolve < 1) {
    ctx.save();
    ctx.globalAlpha = 1 - dissolve;
    ctx.beginPath();
    ctx.roundRect(x - size/2, y - size/2, size, size, 9);
    ctx.clip();
    const crop = Math.min(photo.naturalWidth, photo.naturalHeight);
    ctx.drawImage(photo, (photo.naturalWidth-crop)/2, (photo.naturalHeight-crop)/2, crop, crop, x-size/2, y-size/2, size, size);
    ctx.restore();
  }
  if (dissolve > 0 && phase < 2800) {
    layers[0].forEach(node => dot(x + (node.x-x)*dissolve, y + (node.y-y)*dissolve, 7, "#8358e6"));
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
  if (!paused) frame = requestAnimationFrame(animate);
}
function restart() {
  cancelAnimationFrame(frame);
  previous = undefined;
  playback.children[0].hidden = paused;
  playback.children[1].hidden = !paused;
  if (!document.hidden) animate(performance.now());
}
playback.addEventListener("click", () => { paused = !paused; restart(); });
document.addEventListener("visibilitychange", restart);
reducedMotion.addEventListener("change", () => {
  paused = reducedMotion.matches;
  if (paused) elapsed = 5500;
  restart();
});
Promise.all(photos.map(photo => photo.decode().catch(() => {}))).then(restart);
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
