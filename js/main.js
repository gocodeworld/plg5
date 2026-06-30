/* ================================================
   PLG TRUST AUTO — main.js
   Весь JavaScript сайта
   ================================================ */

/* ================================================
   ИСТОЧНИК ДАННЫХ — GOOGLE ТАБЛИЦА
   ================================================
   Данные загружаются из Google Sheets при каждой
   загрузке страницы каталога.

   Чтобы изменить ссылку на таблицу:
   → Замените SHEET_CSV_URL на новый CSV-адрес.
   → Таблица должна быть опубликована:
     Файл → Поделиться → Опубликовать в Интернете
     → выберите лист → формат CSV → Опубликовать.

   Колонки Google Таблицы (текущая схема):
     "Brand, model"   → model          (название модели)
     Engine capacity  → engine         (объём, л)
     Power            → power          (мощность, л.с.)
     Price            → price          (цена, ₽)
     Year             → year           (год выпуска)
     Mileage          → mileage        (пробег, км)
     Fuel             → fuel           (тип топлива)
     Wheel drive      → wheel_drive    (привод: 4WD / FWD / AWD)
     Transmission     → transmission   (КПП: Вариатор / АКПП)
     Image1_url …     → photo_1 …      (фото 1–14)
     Image14_url      → photo_14
     Car Info         → description    (полное описание)
     Location         → status         (статус авто)
     Auction rate     → auction_points (аукционный балл)
   ================================================ */
const SHEET_CSV_URL =
  'https://docs.google.com/spreadsheets/d/e/' +
  '2PACX-1vSRw9vkBQ1pYYIbUFWhxvdQAtLPplRve3BKmziUlR20o-P5I0Cs6wf5mWUxdETVmLHHVkpb5gPbAtMk' +
  '/pub?gid=0&single=true&output=csv';

/* ================================================
   МАППИНГ КОЛОНОК CSV → ВНУТРЕННИЕ ПОЛЯ
   ================================================ */
const COLUMN_MAP = {
  'brand, model':  'model',
  'brand,model':   'model',
  'engine capacity': 'engine',
  'auction rate':  'auction_points',
  'car info':      'description',
  'location':      'status',
  'wheel drive':   'wheel_drive',
  'image1_url':    'photo_1',
  'image2_url':    'photo_2',
  'image3_url':    'photo_3',
  'image4_url':    'photo_4',
  'image5_url':    'photo_5',
  'image6_url':    'photo_6',
  'image7_url':    'photo_7',
  'image8_url':    'photo_8',
  'image9_url':    'photo_9',
  'image10_url':   'photo_10',
  'image11_url':   'photo_11',
  'image12_url':   'photo_12',
  'image13_url':   'photo_13',
  'image 14_url':  'photo_14',
  'image14_url':   'photo_14',
};

/* ================================================
   ПАРСЕР CSV
   ================================================ */
function parseCSV(text) {
  const lines = text.trim().split('\n').map(l => l.replace(/\r$/, ''));
  if (lines.length < 2) return [];
  // Нормализуем заголовки: lowercase + маппинг через COLUMN_MAP
  const rawHeaders = parseCSVLine(lines[0]).map(h => h.trim().toLowerCase());
  const headers = rawHeaders.map(h => COLUMN_MAP[h] || h);
  const rows = [];
  for (let i = 1; i < lines.length; i++) {
    if (!lines[i].trim()) continue;
    const vals = parseCSVLine(lines[i]);
    const obj = { _id: i - 1 };
    headers.forEach((h, j) => { obj[h] = (vals[j] || '').trim(); });
    if (obj.model) rows.push(obj);
  }
  return rows;
}

function parseCSVLine(line) {
  const result = [];
  let cur = '', inQ = false;
  for (let i = 0; i <= line.length; i++) {
    const ch = i < line.length ? line[i] : ',';
    if (ch === '"') {
      if (inQ && line[i + 1] === '"') { cur += '"'; i++; }
      else inQ = !inQ;
    } else if (ch === ',' && !inQ) {
      result.push(cur); cur = '';
    } else {
      cur += ch;
    }
  }
  return result;
}

/* ================================================
   ФОРМАТИРОВАНИЕ
   ================================================ */
function formatPrice(p) {
  if (!p) return 'Цена по запросу';
  const n = parseInt(String(p).replace(/\D/g, ''));
  if (!n) return p;
  return n.toLocaleString('ru-RU') + ' ₽';
}

