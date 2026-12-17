'use strict';
const menu = document.querySelector('.menu');
menu?.addEventListener('click', () => {
  const open = document.querySelector('.nav').classList.toggle('open');
  menu.setAttribute('aria-expanded', String(open));
});
document.querySelector('[data-copy]')?.addEventListener('click', async () => {
  const status = document.querySelector('#copyStatus');
  try {
    await navigator.clipboard.writeText(location.href);
    status.textContent = 'Ссылка скопирована.';
  } catch {
    status.textContent = 'Скопируйте адрес из строки браузера.';
  }
});
document.querySelector('[data-print]')?.addEventListener('click', () => window.print());

const RECEPTION = {
  title: 'Свободная суббота.',
  payment: 'Оплата предполагается; размер оплаты вы определяете самостоятельно после встречи.',
  announcement: 'Дата и время приёма могут меняться. Каждую пятницу в своём Telegram-канале я сообщаю о предстоящем приёме, его переносе или отмене. Актуальное расписание также доступно на этой странице.',
  channel: 'https://t.me/MMuratPSY',
  day: 5,
  start: '18:00',
  end: '21:00'
};
const DAYS = ['Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница', 'Суббота', 'Воскресенье'];
const MONTHS = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];

function tashkentNow() {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Tashkent',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
    weekday: 'short'
  }).formatToParts(new Date());
  const get = (type) => parts.find((part) => part.type === type).value;
  const week = { Mon: 0, Tue: 1, Wed: 2, Thu: 3, Fri: 4, Sat: 5, Sun: 6 };
  return {
    year: Number(get('year')),
    month: Number(get('month')),
    day: Number(get('day')),
    hour: Number(get('hour')),
    minute: Number(get('minute')),
    weekday: week[get('weekday')]
  };
}

function shiftDate(year, month, day, days) {
  const date = new Date(Date.UTC(year, month - 1, day + days));
  return { year: date.getUTCFullYear(), month: date.getUTCMonth() + 1, day: date.getUTCDate() };
}

function nextSaturday(now) {
  let delta = (RECEPTION.day - now.weekday + 7) % 7;
  const [endHour, endMinute] = RECEPTION.end.split(':').map(Number);
  if (delta === 0 && (now.hour > endHour || (now.hour === endHour && now.minute >= endMinute))) delta = 7;
  return shiftDate(now.year, now.month, now.day, delta);
}

function receptionHtml(full) {
  const now = tashkentNow();
  const date = nextSaturday(now);
  const label = `${DAYS[RECEPTION.day]}, ${date.day} ${MONTHS[date.month - 1]} ${date.year}`;
  const status = `Ожидается подтверждение${full ? ' · уточнение в пятницу' : ''}`;
  const action = full
    ? '<button class="btn" disabled>Войти в приёмную</button>'
    : '<a class="btn" href="/contacts">Условия свободного приёма <span aria-hidden="true">↗</span></a>';
  const note = full ? '<p class="subtle" style="margin-top:15px">Подключение через зал ожидания Zoom. Продолжительность встречи определяется индивидуально.</p>' : '';
  return `<div class="reception"><div class="eyebrow">Еженедельный онлайн-приём</div><h2>${RECEPTION.title}</h2><div class="subtle">Ожидается подтверждение</div><div class="subtle" style="margin-bottom:6px">${label}</div><div class="time">${RECEPTION.start} — ${RECEPTION.end}</div><div class="subtle">Ташкентское время</div><div class="rule"></div><p style="font:23px/1.45 var(--serif)">Вход свободный.<br>Оплата свободная.</p><p>${RECEPTION.payment}</p><p>Индивидуальные встречи без предварительной записи.</p><p class="subtle">${RECEPTION.announcement}</p><div class="status" role="status"><span class="dot"></span>${status}</div>${action}<div><a class="btn" href="${RECEPTION.channel}" target="_blank" rel="noopener noreferrer">Объявления в Telegram ↗</a></div>${note}</div>`;
}

function paintReception() {
  for (const el of document.querySelectorAll('[data-reception]')) {
    const html = receptionHtml(el.dataset.reception === 'full');
    if (el.innerHTML !== html) el.innerHTML = html;
  }
}
if (document.querySelector('[data-reception]')) {
  paintReception();
  setInterval(paintReception, 30000);
}
