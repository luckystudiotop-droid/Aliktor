/* ==========================================================
   ЛОГІКА ГАЧІ. Підключається на всіх сторінках після cards.js
   ========================================================== */

const STORAGE_KEY = 'mineshield_collection'; // { "ім'я карти": кількість }
const PITY_KEY = 'mineshield_pity';          // скільки круток без Legendary
const XP_KEY = 'mineshield_xp';              // весь зароблений досвід

/* ---------- Збереження (localStorage) ---------- */

function loadCollection() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
  } catch (error) {
    return {};
  }
}

function loadPity() {
  return Number(localStorage.getItem(PITY_KEY)) || 0;
}

function loadXp() {
  return Number(localStorage.getItem(XP_KEY)) || 0;
}

function saveState(state) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state.collection));
  localStorage.setItem(PITY_KEY, String(state.pity));
  localStorage.setItem(XP_KEY, String(state.xp));
}

// Повне скидання: колекція, pity і рівень (XP) обнуляються разом
function resetProgress() {
  localStorage.removeItem(STORAGE_KEY);
  localStorage.removeItem(PITY_KEY);
  localStorage.removeItem(XP_KEY);
}

/* ---------- Рівень ---------- */

// За загальним XP рахуємо рівень і прогрес до наступного.
// Рівень не зберігаємо окремо, тому він завжди збігається з XP.
function getLevelInfo(totalXp) {
  let level = 1;
  let remaining = totalXp;

  while (remaining >= xpToNext(level)) {
    remaining -= xpToNext(level);
    level++;
  }

  return { level, current: remaining, needed: xpToNext(level) };
}

/* ---------- Випадковість ---------- */

// Вибір рідкості за вагами. minRate: нижче цієї рідкості не випадає.
function rollRate(minRate = 1) {
  const rates = Object.keys(RATE_WEIGHTS).map(Number).filter(r => r >= minRate);
  const total = rates.reduce((sum, r) => sum + RATE_WEIGHTS[r], 0);
  let roll = Math.random() * total;

  for (const rate of rates) {
    roll -= RATE_WEIGHTS[rate];
    if (roll < 0) return rate;
  }
  return rates[rates.length - 1];
}

// Одна прокрутка: змінює state і повертає { card, isNew, xp }
function rollCard(state, minRate = 1) {
  state.pity++;
  const rate = state.pity >= PITY_LIMIT ? 4 : rollRate(minRate);
  if (rate === 4) state.pity = 0;

  const pool = CARDS.filter(card => card.rate === rate);
  const card = pool[Math.floor(Math.random() * pool.length)];

  state.collection[card.name] = (state.collection[card.name] || 0) + 1;

  const xp = XP_BY_RATE[rate];
  state.xp += xp;

  return { card, isNew: state.collection[card.name] === 1, xp };
}

// n прокруток; у десятці гарантовано хоча б одна Rare або краща
function pull(count) {
  const state = { collection: loadCollection(), pity: loadPity(), xp: loadXp() };
  const levelBefore = getLevelInfo(state.xp).level;
  const results = [];

  for (let i = 0; i < count; i++) {
    const isLast = i === count - 1;
    const hasRare = results.some(r => r.card.rate >= 2);
    const minRate = count === 10 && isLast && !hasRare ? 2 : 1;
    results.push(rollCard(state, minRate));
  }

  saveState(state);

  return {
    results,
    xpGained: results.reduce((sum, r) => sum + r.xp, 0),
    levelBefore,
    levelAfter: getLevelInfo(state.xp).level
  };
}

/* ==========================================================
   ГОЛОВНА СТОРІНКА
   ========================================================== */