function formatMileage(m) {
  if (!m) return '—';
  const n = parseInt(String(m).replace(/\D/g, ''));
  if (!n) return m + ' км';
  return n.toLocaleString('ru-RU') + ' км';
}

function plural(n, one, few, many) {
  const mod100 = n % 100;
  if (mod100 >= 11 && mod100 <= 19) return `${n} ${many}`;
  const mod10 = n % 10;
  if (mod10 === 1) return `${n} ${one}`;
  if (mod10 >= 2 && mod10 <= 4) return `${n} ${few}`;
  return `${n} ${many}`;
}

/* ================================================
   ОБЩИЕ ФУНКЦИИ (все страницы)
   ================================================ */

/** Тень шапки при прокрутке */
function initHeader() {
  const header = document.getElementById('header');
  if (!header) return;
  window.addEventListener('scroll', () => {
    header.classList.toggle('scrolled', window.scrollY > 20);
  }, { passive: true });
}

/** Reveal-анимации при скролле */
function initReveal() {
  const els = document.querySelectorAll('.reveal');
  if (!els.length) return;
  const obs = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) e.target.classList.add('visible');
      else e.target.classList.remove('visible');
    });
  }, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });
  els.forEach(el => obs.observe(el));
}

/** Ripple-эффект на кнопках */
function initRipple() {
  document.querySelectorAll('.btn').forEach(btn => {
    btn.addEventListener('click', e => {
      const r = btn.getBoundingClientRect();
      const size = Math.max(r.width, r.height) * 1.5;
      const s = document.createElement('span');
      s.className = 'ripple-effect';
      Object.assign(s.style, {
        width:  size + 'px',
        height: size + 'px',
        left:   (e.clientX - r.left - size / 2) + 'px',
        top:    (e.clientY - r.top  - size / 2) + 'px',
      });
      btn.appendChild(s);
      s.addEventListener('animationend', () => s.remove());
    });
  });
}

/** Плавный скролл по якорям */
function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', e => {
      const target = document.querySelector(link.getAttribute('href'));
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });
}

/* ================================================
   ГЛАВНАЯ СТРАНИЦА — Preloader + Carousel
   ================================================ */
function initIndexPage() {
  /* ---------- PRELOADER ---------- */
  const preloader = document.getElementById('preloader');
  const site      = document.getElementById('site');
  const preBtn    = document.getElementById('preloader-btn');
  if (!preloader || !site) return;

  let dismissed = false, everScrolled = false, reShowGuard = false;
  document.body.style.overflow = 'hidden';

  function dismissPreloader() {
    if (dismissed) return;
    dismissed = true;
    preloader.classList.add('hidden');
    site.classList.add('visible');
    document.body.style.overflow = '';
  }

  function reShowPreloader() {
    if (reShowGuard) return;
    reShowGuard = true;
    dismissed = false;
    preloader.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
    setTimeout(() => {
      dismissPreloader();
      setTimeout(() => { reShowGuard = false; }, 1200);
    }, 2400);
  }

  preBtn && preBtn.addEventListener('click', dismissPreloader);
  window.addEventListener('wheel',     () => dismissed || dismissPreloader(), { passive: true });
  window.addEventListener('touchmove', () => dismissed || dismissPreloader(), { passive: true });
  setTimeout(() => dismissed || dismissPreloader(), 3500);

  let lastScrollY = 0;
  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    if (y > 350) everScrolled = true;
    if (everScrolled && y < 5 && lastScrollY > 50 && dismissed && !reShowGuard) reShowPreloader();
    lastScrollY = y;
  }, { passive: true });

  /* ---------- HERO CAROUSEL ---------- */
  const slides      = document.querySelectorAll('.hero-slide');
  const dots        = document.querySelectorAll('.cdot');
  const progressBar = document.getElementById('progressBar');
  if (!slides.length || !progressBar) return;

  const INTERVAL = 3360;
  let curSlide = 0, progStart = null, paused = false;

  function goToSlide(idx) {
    slides[curSlide].classList.remove('active');
    dots[curSlide] && dots[curSlide].classList.remove('active');
    curSlide = (idx + slides.length) % slides.length;
    slides[curSlide].classList.add('active');
    dots[curSlide] && dots[curSlide].classList.add('active');
    progStart = performance.now();
    progressBar.style.transition = 'none';
    progressBar.style.width = '0%';
    requestAnimationFrame(() => {
      progressBar.style.transition = `width ${INTERVAL}ms linear`;
      progressBar.style.width = '100%';
    });
  }

  function tick(ts) {
    if (!progStart) progStart = ts;
    if (!paused && ts - progStart >= INTERVAL) goToSlide(curSlide + 1);
    requestAnimationFrame(tick);
  }

  progressBar.style.transition = `width ${INTERVAL}ms linear`;
  progressBar.style.width = '100%';
  progStart = performance.now();
  requestAnimationFrame(tick);

  dots.forEach(dot => {
    dot.addEventListener('click', () => goToSlide(parseInt(dot.dataset.index)));
  });

  const wrap = document.querySelector('.hero-carousel-wrap');
  if (wrap) {
    wrap.addEventListener('mouseenter', () => { paused = true; });
    wrap.addEventListener('mouseleave', () => { paused = false; goToSlide(curSlide); });
  }

  let touchStartX = 0;
  const carousel = document.getElementById('heroCarousel');
  if (carousel) {
    carousel.addEventListener('touchstart', e => { touchStartX = e.changedTouches[0].clientX; }, { passive: true });
    carousel.addEventListener('touchend', e => {
      const dx = e.changedTouches[0].clientX - touchStartX;
      if (Math.abs(dx) > 44) goToSlide(dx < 0 ? curSlide + 1 : curSlide - 1);
    }, { passive: true });
  }
}

