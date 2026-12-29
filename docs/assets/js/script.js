'use strict';

// ---------- languages ----------

const films = '<a class="films" href="#belet">', trains = '<a class="trains" href="#railways">',
  gift = '<a class="gift" href="#sowgatlar">', book = '<a class="book" href="#own">',
  orunDev = '<a href="https://play.google.com/store/apps/dev?id=6445267541927007326" target="_blank" rel="noopener">Orun Dev</a>';

// English is the text already in index.html
const translations = {
  ru: {
    nav_apps: 'Приложения', nav_experience: 'Опыт', nav_about: 'Обо мне', nav_contact: 'Контакты',
    role: 'Senior Android-разработчик из Ашхабада',
    see_apps: 'Смотреть приложения',
    write_me: 'Написать в Telegram',
    claim: `Я делаю Android-приложения, в которых жители Туркменистана смотрят ${films}кино</a>, покупают ${trains}билеты на поезд</a>, отправляют ${gift}подарки</a> и читают ${book}Коран</a>.`,
    aside: 'Ковёр тоже туркменский. Он состоит из узлов, как экран из пикселей. Проведите по нему рукой.',
    on_play: 'Открыть в Google Play',
    belet_text: 'Фильмы, сериалы, мультфильмы, музыка и прямые спортивные трансляции в одном приложении.',
    belet_fact: 'Больше миллиона установок в Google Play.',
    rail_text: 'Официальное приложение железных дорог страны. Маршрут, место и оплата билета прямо в телефоне.',
    rail_fact: 'Больше 100 000 установок в Google Play.',
    rail_route: 'Маршрут', rail_seat: 'Место', rail_ticket: 'Билет',
    gifts_text: 'Магазин подарков с доставкой. Выбираете подарок, добавляете открытку, скрываете цену, и курьер привозит его прямо к двери.',
    gifts_fact: 'Больше 50 000 установок в Google Play.',
    own_title: 'Мои собственные приложения',
    own_text: `Простые и полезные приложения, которые я выпускаю сам как ${orunDev}: одно для чтения Корана, другое помогает бросить курить.`,
    own_gurhan: 'Полный текст Корана на туркменском и турецком, с поиском, закладками и чтением без интернета.',
    own_quit: 'Считает дни без сигарет и помогает переждать пять минут, когда тянет закурить.',
    years_title: 'Шесть лет, четыре команды',
    job_role_dev: 'Android-разработчик', job_role_lead: 'Android-разработчик, тимлид',
    jan_when: 'Апрель 2023, работаю сейчас',
    jan_text: 'Фичи на Kotlin и Java от первого коммита до релиза. Перевёл локальное хранение на SQLite и Room, чтобы ключевые сценарии работали и без сети, и собрал переиспользуемый сетевой слой на Retrofit, убрав дублирование.',
    milli_when: 'Октябрь 2022 – март 2023',
    milli_text: 'Ключевые модули высоконагруженного приложения на MVVM и Clean Architecture. Переработал сеть и кеширование на Retrofit, Coroutines и Flow, вместе с backend и QA закрывал проблемы в продакшене.',
    portal_when: 'Март – октябрь 2022',
    portal_text: 'Новости и медиа на Retrofit и Room. Перевёл старые экраны на MVVM, подключил Firebase Analytics и отчёты о сбоях.',
    salam_when: 'Октябрь 2020 – март 2022',
    salam_text: 'Вёл Android-разработку нескольких приложений: планирование, архитектура, релизы. Внедрил Clean Architecture с Hilt и Dagger, ускорил запуск через профилирование, менторил junior-разработчиков.',
    stack_title: 'С чем я работаю',
    stack_lang: 'Язык', stack_arch: 'Архитектура', stack_async: 'Асинхронность', stack_net: 'Сеть', stack_data: 'Хранение', stack_wire: 'Внедрение зависимостей', stack_tools: 'Инструменты',
    about_title: 'Люблю работать в команде',
    about_text: 'Быстро нахожу общий язык с дизайнерами, backend и QA. Менторю junior-разработчиков, провожу code review и веду релиз, пока он не вышел и не стал стабильным.',
    edu_title: 'Образование',
    edu_text: 'Туркменский государственный институт экономики и управления, 2018–2023. Программирование, основы ПО, управление проектами.<br>2-я специализированная школа, Фарап, 2007–2018.',
    lang_title: 'Языки',
    lang_text: 'Туркменский родной. Русский продвинутый, английский и турецкий базовые.',
    born_title: 'Дата рождения', born_text: '12 октября 2000',
    contact_title: '«Салам» по-туркменски значит «привет». Ответьте мне.',
    email: 'Почта'
  },
  tr: {
    nav_apps: 'Uygulamalar', nav_experience: 'Deneyim', nav_about: 'Hakkımda', nav_contact: 'İletişim',
    role: 'Aşkabat’ta Senior Android geliştirici',
    see_apps: 'Uygulamaları gör',
    write_me: 'Telegram’dan yaz',
    claim: `Türkmenistan’da insanların ${films}film</a> izlediği, ${trains}tren bileti</a> aldığı, ${gift}hediye</a> gönderdiği ve ${book}Kur’an</a> okuduğu Android uygulamaları yapıyorum.`,
    aside: 'Halı da Türkmen halısı. Ekran nasıl piksellerden oluşuyorsa, o da düğümlerden oluşuyor. Elinizi üzerinde gezdirin.',
    on_play: 'Google Play’de aç',
    belet_text: 'Film, dizi, çizgi film, müzik ve canlı spor tek uygulamada.',
    belet_fact: 'Google Play’de bir milyondan fazla yükleme.',
    rail_text: 'Ülkenin resmî demiryolu uygulaması. Güzergâhı seç, koltuğu seç, bileti telefondan öde.',
    rail_fact: 'Google Play’de 100.000’den fazla yükleme.',
    rail_route: 'Güzergâh', rail_seat: 'Koltuk', rail_ticket: 'Bilet',
    gifts_text: 'Teslimatlı hediye mağazası. Hediyeyi seçin, not ekleyin, fiyatı gizleyin, kurye kapıya kadar götürsün.',
    gifts_fact: 'Google Play’de 50.000’den fazla yükleme.',
    own_title: 'Kendi uygulamalarım',
    own_text: `${orunDev} adıyla kendim yayımladığım basit ve faydalı uygulamalar: biri Kur’an okumak, diğeri sigarayı bırakmak için.`,
    own_gurhan: 'Türkmence ve Türkçe Kur’an’ın tam metni; arama, yer imi ve çevrimdışı okuma ile.',
    own_quit: 'Sigarasız günleri sayar, canın sigara çektiğinde beş dakikayı atlatmana yardım eder.',
    years_title: 'Altı yıl, dört ekip',
    job_role_dev: 'Android geliştirici', job_role_lead: 'Android geliştirici, ekip lideri',
    jan_when: 'Nisan 2023’ten beri',
    jan_text: 'İlk commit’ten yayına kadar Kotlin ve Java ile özellikler. Temel akışlar çevrimdışı da çalışsın diye yerel depolamayı SQLite ve Room’a taşıdım, kod tekrarını azaltan yeniden kullanılabilir Retrofit katmanları kurdum.',
    milli_when: 'Ekim 2022 – Mart 2023',
    milli_text: 'Yoğun trafikli bir uygulamanın temel modülleri, MVVM ve Clean Architecture ile. Ağ ve önbelleği Retrofit, Coroutines ve Flow ile yeniledim, canlıdaki sorunları backend ve QA ile çözdüm.',
    portal_when: 'Mart – Ekim 2022',
    portal_text: 'Retrofit ve Room ile haber ve medya özellikleri. Eski ekranları MVVM’e taşıdım, Firebase Analytics ve çökme raporlarını bağladım.',
    salam_when: 'Ekim 2020 – Mart 2022',
    salam_text: 'Birden çok uygulamada Android geliştirmeyi yönettim: planlama, mimari, teslimat. Hilt ve Dagger ile Clean Architecture’a geçirdim, profil çıkararak açılışı hızlandırdım, junior geliştiricilere mentorluk yaptım.',
    stack_title: 'Neyle çalışıyorum',
    stack_lang: 'Dil', stack_arch: 'Mimari', stack_async: 'Asenkron', stack_net: 'Ağ', stack_data: 'Depolama', stack_wire: 'Bağımlılıklar', stack_tools: 'Araçlar',
    about_title: 'Ekip işini severim',
    about_text: 'Tasarımcılar, backend ve QA ile çabuk uyum sağlarım. Junior geliştiricilere mentorluk yapar, kod inceler, sürüm yayınlanıp oturana kadar başında dururum.',
    edu_title: 'Eğitim',
    edu_text: 'Türkmen Devlet Ekonomi ve Yönetim Enstitüsü, 2018–2023. Programlama, yazılım temelleri, proje yönetimi.<br>2. Uzmanlık Okulu, Farap, 2007–2018.',
    lang_title: 'Diller',
    lang_text: 'Ana dilim Türkmence. Rusça ileri, İngilizce ve Türkçe temel seviyede.',
    born_title: 'Doğum tarihi', born_text: '12 Ekim 2000',
    contact_title: '“Salam” Türkmence merhaba demek. Siz de yazın.',
    email: 'E-posta'
  }
};

