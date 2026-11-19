const canvas = document.querySelector("canvas");
const ctx = canvas.getContext("2d");
const tau = 2 * Math.PI;
const points = [];
// A twisted toroidal ribbon sampled in fine longitudinal rows.
for (let row = 0; row < 86; row++) {
  const v = tau * row / 86;
  for (let i = 0; i < 310; i++) {
    const u = tau * i / 310;
    const twist = v + 1.5 * u;
    const ridge = .55 + .14 * Math.cos(3 * v);
    const radius = 1.04 + ridge * Math.cos(twist);
    const x = radius * Math.cos(u);
    const y = radius * Math.sin(u);
    const z = ridge * Math.sin(twist) + .32 * Math.sin(2 * u);
    const height = .76*y - .65*z;
    const depth = .65*y + .76*z;
    points.push([425+211*(.93*x+.36*height),365+211*(-.36*x+.93*height),depth,v]);
  }
}
points.sort((a,b)=>a[2]-b[2]);
for (const [x,y,z,v] of points) {
  ctx.fillStyle = 'hsl('+(260+11*Math.sin(v))+' 65% '+(44+17*z)+'%)';
  ctx.beginPath();
  ctx.arc(x,y,1.25+.35*z,0,tau);
  ctx.fill();
}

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
