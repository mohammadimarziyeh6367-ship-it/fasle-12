/* =====================================
   مرحله پنجم: الگوهای خطی
===================================== */

const lineTasks = {
  green: {
    color: "#43a15a",
    given: [
      [0,1],[1,1],[1,2],[2,2],
      [2,3],[3,3],[3,2],[4,2],
      [4,1],[5,1],[5,2],[6,2],
      [6,3],[7,3],[7,2],[8,2],
      [8,1]
    ],
    points: []
  },

  red: {
    color: "#d83242",
    given: [],
    points: []
  },

  blue: {
    color: "#159fc5",
    given: [],
    points: []
  }
};

function makeSegments(points) {
  const result = [];

  for (let i = 0; i < points.length - 1; i++) {
    result.push([points[i], points[i + 1]]);
  }

  return result;
}

function segmentKey(a, b) {
  const p1 = a.join(",");
  const p2 = b.join(",");

  return p1 < p2 ? p1 + "|" + p2 : p2 + "|" + p1;
}

/* مسیرهای ثابت کتاب و ادامه الگوها */

function prepareLinePatterns() {

  // ادامه الگوی سبز با تکرار همان مسیر
  const greenBase = [
    [0,1],[1,1],[1,2],[2,2],
    [2,3],[3,3],[3,2],[4,2],
    [4,1]
  ];
// الگوی سبز؛ بدون نقطه‌های تکراری
const greenBase = [
  [0,1],[1,1],[1,2],[2,2],
  [2,3],[3,3],[3,2],[4,2],
  [4,1]
];

const greenFull = [];

for (let shift = 0; shift <= 8; shift += 4) {
  greenBase.forEach(([x,y], index) => {
    // نقطهٔ اتصال تکراری حذف شود
    if (shift > 0 && index === 0) return;

    greenFull.push([x + shift, y]);
  });
}

lineTasks.green.full = makeSegments(greenFull);
lineTasks.green.given = makeSegments(greenFull.slice(0, 9));
  
    ...greenFull.slice(0, 9)
  ]);

  // الگوی قرمز: شکل Z
  const redFull = [];

  for (let x = 0; x <= 12; x += 2) {
    redFull.push(
      [[x,4],[x+1,4]],
      [[x+1,4],[x,5]],
      [[x,5],[x+1,5]]
    );
  }

  lineTasks.red.full = redFull;
  lineTasks.red.given = redFull.slice(0,9);

  // الگوی آبی: پیکان
  const blueFull = [];

  for (let x = 1; x <= 11; x += 2) {
    blueFull.push(
      [[x,6],[x+1,7]],
      [[x+1,7],[x,8]],
      [[x,8],[x+2,7]],
      [[x+2,7],[x,6]]
    );
  }

  lineTasks.blue.full = blueFull;
  lineTasks.blue.given = blueFull.slice(0,12);

  ["green","red","blue"].forEach(name => {
    const task = lineTasks[name];

    task.required = task.full.filter(segment => {
      const key = segmentKey(...segment);

      return !task.given.some(old =>
        segmentKey(...old) === key
      );
    });

    task.drawn = [];
    task.eraser = false;
  });
}

/* ساخت جدول */

function drawGrid(name) {
  const svg = document.getElementById(name + "Board");

  svg.innerHTML = "";

  // خطوط عمودی جدول، بدون فاصله
  for (let x = 0; x <= 13; x++) {
    svg.innerHTML += `
      <line class="grid-line"
        x1="${x}" y1="0"
        x2="${x}" y2="8"/>
    `;
  }

  // خطوط افقی جدول، بدون فاصله
  for (let y = 0; y <= 8; y++) {
    svg.innerHTML += `
      <line class="grid-line"
        x1="0" y1="${y}"
        x2="13" y2="${y}"/>
    `;
  }

  const task = lineTasks[name];

  task.given.forEach(segment => {
    svg.innerHTML += `
      <line class="fixed-line"
        stroke="${task.color}"
        x1="${segment[0][0]}"
        y1="${segment[0][1]}"
        x2="${segment[1][0]}"
        y2="${segment[1][1]}"/>
    `;
  });

  task.drawn.forEach(segment => {
    addUserLine(name, segment, false);
  });

  svg.onpointerdown = event => startLineDraw(event, name);
  svg.onpointerup = event => finishLineDraw(event, name);
}