/* ================================================
   СТРАНИЦА КАТАЛОГА
   ================================================ */
function initCatalogPage() {
  const grid    = document.getElementById('catalogGrid');
  const countEl = document.getElementById('catalogCount');
  if (!grid) return;

  let allCars = [];

  /* --- Создать reveal-наблюдатель для динамических карточек --- */
  function observeReveal(container) {
    const obs = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting) e.target.classList.add('visible');
        else e.target.classList.remove('visible');
      });
    }, { threshold: 0.05 });
    container.querySelectorAll('.reveal').forEach(el => obs.observe(el));
  }

  /* --- Рендер карточек --- */
  function renderCards(cars) {
    grid.innerHTML = '';

    if (!cars.length) {
      grid.innerHTML = `
        <div class="catalog-state">
          <i class="fa-solid fa-car-side"></i>
          <h3>Автомобили не найдены</h3>
          <p>Попробуйте изменить параметры фильтра</p>
        </div>`;
      if (countEl) countEl.innerHTML = 'Найдено: <span>0</span> автомобилей';
      return;
    }

    if (countEl) {
      countEl.innerHTML = `Найдено: <span>${cars.length}</span> ${plural(cars.length, 'автомобиль', 'автомобиля', 'автомобилей')}`;
    }

    cars.forEach(car => {
      const card = document.createElement('a');
      card.className = 'cat-card reveal';
      card.href = `car.html?id=${car._id}`;

      const imgHtml = car.photo_1
        ? `<img class="cat-card-img" src="${car.photo_1}" alt="${escHtml(car.model)}" loading="lazy"
             onerror="this.parentElement.innerHTML='<div class=\\'cat-card-img-placeholder\\'><i class=\\'fa-solid fa-car\\'></i></div>'">`
        : `<div class="cat-card-img-placeholder"><i class="fa-solid fa-car"></i></div>`;

      const statusBadge = car.status
        ? `<div class="cat-card-status"><i class="fa-solid fa-circle-check"></i>${escHtml(car.status)}</div>`
        : '';

      const auctionBadge = car.auction_points
        ? `<div class="cat-card-auction"><i class="fa-solid fa-star"></i>${escHtml(car.auction_points)}</div>`
        : '';

      card.innerHTML = `
        <div class="cat-card-img-wrap">
          ${imgHtml}
          <div class="cat-card-badges">${statusBadge}${auctionBadge}</div>
        </div>
        <div class="cat-card-body">
          <div class="cat-card-name">${escHtml(car.model)}</div>
          <div class="cat-card-specs">
            ${car.year    ? `<div class="cat-card-spec"><i class="fa-solid fa-calendar-alt"></i>${escHtml(car.year)}</div>` : ''}
            ${car.mileage ? `<div class="cat-card-spec"><i class="fa-solid fa-road"></i>${formatMileage(car.mileage)}</div>` : ''}
            ${car.engine  ? `<div class="cat-card-spec"><i class="fa-solid fa-gears"></i>${escHtml(car.engine)} л</div>` : ''}
            ${car.fuel    ? `<div class="cat-card-spec"><i class="fa-solid fa-gas-pump"></i>${escHtml(car.fuel)}</div>` : ''}
          </div>
          <div class="cat-card-price-row">
            <div class="cat-card-price">${formatPrice(car.price)}</div>
            <div class="cat-card-arrow"><i class="fa-solid fa-arrow-right"></i></div>
          </div>
          <!-- Кнопка быстрого звонка по авто — tel: номер для набора -->
          <a class="cat-card-call-btn"
             href="tel:+79940115120"
             onclick="event.stopPropagation();"
             aria-label="Позвонить по авто">
            <i class="fa-solid fa-phone"></i>
            Позвонить по авто
          </a>
        </div>`;
      grid.appendChild(card);
    });

    observeReveal(grid);
  }

  /* --- Состояния --- */
  function showLoading() {
    grid.innerHTML = `
      <div class="catalog-state">
        <i class="fa-solid fa-circle-notch fa-spin" style="color:var(--gold);opacity:0.7;font-size:36px;margin-bottom:16px;display:block;animation:fa-spin 1s linear infinite;"></i>
        <h3>Загружаем каталог…</h3>
        <p>Получаем данные из таблицы</p>
      </div>`;
    if (countEl) countEl.innerHTML = '';
  }

  function showError(msg) {
    grid.innerHTML = `
      <div class="catalog-state">
        <i class="fa-solid fa-triangle-exclamation"></i>
        <h3>Каталог временно недоступен</h3>
        <p>${msg || 'Проверьте подключение к интернету и обновите страницу'}</p>
      </div>`;
    if (countEl) countEl.innerHTML = '';
  }

  /* ── Вспомогательная: парсинг аукционного балла ──────────
     Таблица хранит значения в формате "4" или "4,5" (запятая
     как десятичный разделитель). Конвертируем в число.     */
  function parseRate(val) {
    if (!val) return null;
    return parseFloat(String(val).replace(',', '.').trim()) || null;
  }

  /* --- Применить все активные фильтры одновременно ---
     ════════════════════════════════════════════════════
     Чтобы добавить новый фильтр:
     1. Добавьте его HTML в catalog.html (filter-group)
     2. Прочитайте значение ниже (аналогично остальным)
     3. Добавьте условие в allCars.filter(...)
     ════════════════════════════════════════════════════ */
  function applyFilters() {
    const brand    = document.getElementById('filterBrand')?.value   || '';
    const engine   = document.getElementById('filterEngine')?.value  || '';
    const year     = document.getElementById('filterYear')?.value    || '';
    const priceMin = parseInt(document.getElementById('filterPriceMin')?.value) || 0;
    const priceMax = parseInt(document.getElementById('filterPriceMax')?.value) || Infinity;
    const rateMin  = parseFloat(document.getElementById('filterRateMin')?.value) || 0;
    const rateMax  = parseFloat(document.getElementById('filterRateMax')?.value) || Infinity;

    const filtered = allCars.filter(car => {
      // Марка / модель
      if (brand && car.model.trim() !== brand) return false;
      // Объём двигателя
      if (engine && car.engine.trim() !== engine) return false;
      // Год выпуска
      if (year && car.year.trim() !== year) return false;
      // Цена
      const price = parseInt(String(car.price).replace(/\D/g, '')) || 0;
      if (priceMin && price < priceMin) return false;
      if (priceMax < Infinity && price > priceMax) return false;
      // Аукционный балл
      const rate = parseRate(car.auction_points);
      if (rateMin && (rate === null || rate < rateMin)) return false;
      if (rateMax < Infinity && (rate === null || rate > rateMax)) return false;
      return true;
    });
    renderCards(filtered);
  }

  /* --- Заполнить select уникальными значениями из массива --- */
  function populateSelect(id, values, label) {
    const sel = document.getElementById(id);
    if (!sel) return;
    // Убираем уже добавленные опции (кроме первой «Все/Любой»)
    while (sel.options.length > 1) sel.remove(1);
    values.forEach(v => {
      const opt = document.createElement('option');
      opt.value = v;
      opt.textContent = v;
      sel.appendChild(opt);
    });
  }

  /* --- Построить динамические фильтры из данных таблицы ---
     ════════════════════════════════════════════════════════
     Чтобы изменить сортировку значений в select —
     отредактируйте .sort(...) для нужного поля ниже.
     ════════════════════════════════════════════════════════ */
  function buildFilters(cars) {
    // Марки / модели (колонка "Brand, model") — алфавитный порядок
    const brands = [...new Set(cars.map(c => c.model.trim()).filter(Boolean))].sort();
    populateSelect('filterBrand', brands);

    // Объём двигателя (колонка "Engine capacity") — по возрастанию
    const engines = [...new Set(cars.map(c => c.engine.trim()).filter(Boolean))]
      .sort((a, b) => parseFloat(a) - parseFloat(b));
    populateSelect('filterEngine', engines);

    // Год выпуска (колонка "Year") — по убыванию
    const years = [...new Set(cars.map(c => c.year.trim()).filter(Boolean))]
      .sort((a, b) => b - a);
    populateSelect('filterYear', years);
  }

  /* --- Слушатели на все фильтры --- */
  [
    'filterBrand', 'filterEngine', 'filterYear',
    'filterPriceMin', 'filterPriceMax',
    'filterRateMin', 'filterRateMax',
  ].forEach(id => {
    document.getElementById(id)?.addEventListener('input', applyFilters);
    document.getElementById(id)?.addEventListener('change', applyFilters);
  });

  /* --- Сброс всех фильтров --- */
  document.getElementById('btnReset')?.addEventListener('click', () => {
    [
      'filterBrand', 'filterEngine', 'filterYear',
      'filterPriceMin', 'filterPriceMax',
      'filterRateMin', 'filterRateMax',
    ].forEach(id => {
      const el = document.getElementById(id);
      if (!el) return;
      el.tagName === 'SELECT' ? (el.selectedIndex = 0) : (el.value = '');
    });
    applyFilters();
  });

  /* --- Загрузка из Google Таблицы при каждом открытии страницы --- */
  showLoading();
  fetch(SHEET_CSV_URL)
    .then(r => {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.text();
    })
    .then(csv => {
      allCars = parseCSV(csv);
      console.log(`Загружено ${allCars.length} машин из таблицы`);
      if (!allCars.length) {
        showError('Таблица пуста — добавьте автомобили в Google Sheets');
        return;
      }
      buildFilters(allCars);
      renderCards(allCars);
    })
    .catch(err => {
      console.error('Ошибка загрузки каталога:', err);
      showError('Проверьте подключение к интернету и обновите страницу');
    });
}