const texts = [...document.querySelectorAll('[data-i18n]')];
translations.en = Object.fromEntries(texts.map(el => [el.dataset.i18n, el.innerHTML]));

function applyLanguage(lang) {
  if (!translations[lang]) lang = 'en';
  for (const el of texts) el.innerHTML = translations[lang][el.dataset.i18n];
  document.documentElement.lang = lang;
  for (const b of document.querySelectorAll('[data-lang]')) b.setAttribute('aria-pressed', b.dataset.lang === lang);
}

for (const b of document.querySelectorAll('[data-lang]')) b.addEventListener('click', () => {
  applyLanguage(b.dataset.lang);
  localStorage.setItem('site-language', b.dataset.lang);
});
applyLanguage(localStorage.getItem('site-language') || 'en');


// ---------- carpets ----------

const { Rug, icon, heroPattern, salamPattern, yearsPattern } = Carpet;
const $ = s => document.querySelector(s);
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

for (const name of ['films', 'trains', 'gift', 'book'])
  document.documentElement.style.setProperty(`--icon-${name}`, `url(${icon(name)})`);

function hero() {
  document.documentElement.classList.remove('no-rug');
  const stage = $('.stage'), view = $('.view'), copy = $('.hero');
  let place = null;
  const rug = new Rug($('#hero-rug'), heroPattern, {
    surface: view,
    onlayout(r) {
      copy.style.setProperty('--copy-x', r.pattern.layout.left * 100 + '%');
      copy.style.setProperty('--copy-r', r.pattern.layout.right * 100 + '%');
      copy.style.setProperty('--copy-y', r.pattern.layout.copy * r.rows * r.cell + 'px');
      if (place) place();
    }
  });
  copy.classList.add('woven-name');

  if (still) return;

  // first the carpet rolls out over the page; after that the scroll rolls it back up
  let unrolled = scrollY > 50 ? 1 : 0;
  place = function () {
    const travel = stage.offsetHeight - view.offsetHeight;
    const scrolled = Math.min(1, Math.max(0, scrollY / travel));
    const p = Math.max(0, (scrolled - .04) / .8);
    const gone = rug.radius(0) * 3.4;
    const y = Math.min(rug.length * 1.001 - (rug.length + gone) * p, -gone + (rug.length + gone) * unrolled);
    rug.roll = p <= 0 && unrolled === 1 ? Infinity : y;
    const covered = rug.roll === Infinity ? 0 : Math.max(0, rug.length - (y - rug.radius(y)));
    copy.style.clipPath = covered ? `inset(0 0 ${covered}px 0)` : '';
    copy.style.visibility = covered >= rug.length ? 'hidden' : '';
    rug.draw();
  };
  place();
  addEventListener('scroll', place, { passive: true });
  // brushing with the button held must not select the text underneath
  view.addEventListener('selectstart', e => { if (rug.roll > 0) e.preventDefault(); });

  if (!unrolled) {
    const t0 = performance.now(), time = 1500;
    requestAnimationFrame(function step(t) {
      const k = Math.min(1, Math.max(0, (t - t0) / time));
      unrolled = k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
      place();
      if (k < 1) requestAnimationFrame(step);
    });
  }

  // tabbing to a link that lies under the carpet rolls it away first
  $('.under').addEventListener('focusin', () => {
    if (rug.roll > 0) scrollTo({ top: stage.offsetTop + stage.offsetHeight - innerHeight, behavior: 'instant' });
  });
}