/* تبدیل محل لمس به نزدیک‌ترین تقاطع جدول */

function getGridPoint(event, svg) {

  const rect = svg.getBoundingClientRect();

  const x = (event.clientX - rect.left) / rect.width * 13;
  const y = (event.clientY - rect.top) / rect.height * 8;

  return [
    Math.max(0, Math.min(13, Math.round(x))),
    Math.max(0, Math.min(8, Math.round(y)))
  ];
}

let drawingStart = null;

function startLineDraw(event, name) {

  const task = lineTasks[name];
  const svg = document.getElementById(name + "Board");

  if (task.eraser) {

    const target = event.target.closest(".user-line");

    if (target) {
      const index = Number(target.dataset.index);
      task.drawn.splice(index, 1);
      drawGrid(name);
    }

    return;
  }

  drawingStart = getGridPoint(event, svg);
}

function finishLineDraw(event, name) {

  const task = lineTasks[name];
  const svg = document.getElementById(name + "Board");

  if (task.eraser || !drawingStart) return;

  const end = getGridPoint(event, svg);
  const start = drawingStart;

  drawingStart = null;

  if (start[0] === end[0] && start[1] === end[1]) return;

  const segment = [start, end];
  const key = segmentKey(...segment);

  if (task.drawn.some(old =>
    segmentKey(...old) === key
  )) return;

  task.drawn.push(segment);

  drawGrid(name);
}

/* رسم خط دانش‌آموز */

function addUserLine(name, segment, add = true) {

  const svg = document.getElementById(name + "Board");
  const task = lineTasks[name];

  const line = document.createElementNS(
    "http://www.w3.org/2000/svg",
    "line"
  );

  line.setAttribute("class","user-line");
  line.setAttribute("stroke",task.color);

  line.setAttribute("x1",segment[0][0]);
  line.setAttribute("y1",segment[0][1]);
  line.setAttribute("x2",segment[1][0]);
  line.setAttribute("y2",segment[1][1]);

  const index = task.drawn.findIndex(old =>
    segmentKey(...old) === segmentKey(...segment)
  );

  line.dataset.index = index;

  svg.appendChild(line);
}

/* فعال و غیرفعال کردن پاک‌کن */

function toggleEraser(name) {

  const task = lineTasks[name];
  task.eraser = !task.eraser;

  const button = document.querySelector(
    `#${name}Board`
  ).parentElement.parentElement.querySelector(
    ".eraser-button"
  );

  button.classList.toggle("active",task.eraser);

  button.textContent = task.eraser
    ? "پاک‌کن فعال است"
    : "🧽 پاک‌کن";
}

/* بررسی مستقل هر الگو */

function checkLinePattern(name) {

  const task = lineTasks[name];

  const required = task.required.map(segment =>
    segmentKey(...segment)
  );

  const actual = task.drawn.map(segment =>
    segmentKey(...segment)
  );

  const correct =
    required.length === actual.length &&
    required.every(key => actual.includes(key));

  const result = document.getElementById(name + "Result");

  result.classList.add("show");

  if (correct) {

    result.textContent =
      "آفرین! الگو را درست ادامه دادی! 🌟👏";

    if (!task.completed) {
      task.completed = true;
      fireworks();
    }

  } else {

    result.textContent =
      "یک بار دیگر مسیر را بررسی کن. هر خط را می‌توانی با پاک‌کن اصلاح کنی. 🌱";
  }
}

/* آماده‌سازی مرحله پنجم */

prepareLinePatterns();

drawGrid("green");
drawGrid("red");
drawGrid("blue");