/* ================================================
   СТРАНИЦА АВТОМОБИЛЯ
   ================================================ */
function initCarPage() {
  const params = new URLSearchParams(window.location.search);
  const carId  = parseInt(params.get('id'));

  const nameEl    = document.getElementById('carName');
  const priceEl   = document.getElementById('carPrice');
  const specsEl   = document.getElementById('carSpecs');
  const descWrap  = document.getElementById('carDescWrap');
  const descEl    = document.getElementById('carDesc');
  const galleryEl = document.getElementById('carGallery');
  const breadEl   = document.getElementById('carBreadcrumb');

  function showLoading() {
    if (nameEl)  nameEl.className  = 'car-info-name skeleton';
    if (priceEl) priceEl.className = 'car-info-price skeleton';
  }

  function showError(msg) {
    if (nameEl)  { nameEl.className = 'car-info-name'; nameEl.textContent = 'Автомобиль не найден'; }
    if (priceEl) { priceEl.className = 'car-info-price'; priceEl.textContent = ''; }
    if (galleryEl) galleryEl.innerHTML =
      `<div class="car-gallery-main"><div class="car-gallery-placeholder"><i class="fa-solid fa-car"></i></div></div>`;
    if (descEl)  descEl.innerHTML = `<p>${msg || 'Проверьте ссылку и попробуйте снова'}</p>`;
  }

  /* --- Галерея --- */
  function renderGallery(car) {
    if (!galleryEl) return;
    galleryEl.innerHTML = '';
    // Собираем все фото от photo_1 до photo_14
    const photos = [];
    for (let i = 1; i <= 14; i++) {
      const url = (car['photo_' + i] || '').trim();
      if (url) photos.push(url);
    }

    const placeholder = `
      <div class="car-gallery-main">
        <div class="car-gallery-placeholder"><i class="fa-solid fa-car"></i></div>
      </div>`;

    if (!photos.length) {
      galleryEl.innerHTML = placeholder;
      return;
    }

    // Главное фото
    let currentIndex = 0;
    const mainDiv = document.createElement('div');
    mainDiv.className = 'car-gallery-main';
    const mainImg = document.createElement('img');
    mainImg.src = photos[0];
    mainImg.alt = car.model;
    mainImg.onerror = () => {
      mainDiv.innerHTML = `<div class="car-gallery-placeholder"><i class="fa-solid fa-car"></i></div>`;
    };
    mainDiv.appendChild(mainImg);
    galleryEl.appendChild(mainDiv);

    // Миниатюры (если фото больше одного)
    if (photos.length > 1) {
      const thumbsDiv = document.createElement('div');
      thumbsDiv.className = 'car-gallery-thumbs';

      photos.forEach((url, i) => {
        const thumb = document.createElement('div');
        thumb.className = 'car-gallery-thumb' + (i === 0 ? ' active' : '');
        const img = document.createElement('img');
        img.src = url;
        img.alt = `${car.model} — фото ${i + 1}`;
        img.loading = 'lazy';
        img.onerror = () => { thumb.style.display = 'none'; };
        thumb.appendChild(img);

        thumb.addEventListener('click', () => {
          mainImg.src = url;
          currentIndex = i;
          thumbsDiv.querySelectorAll('.car-gallery-thumb').forEach(t => t.classList.remove('active'));
          thumb.classList.add('active');
        });

        thumbsDiv.appendChild(thumb);
      });
      galleryEl.appendChild(thumbsDiv);
    }
  }

  /* --- Рендер данных машины --- */
  function renderCar(car) {
    document.title = `${car.model} — PLG TRUST AUTO`;
    if (breadEl)  breadEl.textContent = car.model;

    if (nameEl)  { nameEl.className = 'car-info-name';  nameEl.textContent  = car.model; }
    if (priceEl) { priceEl.className = 'car-info-price'; priceEl.textContent = formatPrice(car.price); }

    if (specsEl) {
      const specs = [
        { icon: 'fa-calendar-alt', label: 'Год выпуска',      val: car.year },
        { icon: 'fa-road',         label: 'Пробег',            val: car.mileage ? formatMileage(car.mileage) : null },
        { icon: 'fa-gears',        label: 'Двигатель',         val: car.engine  ? car.engine + ' л' : null },
        { icon: 'fa-bolt',         label: 'Мощность',          val: car.power   ? car.power + ' л.с.' : null },
        { icon: 'fa-gas-pump',     label: 'Топливо',           val: car.fuel },
        { icon: 'fa-arrows-rotate', label: 'Привод',           val: car.wheel_drive },
        { icon: 'fa-sliders',      label: 'Коробка',           val: car.transmission },
        { icon: 'fa-circle-check', label: 'Статус',            val: car.status },
        { icon: 'fa-star',         label: 'Аукционный балл',   val: car.auction_points },
      ].filter(s => s.val);

      specsEl.innerHTML = specs.map(s => `
        <div class="car-spec-row">
          <div class="car-spec-key"><i class="fa-solid ${s.icon}"></i>${s.label}</div>
          <div class="car-spec-val">${escHtml(s.val)}</div>
        </div>`).join('');
    }

    if (descWrap && descEl) {
      if (car.description) {
        descEl.innerHTML = `<p>${car.description.replace(/\n/g, '<br>')}</p>`;
        descWrap.style.display = '';
      } else {
        descWrap.style.display = 'none';
      }
    }

    renderGallery(car);
  }

  /* --- Загрузка из Google Таблицы --- */
  if (isNaN(carId) || carId < 0) {
    showError('Некорректная ссылка на автомобиль');
    return;
  }

  showLoading();
  fetch(SHEET_CSV_URL)
    .then(r => {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.text();
    })
    .then(csv => {
      const cars = parseCSV(csv);
      const car  = cars.find(c => c._id === carId);
      if (!car) {
        showError('Автомобиль не найден. Возможно, он уже продан или ссылка устарела.');
        return;
      }
      renderCar(car);
    })
    .catch(err => {
      console.error('Ошибка загрузки страницы авто:', err);
      showError('Не удалось загрузить данные. Проверьте подключение к интернету.');
    });
}

