let student = '';

function startGame() {
  const v = document.getElementById('studentName').value.trim();

  if (!v) {
    alert('😍لطفاً نام زیبایت  را بنویس.');
    return;
  }

  student = v;

  ['name1','name2','name3','name4'].forEach(id => {
    document.getElementById(id).textContent =
      '🌟 ' + student + ' عزیز، آماده‌ای؟';
  });

  goStage(1);
}


function goStage(n) {
  document.querySelectorAll('.screen').forEach(x => {
    x.classList.remove('active');
  });

  document.getElementById('stage' + n).classList.add('active');

  document.querySelectorAll('.dot').forEach((d,i) => {
    d.classList.toggle('on', i < n);
  });

  window.scrollTo({
    top: 0,
    behavior: 'smooth'
  });
}


function cheer() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();

    [523,659,784,1046].forEach((f,i) => {
      let o = ctx.createOscillator();
      let g = ctx.createGain();

      o.frequency.value = f;
      o.connect(g);
      g.connect(ctx.destination);

      g.gain.setValueAtTime(.0001,ctx.currentTime+i*.12);
      g.gain.exponentialRampToValueAtTime(.12,ctx.currentTime+i*.12+.03);
      g.gain.exponentialRampToValueAtTime(.0001,ctx.currentTime+i*.12+.18);

      o.start(ctx.currentTime+i*.12);
      o.stop(ctx.currentTime+i*.12+.2);
    });

  } catch(e) {}
}


function fireworks() {
  const box = document.getElementById('celebrate');
  const bits = ['🎉','✨','🎊','🌟','👏','🎈'];

  for (let i=0; i<42; i++) {
    let s = document.createElement('span');

    s.className = 'confetti';
    s.textContent = bits[Math.floor(Math.random()*bits.length)];
    s.style.left = Math.random()*100+'%';
    s.style.top = (-5-Math.random()*25)+'px';
    s.style.animationDelay = Math.random()*.6+'s';

    box.appendChild(s);

    setTimeout(() => s.remove(),2600);
  }

  cheer();
}


function msg(id,text) {
  let e = document.getElementById(id);
  e.textContent = text;
  e.classList.add('show');
}


/* الگوی پروانه در مرحله اول */

const pattern = [
  [0,1,'#ff6fae'],
  [1,0,'#ffcf4b'],
  [1,2,'#ff6fae'],
  [2,1,'#ffcf4b'],
  [3,0,'#ff6fae'],
  [4,1,'#ffcf4b'],
  [4,3,'#ff6fae'],
  [5,2,'#ffcf4b']
];


function initSym() {
  let l = document.getElementById('leftHalf');
  let r = document.getElementById('rightHalf');

  l.innerHTML = '';
  r.innerHTML = '';

  for (let y=0; y<6; y++) {
    for (let x=0; x<4; x++) {

      let a = document.createElement('div');
      a.className = 'cell';

      let p = pattern.find(q => q[0]===y && q[1]===x);

      if (p) {
        a.classList.add('filled');
        a.style.background = p[2];
      }

      l.appendChild(a);

      let b = document.createElement('div');
      b.className = 'cell target';

      b.dataset.y = y;
      b.dataset.x = x;

      b.onclick = () => {
        b.classList.toggle('done');

        b.style.background = b.classList.contains('done')
          ? (pattern.find(q => q[0]===y && q[1]===3-x) || [0,0,'#ff6fae'])[2]
          : '#fff';
      };

      r.appendChild(b);
    }
  }
}


function resetSym() {
  document.querySelectorAll('#rightHalf .cell').forEach(c => {
    c.classList.remove('done');
    c.style.background = '#fff';
  });

  document.getElementById('res1').classList.remove('show');
}


function checkSym() {
  let targets = pattern.map(p => p[0]+','+(3-p[1]));

  let done = [...document.querySelectorAll('#rightHalf .cell.done')]
    .map(c => c.dataset.y+','+c.dataset.x);

  let ok = targets.length===done.length &&
           targets.every(x => done.includes(x));

  if (ok) {
    msg('res1','آفرین '+student+'! پروانه‌ات کاملاً قرینه شد. 👏👏');
    fireworks();
  } else {
    msg('res1','یک بار دیگر خانه‌ها را با دقت نگاه کن. تو می‌توانی!');
  }
}


