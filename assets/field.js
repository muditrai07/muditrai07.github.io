// Project a curved coordinate grid, then draw the near half of the orbit over it.
const canvas = document.querySelector("#field");
const pen = canvas.getContext("2d");
const tau = Math.PI * 2;

function surface(u, v) {
  const bump = (x, y, width, depth) =>
    Math.exp(-(((u - x) / width) ** 2 + ((v - y) / depth) ** 2));
  const z = 123 * bump(.19, -.22, .32, .49)
          - 90 * bump(-.27, .24, .38, .48)
          + 62 * bump(-.65, -.37, .28, .51)
          - 44 * bump(.73, -.1, .32, .65)
          + 35 * bump(.58, .73, .35, .4);
  return [300 + 226 * u + 65 * v, 182 + 83 * v - 29 * u - z];
}

function drawField() {
  const style = getComputedStyle(document.documentElement);
  const blue = style.getPropertyValue("--art");
  const paper = style.getPropertyValue("--paper");
  pen.setTransform(2, 0, 0, 2, 0, 0);
  pen.clearRect(0, 0, 600, 360);
  pen.fillStyle = pen.strokeStyle = blue;
  const dot = (x, y, r) => {
    pen.beginPath();
    pen.arc(x, y, r, 0, tau);
    pen.fill();
  };
  let seed = 631;
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  for (let i = 0; i < 205; i++) {
    const x = 300 + (random() - .5) * 552;
    const y = 180 + (random() - .5) * 334;
    const radius = Math.hypot((x - 300) / 295, (y - 180) / 183);
    pen.globalAlpha = Math.max(0, 1 - radius ** 4) * random() * .75;
    dot(x, y, .5 + random());
  }
  for (const [x,y,r] of [[118,85,5],[476,73,4],[440,287,5],[75,262,3],[229,36,3]]) {
    pen.globalAlpha = .8;
    pen.beginPath();
    pen.moveTo(x-r, y); pen.lineTo(x+r, y);
    pen.moveTo(x, y-r); pen.lineTo(x, y+r);
    pen.stroke();
  }
  const tilt = -.39;
  function orbit(front) {
    pen.save();
    pen.translate(300, 180);
    pen.rotate(tilt);
    pen.globalAlpha = .65;
    pen.lineWidth = 1;
    pen.setLineDash([3, 5]);
    pen.beginPath();
    pen.ellipse(0, 0, 265, 98, 0, front ? 0 : Math.PI, front ? Math.PI : tau);
    pen.stroke();
    pen.globalAlpha = 1;
    for (const a of (front ? [.33, 1.94] : [3.87, 5.34])) {
      dot(265 * Math.cos(a), 98 * Math.sin(a), a === 1.94 ? 6 : 4);
    }
    pen.restore();
  }
  orbit(false);
  const columns = 64, rows = 48;
  const gridRow = j => Array.from({length: columns+1}, (_, i) =>
    surface(2 * i / columns - 1, 2 * j / rows - 1));
  let last = gridRow(0);
  for (let j = 1; j <= rows; j++) {
    const row = gridRow(j);
    const fade = Math.min(j / 9, (rows + 1 - j) / 10, 1);
    pen.beginPath();
    for (const p of last) pen.lineTo(...p);
    for (let i = columns; i >= 0; i--) pen.lineTo(...row[i]);
    pen.closePath();
    pen.globalAlpha = .76 * fade;
    pen.fillStyle = paper;
    pen.fill();
    pen.fillStyle = blue;
    pen.globalAlpha = .075 * fade;
    pen.fill();
    pen.lineWidth = .86;
    for (let i = 0; i <= columns; i++) {
      pen.globalAlpha = .75 * fade * Math.min(i / 10, (columns - i) / 10, 1);
      pen.beginPath();
      pen.moveTo(...last[i]);
      pen.lineTo(...row[i]);
      if (i < columns) pen.lineTo(...row[i+1]);
      pen.stroke();
    }
    last = row;
  }
  orbit(true);
}
drawField();
new MutationObserver(drawField).observe(document.documentElement, {attributes:true, attributeFilter:["data-theme"]});