/* ================================================
   ВСПОМОГАТЕЛЬНАЯ: экранирование HTML
   ================================================ */
function escHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/* ================================================
   ФОРМА ЗАЯВКИ — ЗАЩИТА ОТ СПАМА
   ================================================
   Используется FormSubmit (https://formsubmit.co).
   При первой отправке FormSubmit пришлёт письмо-
   подтверждение на указанный email — нужно кликнуть
   по ссылке в этом письме, после чего заявки
   начнут приходить автоматически.

   ── КАК ИЗМЕНИТЬ НАСТРОЙКИ ──────────────────────

   Email для получения заявок:
   → В HTML каждой страницы найдите атрибут
     action="https://formsubmit.co/ВАШ_EMAIL"
     и замените email на свой.

   Лимит отправок (сейчас: 2 минуты):
   → Измените SUBMIT_COOLDOWN_MS ниже.
     60000  = 1 минута
     120000 = 2 минуты (текущее значение)
     300000 = 5 минут

   Страница «Спасибо»:
   → В HTML найдите скрытое поле _next и замените
     URL на адрес вашей страницы благодарности.
   ================================================ */
function initContactForm() {
  /* ── Настройки ────────────────────────────────── */
  const SUBMIT_COOLDOWN_MS = 120000; // 2 минуты между отправками
  const LS_KEY = 'plg_last_submit';  // Ключ в localStorage

  const form        = document.getElementById('contactForm');
  if (!form) return; // Формы нет на этой странице — выходим

  const msgEl       = document.getElementById('formMsg');
  const submitBtn   = form.querySelector('[type="submit"]');
  const tsInput     = document.getElementById('formTimestamp');

  /* Уникальный токен сессии — защита от повторного submit */
  let sessionToken = Date.now().toString(36) + Math.random().toString(36).slice(2);
  if (tsInput) tsInput.value = sessionToken;

  /* Вспомогательная функция показа статуса */
  function showMsg(text, type) {
    if (!msgEl) return;
    msgEl.textContent = text;
    msgEl.className = 'form-msg ' + type;
  }

  function clearMsg() {
    if (!msgEl) return;
    msgEl.textContent = '';
    msgEl.className = 'form-msg';
  }

  function setSubmitState(loading) {
    if (!submitBtn) return;
    submitBtn.disabled = loading;
    submitBtn.innerHTML = loading
      ? '<i class="fa-solid fa-circle-notch fa-spin"></i> Отправляем…'
      : '<i class="fa-solid fa-paper-plane"></i> Отправить заявку';
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    clearMsg();

    /* ── 1. HONEYPOT: поле-ловушка для ботов ─────
       Реальный пользователь не видит и не заполняет
       скрытое поле _honey. Если оно заполнено —
       молча блокируем (не сообщаем боту об ошибке) */
    const honeyField = form.querySelector('[name="_honey"]');
    if (honeyField && honeyField.value.trim() !== '') return;

    /* ── 2. Проверка токена (повторный submit) ────
       Если токен уже использован — блокируем.      */
    if (!tsInput || tsInput.value !== sessionToken) {
      showMsg('Пожалуйста, обновите страницу и попробуйте снова.', 'error');
      return;
    }

    /* ── 3. ТАЙМИНГ: localStorage-кулдаун ────────
       Не даём отправлять чаще одного раза в N мс.  */
    const lastSubmit = parseInt(localStorage.getItem(LS_KEY) || '0', 10);
    const now = Date.now();
    if (lastSubmit && (now - lastSubmit) < SUBMIT_COOLDOWN_MS) {
      const remainSec = Math.ceil((SUBMIT_COOLDOWN_MS - (now - lastSubmit)) / 1000);
      showMsg(
        `Вы можете отправить заявку не чаще 1 раза в 2 минуты. Попробуйте через ${remainSec} сек.`,
        'error'
      );
      return;
    }

    /* ── 4. Нативная HTML-валидация ──────────────  */
    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }

    /* ── 5. Отправка через fetch (AJAX-режим) ─────
       FormSubmit принимает fetch с заголовком
       Accept: application/json и отвечает JSON.    */
    setSubmitState(true);
    sessionToken = ''; // Инвалидируем токен — повторный submit заблокирован

    const data = new FormData(form);

    fetch(form.action, {
      method: 'POST',
      body: data,
      headers: { Accept: 'application/json' },
    })
      .then(response => {
        if (!response.ok) throw new Error('HTTP ' + response.status);
        return response.json();
      })
      .then(() => {
        /* Успех — заявка ушла на plgtrustauto@gmail.com */
        localStorage.setItem(LS_KEY, now.toString());
        console.log('[PLG Form] ✅ Заявка успешно отправлена на plgtrustauto@gmail.com');
        showMsg('Спасибо! Заявка отправлена. Свяжемся с вами в ближайшее время.', 'success');
        form.reset();

        /* Через SUBMIT_COOLDOWN_MS разрешаем новую отправку */
        setTimeout(() => {
          sessionToken = Date.now().toString(36) + Math.random().toString(36).slice(2);
          if (tsInput) tsInput.value = sessionToken;
          setSubmitState(false);
          clearMsg();
        }, SUBMIT_COOLDOWN_MS);
      })
      .catch(err => {
        /* Ошибка сети или FormSubmit недоступен.
           Если письма не приходят — проверьте папку «Спам» на plgtrustauto@gmail.com.
           Возможная причина: email ещё не подтверждён на formsubmit.co —
           найдите письмо от FormSubmit и кликните «Confirm your submission». */
        console.error('[PLG Form] ❌ Ошибка отправки формы:', err);
        showMsg(
          'Не удалось отправить заявку. Позвоните нам напрямую: 8 (994) 011-51-20',
          'error'
        );
        /* Восстанавливаем токен — разрешаем повторную попытку */
        sessionToken = Date.now().toString(36) + Math.random().toString(36).slice(2);
        if (tsInput) tsInput.value = sessionToken;
        setSubmitState(false);
      });
  });
}