/* مرحله دوم: نردبان و آجرها */
function makeLadders() {
  const counts = [7, 5, 8, 9];
  const colors = ['#9067c6', '#4a9bd2', '#62b67d', '#e79b46'];

  const area = document.getElementById('ladderArea');
  area.innerHTML = '';

  counts.forEach((n, i) => {
    const card = document.createElement('div');
    card.className = 'ladder-card';

    card.innerHTML = `
      <div class="ladder-title">نردبان ${i + 1}</div>

      <div class="ladder-art">
        <div class="ladder" style="border-color:${colors[i]}">
          ${Array.from({ length: n }, () => '<div class="rung"></div>').join('')}
        </div>

        <div class="bricks">
          ${Array.from({ length: n }, () => '<div class="brick"></div>').join('')}
        </div>
      </div>

      <input
        class="answer"
        inputmode="numeric"
        maxlength="2"
        aria-label="تعداد آجرها"
        placeholder="؟"
        data-answer="${n}"
      >

      <div class="legend">تعداد آجرها</div>
    `;

    area.appendChild(card);

    const ladder = card.querySelector('.ladder');
    const bricks = card.querySelector('.bricks');

    // ارتفاع نردبان دقیقاً برابر با ارتفاع آجرها
    const brickHeight = bricks.getBoundingClientRect().height;

    ladder.style.height = brickHeight + 'px';
    ladder.style.minHeight = '0';
    ladder.style.maxHeight = 'none';
  });
}



function clearLadders() {
  document.querySelectorAll('#ladderArea input').forEach(i => {
    i.value = '';
  });

  document.getElementById('res2').classList.remove('show');
}


function latinDigits(v) {
  return v
    .replace(/[۰-۹]/g,d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d))
    .replace(/[٠-٩]/g,d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d));
}


function checkLadders() {
  let ins = [...document.querySelectorAll('#ladderArea input')];

  let ok = ins.every(i =>
    latinDigits(i.value.trim()) === i.dataset.answer
  );

  if (ok) {
    msg('res2','چهار نردبان را درست شمردی، '+student+'! آفرین! 👏👏');
    fireworks();
  } else {
    msg('res2','به تعداد پله‌ها و آجرها دقت کن؛ هر نردبان را جداگانه بشمار.');
  }
}


/* مرحله سوم و چهارم: ماهی‌ها */

const fishShapes = [
  'circle',
  'square',
  'triangle',
  'moon',
  'star',
  'diamond',
  'oval',
  'rect',
  'ring'
];


function persianNumber(n) {
  return String(n).replace(/[0-9]/g,d => '۰۱۲۳۴۵۶۷۸۹'[Number(d)]);
}
function makeFish(areaId, startNumber, answerOffset, count = 9) {
  const area = document.getElementById(areaId);
  area.innerHTML = '';

  for (let i = 0; i < count; i++) {
    const shape = fishShapes[i % fishShapes.length];
    const shown = startNumber + i;
    const fish = ['🐟','🐠','🐡'][i % 3];

    const c = document.createElement('div');
    c.className = 'fishcard';

    const symbol =
      shape === 'triangle' ? '△' :
      shape === 'moon' ? '☾' :
      shape === 'star' ? '★' :
      shape === 'diamond' ? '◇' : '';

    c.innerHTML =
      '<span class="fish">' + fish + '</span>' +
      '<span class="fishnum">' + persianNumber(shown) + '</span>' +
      '<span class="shape ' + shape + '">' + symbol + '</span>' +
      '<input inputmode="numeric" maxlength="2" aria-label="پاسخ عددی" data-answer="' + (shown + answerOffset) + '" placeholder="؟">';

    area.appendChild(c);
  }
}




function clearFish(areaId,resultId) {
  document.querySelectorAll('#'+areaId+' input').forEach(i => {
    i.value = '';
  });

  document.getElementById(resultId).classList.remove('show');
}


function checkFishTask(areaId,resultId,kind) {
  const ins = [...document.querySelectorAll('#'+areaId+' input')];

  const ok = ins.length > 0 &&
    ins.every(i => latinDigits(i.value.trim()) === i.dataset.answer);

  if (ok) {
    msg(
      resultId,
      kind==='before'
        ? 'آفرین '+student+'! عددهای قبل را درست پیدا کردی! 🐠👏'
        : 'آفرین '+student+'! عددهای بعد را درست پیدا کردی! 🐠👏'
    );

    fireworks();

  } else {
    msg(
      resultId,
      kind==='before'
        ? 'به عدد روی هر ماهی نگاه کن و یک عدد کمتر از آن بنویس.'
        : 'به عدد روی هر ماهی نگاه کن و یک عدد بیشتر از آن بنویس.'
    );
  }
}


function checkFishBefore() {
  checkFishTask('fishArea','res3','before');
}


function checkFishAfter() {
  checkFishTask('fishArea4','res4','after');
}


/* پایان بازی */

function finishGame() {
  const ids = ['res1','res2','res3','res4'];

  const all = ids.every(id => {
    const x = document.getElementById(id);
    return x.classList.contains('show') && x.textContent.includes('آفرین');
  });

  document.getElementById('finishTitle').textContent =
    all
      ? 'قهرمان ریاضی، '+student+'!'
      : 'خسته نباشی '+student+'!';

  document.querySelectorAll('.screen').forEach(x => {
    x.classList.remove('active');
  });

  document.getElementById('finish').classList.add('active');

  fireworks();
}


/* آماده‌سازی بازی */

initSym();

makeLadders();

makeFish('fishArea',1,-1,9);

makeFish('fishArea4',0,1,9);
