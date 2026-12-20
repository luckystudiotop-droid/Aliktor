/* ==========================================================
   БАЗА ДАНИХ КАРТОК
   rate: 1 = Common, 2 = Rare, 3 = Epic, 4 = Legendary
   Щоб додати карту: скопіюй рядок і зміни name, rate та img.
   ========================================================== */

const CARDS = [
  // ---- Legendary (rate 4) ----
  { name: 'Wyvernna',     rate: 2, img: 'img/cards/Wyvernna_card_ms3.jpg' },
  { name: 'Lord_kaktus',  rate: 2, img: 'img/cards/Lord_kaktus_card_ms3.jpg' },

  // ---- Epic (rate 3) ----
  { name: 'Klashraick',   rate: 1, img: 'img/cards/Klashraick_card_ms3.jpg' },
  { name: 'Snrgiraffe',   rate: 1, img: 'img/cards/Snrgiraffe_card_ms3.jpg' },
  { name: 'Pwgood',       rate: 4, img: 'img/cards/Pwgood_card_ms3.jpg' },

  // ---- Rare (rate 2) ----
  { name: 'Alfedov',      rate: 4, img: 'img/cards/Alfedov_card_ms3.jpg' },
  { name: 'Moddychat',    rate: 3, img: 'img/cards/Moddychat_card_ms3.jpg' },
  { name: 'PyHeK',        rate: 4, img: 'img/cards/PyHeK-card4.jpg' },
  { name: 'Secb',         rate: 3, img: 'img/cards/Secb_card_ms3.jpg' },
  { name: 'Venazar',      rate: 2, img: 'img/cards/Venazar_card_ms3.jpg' },

  // ---- Common (rate 1) ----
  { name: 'Dushenka',     rate: 1, img: 'img/cards/Dushenka_card_ms3.jpg' },
  { name: 'CapXenomorph',  rate: 3, img: 'img/cards/CapXenomorph_card_ms3.jpg' },
  { name: 'Just_s',       rate: 4, img: 'img/cards/Just_s_card_ms3.jpg' },
  { name: 'MartsComm',    rate: 3, img: 'img/cards/MartsComm_card.png' },
  { name: 'Novikoni',     rate: 4, img: 'img/cards/Novikoni_card.jpg' },
  { name: 'Sanhez',       rate: 2, img: 'img/cards/Sanhez-card4.jpg' },
  { name: 'Gel_mo',       rate: 3, img: 'img/cards/Gel_mo-card4.jpg' },
  { name: 'Bez_LS',       rate: 4, img: 'img/cards/Bez_LS_ms3.jpg' }
];

// Назви рідкостей (key збігається з CSS-класами .rarity--common тощо)
const RARITIES = {
  1: { key: 'common',    label: 'Common' },
  2: { key: 'rare',      label: 'Rare' },
  3: { key: 'epic',      label: 'Epic' },
  4: { key: 'legendary', label: 'Legendary' }
};

// Шанси випадіння у відсотках (сума = 100, як на сторінці Rates)
const RATE_WEIGHTS = { 1: 60, 2: 28, 3: 9, 4: 3 };

// Гарантія: Legendary не пізніше ніж за стільки круток
const PITY_LIMIT = 90;

// Досвід (XP) за кожну випалу карту залежно від рідкості
const XP_BY_RATE = { 1: 10, 2: 25, 3: 60, 4: 150 };

// Скільки XP потрібно, щоб піднятися з рівня level на level + 1
// (рівень 1 -> 100 XP, рівень 2 -> 150 XP, рівень 3 -> 200 XP ...)
function xpToNext(level) {
  return 100 + (level - 1) * 50;
}