function closing() {
  const canvas = $('#salam-rug');
  const rug = new Rug(canvas, salamPattern, { fringe: 46 });
  if (still) return;
  const place = () => {
    const top = canvas.getBoundingClientRect().top;
    const p = Math.min(1, Math.max(0, (innerHeight * .92 - top) / (innerHeight * .8)));
    rug.roll = p === 1 ? Infinity : p * rug.length;
    rug.draw();
  };
  place();
  addEventListener('scroll', place, { passive: true });
}

function years() {
  const month = (y, m) => y * 12 + m, now = new Date();
  const start = month(2020, 9.4), end = month(now.getFullYear(), now.getMonth() + 1);
  const at = m => (m - start) / (end - start);
  const jobs = {
    salam: [start, month(2022, 2.1)], portal: [month(2022, 2.45), month(2022, 9.4)],
    milli: [month(2022, 9.45), month(2023, 2)], jan: [month(2023, 3), end]
  };
  const blocks = Object.values(jobs).map(([a, b], kind) => ({ from: at(a), to: at(b), kind }));
  const rug = new Rug($('#years-rug'), yearsPattern(blocks), { cell: w => w < 700 ? 3.2 : 5 });

  for (let y = 2021; y <= now.getFullYear(); y++) {
    const s = document.createElement('span');
    s.textContent = y;
    s.style.left = at(month(y, 0)) * 100 + '%';
    $('.ticks').append(s);
  }
  if (!matchMedia('(hover: hover)').matches) return;
  for (const li of document.querySelectorAll('[data-job]')) {
    li.addEventListener('pointerenter', () => { rug.focus = jobs[li.dataset.job].map(at); rug.draw(); });
    li.addEventListener('pointerleave', () => { rug.focus = [0, 1]; rug.draw(); });
  }
}

// without WebGL the page still reads: the name is real text on a madder ground
for (const start of [hero, closing, years]) {
  try { start(); } catch (e) { console.warn(e); if (start === hero) document.documentElement.classList.add('no-rug'); }
}
