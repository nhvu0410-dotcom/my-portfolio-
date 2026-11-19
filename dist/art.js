const canvas = document.querySelector("canvas");
const ctx = canvas.getContext("2d");
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
const layers = [3, 4, 4, 2].map((size, layer) => {
  const x = 160 + 176 * layer;
  const y = 418 - 36 * layer;
  return Array.from({length: size}, (_, i) => ({
    x: x + (i % 2 - .5) * 30,
    y: y + (i - (size - 1) / 2) * 63
  }));
});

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
    const y = 418 - 36 * layer;
    const height = 65 + (nodes.length - 1) * 32;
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
        ctx.strokeStyle = "#746c9b68";
        ctx.lineWidth = 1.6;
        ctx.stroke();
        if ((i + j) % 3 === 0) {
          const t = (time / 3200 + i * .26 + j * .18 + layer * .33) % 1;
          dot(node.x + t * (target.x - node.x), node.y + t * (target.y - node.y), 3.6, "#7151e9");
        }
      });
      ctx.shadowColor = "#8971ff";
      ctx.shadowBlur = 13;
      dot(node.x, node.y, 9, "#575270");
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