/* ================================================
   ПЛАВАЮЩАЯ КНОПКА СВЯЗИ
   ================================================
   Виджет с тремя мессенджерами в правом нижнем углу.

   Чтобы изменить номера телефонов или ссылки —
   найдите элементы по классу в HTML каждой страницы:
     .float-menu-wa  → WhatsApp
     .float-menu-tg  → Telegram
     .float-menu-max → MAX (или другой мессенджер)
   ================================================ */
function initFloatContact() {
  const wrap  = document.getElementById('floatContact');
  const btn   = document.getElementById('floatBtn');
  const menu  = document.getElementById('floatMenu');
  if (!wrap || !btn) return;

  /* Переключение меню */
  btn.addEventListener('click', e => {
    e.stopPropagation();
    wrap.classList.toggle('open');
  });

  /* Закрытие по клику вне виджета */
  document.addEventListener('click', e => {
    if (!wrap.contains(e.target)) wrap.classList.remove('open');
  });

  /* Закрытие по Escape */
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') wrap.classList.remove('open');
  });

}

/* ================================================
   ПОЛНОЭКРАННЫЙ ПРОСМОТР ФОТО — только car.html
   Открывается по клику на главное фото галереи (.car-gallery-main img)
   Закрывается: клик на фон, крестик или Escape
   ================================================ */
