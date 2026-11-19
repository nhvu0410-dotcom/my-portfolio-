const canvas = document.querySelector("canvas");
const ctx = canvas.getContext("2d");
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
const layers = [3, 4, 4, 4].map((size, layer) => {
  const x = 160 + 176 * layer;
  const y = 235 - 18 * layer;
  return Array.from({length: size}, (_, i) => ({
    x: x + (i % 2 - .5) * 30,
    y: y + (i - (size - 1) / 2) * 63
  }));
});

const samples = [...document.querySelectorAll(".sample")];
const scores = [...document.querySelectorAll(".score")];
const exampleLogits = [
  [4.2, 1.3, -0.8, 0.2],
  [1.5, 4.4, -1.1, 0.3],
  [-0.5, -0.7, 4.1, 0.6],
  [0.1, -0.4, 0.7, 4.3]
];
let prediction = 0;
function selectSample(index) {
  const logits = exampleLogits[index];
  const max = Math.max(...logits);
  const weights = logits.map(value => Math.exp(value - max));
  const total = weights.reduce((sum, value) => sum + value, 0);
  prediction = logits.indexOf(max);
  samples.forEach((sample, i) => sample.setAttribute("aria-pressed", String(i === index)));
  scores.forEach((row, i) => {
    const percentage = (100 * weights[i] / total).toFixed(1) + "%";
    row.querySelector("output").textContent = percentage;
    row.querySelector("i").style.width = percentage;
    row.classList.toggle("winner", i === prediction);
  });
  draw(performance.now());
}

function dot(x, y, radius, fill) {
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, 2 * Math.PI);
  ctx.fillStyle = fill;
  ctx.fill();
}

function draw(time) {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  layers.forEach((nodes, layer) => {
    const x = 160 + 176 * layer;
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
        ctx.strokeStyle = layer === 2 && j === prediction ? "#8061cbba" : "#746c9b68";
        ctx.lineWidth = 1.6;
        ctx.stroke();
        if ((i + j) % 3 === 0) {
          const t = (time / 3200 + i * .26 + j * .18 + layer * .33) % 1;
          dot(node.x + t * (target.x - node.x), node.y + t * (target.y - node.y), 3.6, "#7151e9");
        }
      });
      ctx.shadowColor = "#8971ff";
      ctx.shadowBlur = 13;
      dot(node.x, node.y, 9, layer === 3 && i === prediction ? "#7a4ee5" : "#575270");
      ctx.shadowBlur = 0;
      dot(node.x - 1, node.y - 2, 4, "#eee8ff");
    });
  });
}

let frame;
function animate(time) {
  draw(time);
  if (!reducedMotion.matches) frame = requestAnimationFrame(animate);
}
function restart() {
  cancelAnimationFrame(frame);
  if (!document.hidden) animate(performance.now());
}
document.addEventListener("visibilitychange", restart);
reducedMotion.addEventListener("change", restart);
samples.forEach((sample, i) => sample.addEventListener("click", () => selectSample(i)));
selectSample(0);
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
