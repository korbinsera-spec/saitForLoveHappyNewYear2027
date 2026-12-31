// ================= НАСТРОЙКИ: меняйте здесь =================
const SANTA_TEXT = 'Санта принёс вам подарки, проверьте ёлку!';

// Подарки слева направо. type: 'image' (картинка) или 'note' (записка)
const GIFTS = [
  { ribbon: '#b3121f', type: 'image', src: 'img/heart.png', alt: 'Открытка с сердечком' },
  { ribbon: '#d4202c', type: 'image', src: 'img/clover.jpg', alt: 'Букет клевера' },
  { ribbon: '#0f5a3c', type: 'image', src: 'img/cage.png', alt: 'Золотая клетка' },
  { ribbon: '#17714c', type: 'image', src: 'img/letter.jpg', alt: 'Золотая клетка' },
];

const SNOW_COUNT = 220;    // количество снежинок
const SNOW_SPEED = 0.0006; // скорость падения

// ================= Элементы страницы =================
const $ = (selector) => document.querySelector(selector);
const stage = $('#stage');
const giftsBox = $('#gifts');
const overlay = $('#overlay');
const card = $('#card');

// ================= Подгонка фона под экран =================
const BG_RATIO = 2094 / 1140; // ширина / высота картинки tree.jpg
const TREE_X = 0.759;         // где стоит ёлка (доля ширины картинки)

function fitStage() {
  // фон всегда закрывает весь экран
  const width = Math.max(innerWidth, innerHeight * BG_RATIO);
  const height = width / BG_RATIO;
  // сдвигаем так, чтобы ёлка оставалась в кадре (важно для телефонов)
  const left = Math.min(0, Math.max(innerWidth - width, innerWidth / 2 - TREE_X * width));

  Object.assign(stage.style, {
    width: width + 'px',
    height: height + 'px',
    left: left + 'px',
    top: innerHeight - height + 'px',
  });

  // размер подарков и центр ряда (не даём выйти за край экрана)
  const size = Math.min(height * 0.11, innerWidth * 0.19);
  const halfRow = 2 * size + 16;
  giftsBox.style.setProperty('--size', size + 'px');
  giftsBox.style.left = Math.max(halfRow - left, Math.min(TREE_X * width, innerWidth - left - halfRow)) + 'px';
}
addEventListener('resize', fitStage);
fitStage();

// ================= Всплывающее окно =================
let santaWasRead = false; // подарки появляются только после записки

const openedGifts = new Set(); // номера открытых подарков (без повторов)

function showGreeting() {
  if ($('#greeting')) return; // надпись уже есть

  const greeting = document.createElement('div');
  greeting.id = 'greeting';
  greeting.textContent = 'С Новым годом!\n          Я тебя люблю!';
  document.body.append(greeting);
}

function openCard({ type, src, alt, text }) {
  const element = document.createElement(type === 'image' ? 'img' : 'div');
  if (type === 'image') {
    element.src = src;
    element.alt = alt;
  } else {
    element.className = 'note';
    element.textContent = text;
  }
  card.replaceChildren(element);
  overlay.hidden = false;
  $('#close').focus();
}

function closeCard() {
  overlay.hidden = true;
  if (santaWasRead) showGifts();
  if (openedGifts.size === GIFTS.length) showGreeting();
}

// ================= Подарки =================
function showGifts() {
  if (giftsBox.children.length) return; // уже на месте

  GIFTS.forEach((gift, index) => {
    const button = document.createElement('button');
    button.className = 'gift';
    button.style.setProperty('--ribbon', gift.ribbon);
    button.style.animationDelay = index * 0.25 + 's'; // падают по очереди
    button.setAttribute('aria-label', 'Подарок ' + (index + 1));
    button.addEventListener('click', () => {
      openedGifts.add(index); // запоминаем, что подарок открыт
      openCard(gift);
    });
    giftsBox.append(button);
  });
}

// ================= Кнопки и клавиши =================
$('#tab').addEventListener('click', () => {
  santaWasRead = true;
  openCard({ type: 'note', text: SANTA_TEXT });
});
$('#close').addEventListener('click', closeCard);
overlay.addEventListener('click', (event) => {
  if (event.target === overlay) closeCard(); // клик по затемнению
});
addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && !overlay.hidden) closeCard();
});

// ================= Снег =================
const canvas = $('#snow');
const ctx = canvas.getContext('2d');

// x и y заданы долями экрана (0..1), r это радиус, phase сдвиг покачивания
const flakes = Array.from({ length: SNOW_COUNT }, () => ({
  x: Math.random(),
  y: Math.random(),
  r: Math.random() * 2.6 + 0.6,
  phase: Math.random() * 7,
}));

function drawSnow(time) {
  if (canvas.width !== innerWidth || canvas.height !== innerHeight) {
    canvas.width = innerWidth;
    canvas.height = innerHeight;
  }
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = '#fff';

  for (const flake of flakes) {
    flake.y = (flake.y + flake.r * SNOW_SPEED) % 1; // крупные падают быстрее
    const sway = Math.sin(time / 1400 + flake.phase) * 14;

    ctx.globalAlpha = 0.3 + flake.r / 5;
    ctx.beginPath();
    ctx.arc(flake.x * canvas.width + sway, flake.y * canvas.height, flake.r, 0, Math.PI * 2);
    ctx.fill();
  }
  requestAnimationFrame(drawSnow);
}
drawSnow(0);