function initIndex() {
  const banner = document.querySelector('.banner');
  const heroImage = document.querySelector('.banner__image');
  const caption = document.getElementById('banner-caption');
  const resultArea = document.getElementById('result-area');
  const levelBadge = document.getElementById('level');
  const levelText = document.getElementById('level-text');
  const xpBar = document.getElementById('xp-bar');
  const xpFill = document.getElementById('xp-fill');

  // Оновити плашку рівня і XP-смужку
  function renderLevel() {
    const info = getLevelInfo(loadXp());
    levelText.textContent = `Lv.${info.level}`;
    xpFill.style.width = `${(info.current / info.needed) * 100}%`;
    xpBar.title = `${info.current} / ${info.needed} XP`;
  }

  // Показати карту у вікні героя
  function showInHero(result, gain) {
    const { card, isNew } = result;
    const rarity = RARITIES[card.rate];

    banner.className = `banner banner--card rarity--${rarity.key}`;
    heroImage.src = card.img;
    heroImage.alt = card.name;

    // Підпис: перший рядок про карту, другий про досвід
    const line1 =
      `${'★'.repeat(card.rate)} ${card.name} · ${rarity.label}` + (isNew ? ' · NEW!' : '');
    let line2 = `+${gain.xpGained} XP`;
    if (gain.levelAfter > gain.levelBefore) {
      line2 += ` · LEVEL UP! Lv.${gain.levelAfter}`;
    }

    caption.hidden = false;
    caption.textContent = line1;
    const small = document.createElement('small');
    small.textContent = line2;
    small.style.display = 'block';
    caption.appendChild(small);

    // перезапуск анімації появи
    heroImage.classList.remove('pop');
    void heroImage.offsetWidth;
    heroImage.classList.add('pop');
  }

  // Мініатюри результатів у нижній панелі
  function showInFooter(results) {
    resultArea.innerHTML = '';
    results.forEach(({ card, isNew }) => {
      const item = document.createElement('div');
      item.className = `result rarity--${RARITIES[card.rate].key}`;
      if (isNew) item.classList.add('result--new');
      item.title = `${card.name} (${RARITIES[card.rate].label})`;

      const img = document.createElement('img');
      img.src = card.img;
      img.alt = card.name;
      item.appendChild(img);
      resultArea.appendChild(item);
    });
  }

  function run(count) {
    const gain = pull(count);
    // у героя показуємо найрідкіснішу карту з круток
    const best = gain.results.reduce((a, b) => (b.card.rate > a.card.rate ? b : a));

    showInHero(best, gain);
    showInFooter(gain.results);
    renderLevel();

    if (gain.levelAfter > gain.levelBefore) {
      levelBadge.classList.remove('level-up');
      void levelBadge.offsetWidth;
      levelBadge.classList.add('level-up');
    }
  }

  document.getElementById('single-btn').addEventListener('click', () => run(1));
  document.getElementById('ten-btn').addEventListener('click', () => run(10));

  renderLevel();
}

/* ==========================================================
   СТОРІНКА COLLECTION
   ========================================================== */

function initCollection() {
  const grid = document.getElementById('collection-grid');
  const counter = document.getElementById('collected-counter');
  const filters = document.querySelectorAll('.filter');
  const resetBtn = document.getElementById('reset-btn');
  let activeFilter = 'all';

  function render() {
    const collection = loadCollection();
    // спочатку рідкісніші
    const sorted = [...CARDS].sort((a, b) => b.rate - a.rate);
    let owned = 0;

    grid.innerHTML = '';
    sorted.forEach(card => {
      const rarity = RARITIES[card.rate];
      const count = collection[card.name] || 0;
      if (count > 0) owned++;

      if (activeFilter !== 'all' && activeFilter !== rarity.key) return;

      const li = document.createElement('li');
      li.className = `card rarity--${rarity.key}` + (count ? '' : ' card--locked');
      li.dataset.rarity = rarity.key;

      li.innerHTML = count
        ? `<div class="card__art"><img src="${card.img}" alt="${card.name}"></div>
           <h3 class="card__name">${card.name}</h3>
           <span class="tag">${rarity.label}</span>
           <span class="card__count">x${count}</span>`
        : `<div class="card__art" aria-hidden="true">?</div>
           <h3 class="card__name">???</h3>
           <span class="tag">${rarity.label}</span>`;

      grid.appendChild(li);
    });

    counter.textContent = `${owned} / ${CARDS.length}`;
  }

  filters.forEach(button => {
    button.addEventListener('click', () => {
      filters.forEach(b => b.classList.remove('is-active'));
      button.classList.add('is-active');
      activeFilter = button.dataset.filter;
      render();
    });
  });

  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      if (confirm('Скинути колекцію і рівень?')) {
        resetProgress();
        render();
      }
    });
  }

  render();
}

/* ==========================================================
   СТОРІНКА RATES: підставляємо імена карт з бази
   ========================================================== */

function initRates() {
  document.querySelectorAll('tr[data-rate]').forEach(row => {
    const rate = Number(row.dataset.rate);
    const names = CARDS.filter(card => card.rate === rate).map(card => card.name);
    row.querySelector('.rates-items').textContent = names.join(', ');
  });
}

/* ---------- Запуск: що саме ініціалізувати, залежить від сторінки ---------- */

if (document.getElementById('single-btn')) initIndex();
if (document.getElementById('collection-grid')) initCollection();
if (document.querySelector('tr[data-rate]')) initRates();