function initPhotoModal() {
  // Работает ТОЛЬКО на странице car.html — на catalog.html не запускается
  if (document.body.dataset.page !== 'car') return;

  const modal    = document.getElementById('photoModal');
  const modalImg = document.getElementById('photoModalImg');
  const closeBtn = document.getElementById('photoModalClose');
  if (!modal || !modalImg) return;

  /* Открыть модал: принимает URL фото и подпись */
  function openModal(src, alt) {
    modalImg.src = src;
    modalImg.alt = alt || 'Фото автомобиля';
    modal.classList.add('active');
    document.body.style.overflow = 'hidden'; // блокируем прокрутку страницы
  }

  /* Закрыть модал */
  function closeModal() {
    modal.classList.remove('active');
    document.body.style.overflow = '';
    // Очищаем src после анимации, чтобы не «светилось» старое фото
    setTimeout(() => { modalImg.src = ''; }, 250);
  }

  /* Делегированный обработчик — клик по главному фото в галерее автомобиля */
  document.addEventListener('click', e => {
    const img = e.target.closest('.car-gallery-main img');
    if (!img) return;
    openModal(img.src, img.alt);
  });

  /* Закрытие по крестику */
  closeBtn.addEventListener('click', closeModal);

  /* Закрытие по клику на тёмный фон (не на само фото) */
  modal.addEventListener('click', e => {
    if (e.target === modal) closeModal();
  });

  /* Закрытие по Escape */
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && modal.classList.contains('active')) closeModal();
  });
}

/* ================================================
   ЗАПУСК
   ================================================ */
document.addEventListener('DOMContentLoaded', () => {
  initHeader();
  initReveal();
  initRipple();
  initSmoothScroll();
  initContactForm();  // Форма заявки
  initFloatContact(); // Плавающая кнопка связи
  initPhotoModal();   // Полноэкранный просмотр фото в каталоге

  const page = document.body.dataset.page;
  if (page === 'index')   initIndexPage();
  if (page === 'catalog') initCatalogPage();
  if (page === 'car')     initCarPage();
});
