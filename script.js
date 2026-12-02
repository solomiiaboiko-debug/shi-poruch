document.addEventListener('DOMContentLoaded', () => {
  initStickyHeader();
  initNeuralCanvas();
  initTypewriter();
  initCounters();
  initSpheresFilter();
  initAIConsultant();
});

/* ==================== 1. ШАПКА ПРИ ПРОКРУТЦІ ==================== */
function initStickyHeader() {
  const header = document.getElementById('siteHeader');
  const navLinks = Array.from(document.querySelectorAll('#navbarContent .nav-link'));
  const navbarCollapse = document.getElementById('navbarContent');

  const sections = navLinks
    .map((link) => {
      const targetId = link.getAttribute('href');
      const sectionEl = targetId && targetId.startsWith('#') ? document.querySelector(targetId) : null;
      return sectionEl ? { link, section: sectionEl, id: targetId } : null;
    })
    .filter(Boolean);

  const setActiveLink = (activeId) => {
    navLinks.forEach((link) => {
      link.classList.toggle('active', link.getAttribute('href') === activeId);
    });
  };

  const updateActiveSection = () => {
    if (!sections.length) return;

    const headerHeight = header ? header.offsetHeight : 80;
    const scrollMarker = window.scrollY + headerHeight + Math.min(180, window.innerHeight * 0.25);

    // Якщо докрутили майже до самого низу сторінки — підсвічуємо останній пункт
    const nearBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 40;
    if (nearBottom) {
      setActiveLink(sections[sections.length - 1].id);
      return;
    }

    let currentId = sections[0].id;
    for (const item of sections) {
      const top = item.section.getBoundingClientRect().top + window.scrollY;
      if (scrollMarker >= top) {
        currentId = item.id;
      }
    }

    setActiveLink(currentId);
  };

  const onScroll = () => {
    if (window.scrollY > 30) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
    updateActiveSection();
  };

  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', updateActiveSection, { passive: true });
  window.addEventListener('hashchange', () => {
    requestAnimationFrame(updateActiveSection);
  });

  // Закриття мобільного меню після кліку на пункт та миттєва підсвітка
  navLinks.forEach((link) => {
    link.addEventListener('click', () => {
      const href = link.getAttribute('href');
      if (href && href.startsWith('#')) {
        setActiveLink(href);
      }
      if (navbarCollapse && navbarCollapse.classList.contains('show') && window.bootstrap) {
        const bsCollapse = bootstrap.Collapse.getOrCreateInstance(navbarCollapse);
        bsCollapse.hide();
      }
    });
  });
}

/* ==================== 2. АНІМАЦІЯ НЕЙРОМЕРЕЖІ НА CANVAS ==================== */
function initNeuralCanvas() {
  const canvas = document.getElementById('neuralCanvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let width = 0;
  let height = 0;
  let particles = [];
  const mouse = { x: null, y: null, radius: 130 };

  const resizeCanvas = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    createParticles();
  };

  const createParticles = () => {
    const count = Math.min(65, Math.max(24, Math.floor((width * height) / 18000)));
    particles = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.55,
      vy: (Math.random() - 0.5) * 0.55,
      size: Math.random() * 2 + 1.2,
    }));
  };

  const drawFrame = () => {
    ctx.clearRect(0, 0, width, height);

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];

      if (!prefersReducedMotion) {
        p.x += p.vx;
        p.y += p.vy;

        if (p.x < 0 || p.x > width) p.vx *= -1;
        if (p.y < 0 || p.y > height) p.vy *= -1;

        // М'яка взаємодія з курсором
        if (mouse.x !== null && mouse.y !== null) {
          const dx = mouse.x - p.x;
          const dy = mouse.y - p.y;
          const dist = Math.hypot(dx, dy);
          if (dist < mouse.radius && dist > 0) {
            const force = (mouse.radius - dist) / mouse.radius;
            p.x -= (dx / dist) * force * 0.8;
            p.y -= (dy / dist) * force * 0.8;
          }
        }
      }

      // Вузол нейромережі
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fillStyle = i % 3 === 0 ? 'rgba(224, 83, 60, 0.55)' : 'rgba(29, 78, 216, 0.52)';
      ctx.fill();

      // З'єднання між сусідніми вузлами
      for (let j = i + 1; j < particles.length; j++) {
        const p2 = particles[j];
        const dist = Math.hypot(p.x - p2.x, p.y - p2.y);
        if (dist < 135) {
          const alpha = (1 - dist / 135) * 0.24;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p2.x, p2.y);
          ctx.strokeStyle = `rgba(29, 78, 216, ${alpha})`;
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      }
    }

    if (!prefersReducedMotion) {
      requestAnimationFrame(drawFrame);
    }
  };

  const heroSection = document.getElementById('hero');
  if (heroSection) {
    heroSection.addEventListener('mousemove', (e) => {
      const rect = canvas.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
    });
    heroSection.addEventListener('mouseleave', () => {
      mouse.x = null;
      mouse.y = null;
    });
  }

  resizeCanvas();
  drawFrame();
  window.addEventListener('resize', resizeCanvas);
}

/* ==================== 3. ДРУКОВАНИЙ ЗАГОЛОВОК НА ПЕРШОМУ ЕКРАНІ ==================== */
function initTypewriter() {
  const el = document.getElementById('typedWord');
  if (!el) return;

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const phrases = [
    'повсякденному житті',
    'побуті та плануванні',
    'навчанні й кар’єрі',
    'турботі про здоров’я'
  ];

  if (prefersReducedMotion) {
    el.textContent = phrases[0];
    return;
  }

  let phraseIndex = 0;
  let charIndex = phrases[0].length;
  let isDeleting = false;

  const step = () => {
    const current = phrases[phraseIndex];

    if (!isDeleting) {
      charIndex++;
      el.textContent = current.slice(0, charIndex);
      if (charIndex === current.length) {
        isDeleting = true;
        setTimeout(step, 2100);
        return;
      }
    } else {
      charIndex--;
      el.textContent = current.slice(0, charIndex);
      if (charIndex === 0) {
        isDeleting = false;
        phraseIndex = (phraseIndex + 1) % phrases.length;
        setTimeout(step, 350);
        return;
      }
    }

    setTimeout(step, isDeleting ? 42 : 78);
  };

  setTimeout(() => {
    isDeleting = true;
    step();
  }, 2400);
}

/* ==================== 4. АНІМОВАНІ ЛІЧИЛЬНИКИ ==================== */
function initCounters() {
  const counters = document.querySelectorAll('.counter');
  counters.forEach((counter) => {
    const target = Number(counter.dataset.target || 0);
    const duration = 1200;
    const startTime = performance.now();

    const update = (now) => {
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      counter.textContent = Math.round(target * eased);
      if (progress < 1) {
        requestAnimationFrame(update);
      }
    };

    requestAnimationFrame(update);
  });
}

/* ==================== 5. ФІЛЬТРАЦІЯ СФЕР ВИКОРИСТАННЯ ==================== */
function initSpheresFilter() {
  const buttons = document.querySelectorAll('.filter-btn');
  const cards = document.querySelectorAll('.sphere-card');

  buttons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.filter;

      buttons.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');

      cards.forEach((card) => {
        const match = filter === 'all' || card.dataset.category === filter;
        card.classList.toggle('hidden-card', !match);
      });
    });
  });
}

/* ==================== 6. ІНТЕРАКТИВНИЙ ШІ-КОНСУЛЬТАНТ ==================== */
function initAIConsultant() {
  const chatMessages = document.getElementById('chatMessages');
  const chatForm = document.getElementById('chatForm');
  const chatInput = document.getElementById('chatInput');
  const promptChips = document.querySelectorAll('.prompt-chip');
  const clearBtn = document.getElementById('clearChatBtn');

  if (!chatMessages || !chatForm || !chatInput) return;

  const initialGreeting =
    'Вітаю! Я ваш ШІ-консультант. Запитайте мене, як штучний інтелект може допомогти саме вам: у побуті, на роботі, у навчанні, фінансах чи плануванні подорожей.';

  const knowledgeBase = [
    {
      keywords: ['план', 'день', 'час', 'графік', 'тайм', 'встиг', 'продуктив'],
      reply: `Ось як ШІ допомагає економити до 1–2 годин щодня на плануванні:
        <ul>
          <li><strong>Ранковий бриф:</strong> попросіть ШІ розбити ваш список з 10 справ на 3 головні пріоритети за матрицею Ейзенхауера.</li>
          <li><strong>Розумні нагадування:</strong> голосовий асистент нагадає про покупку чи зустріч у потрібний момент або за геолокацією.</li>
          <li><strong>Приклад запиту:</strong> «Маю 3 години після роботи, треба прибрати, приготувати вечерю та почитати. Склади реалістичний таймінг».</li>
        </ul>`
    },
    {
      keywords: ['їж', 'вечер', 'рецепт', 'готув', 'холодильник', 'продукт', 'кухн', 'снідан', 'обід'],
      reply: `ШІ чудово справляється з роллю домашнього шеф-кухаря:
        <ul>
          <li><strong>Рецепти з того, що є:</strong> перелічіть 4–5 продуктів із холодильника — ШІ запропонує швидку страву на 15–20 хвилин.</li>
          <li><strong>Меню на тиждень:</strong> згенерує збалансований раціон під ваш бюджет і автоматично сформує список покупок за відділами супермаркету.</li>
          <li><strong>Адаптація:</strong> легко замінить інгредієнти, якщо у вас алергія або вегетаріанське меню.</li>
        </ul>`
    },
    {
      keywords: ['мов', 'англійськ', 'навч', 'освіт', 'урок', 'репетитор', 'екзамен', 'слов'],
      reply: `Штучний інтелект може стати безкоштовним репетитором 24/7:
        <ul>
          <li><strong>Рольові діалоги:</strong> практикуйте співбесіду, замовлення у кав’ярні чи розмову в аеропорту іноземною мовою.</li>
          <li><strong>Миттєвий розбір помилок:</strong> надішліть свій текст і попросіть не просто виправити, а пояснити правило простими словами.</li>
          <li><strong>Картки слів:</strong> ШІ створить персональний словник із прикладами речень саме для вашої професії.</li>
        </ul>`
    },
    {
      keywords: ['здоров', 'сон', 'спорт', 'тренув', 'зарядк', 'стрес', 'пульс', 'фітнес'],
      reply: `У сфері здоров’я ШІ виступає як аналітик звичок (але не замінює лікаря):
        <ul>
          <li><strong>Якість сну:</strong> смарт-годинники відстежують фази сну та радять оптимальний час для відпочинку.</li>
          <li><strong>Персональна зарядка:</strong> попросіть скласти 15-хвилинну розминку для спини після сидячої роботи.</li>
          <li><strong>Контроль навантаження:</strong> фітнес-застосунки коригують темп пробіжок залежно від вашого пульсу.</li>
        </ul>`
    },
    {
      keywords: ['безпек', 'приват', 'парол', 'дані', 'шахра', 'ризик', 'довір'],
      reply: `Правила безпечного використання ШІ дуже прості:
        <ul>
          <li><strong>Не діліться особистим:</strong> не вводьте паролі, дані банківських карток, ІПН, адреси чи службові таємниці.</li>
          <li><strong>Перевіряйте факти:</strong> ШІ іноді може помилятися в датах, законах чи медичних дозуваннях — звіряйте важливу інформацію з офіційними джерелами.</li>
          <li><strong>Критичне мислення:</strong> використовуйте ШІ як чернетку або порадника, а фінальне рішення залишайте за собою.</li>
        </ul>`
    },
    {
      keywords: ['фінанс', 'грош', 'бюджет', 'витрат', 'банк', 'економ', 'покуп'],
      reply: `Як ШІ допомагає керувати особистими фінансами:
        <ul>
          <li><strong>Категоризація витрат:</strong> банківські застосунки автоматично показують, скільки пішло на каву, транспорт чи підписки.</li>
          <li><strong>Аналіз чеків:</strong> можна завантажити список витрат за місяць і попросити ШІ знайти 3 способи м’яко скоротити зайві трати.</li>
          <li><strong>Захист від шахраїв:</strong> алгоритми миттєво помічають нетипові транзакції та блокують підозрілі списання.</li>
        </ul>`
    },
    {
      keywords: ['робот', 'лист', 'презентац', 'резюме', 'офіс', 'документ', 'текст', 'іде'],
      reply: `На роботі ШІ бере на себе рутинні завдання:
        <ul>
          <li><strong>Ділове листування:</strong> за 5 секунд сформулює ввічливого листа клієнту або скоротить довгий звіт до 5 тез.</li>
          <li><strong>Конспекти зустрічей:</strong> автоматично перетворює аудіозапис наради на структурований список задач.</li>
          <li><strong>Мозковий штурм:</strong> допоможе знайти нестандартні ідеї для проєкту, заголовки чи структуру виступу.</li>
        </ul>`
    },
    {
      keywords: ['дім', 'побут', 'кварт', 'розумн', 'пилосос', 'світл', 'прибир'],
      reply: `Розумний дім із ШІ підлаштовується під ваш ритм життя:
        <ul>
          <li><strong>Клімат і світло:</strong> датчики знижують опалення, коли вас немає вдома, і вмикають м’яке світло перед вашим приходом.</li>
          <li><strong>Побутова техніка:</strong> роботи-пилососи розпізнають дроти й килими, а пральні машини самі підбирають режим за вагою білизни.</li>
        </ul>`
    },
    {
      keywords: ['подорож', 'відпуст', 'маршрут', 'квитк', 'туриз', 'поїздк', 'міст'],
      reply: `Планувати подорожі з ШІ можна в рази швидше:
        <ul>
          <li><strong>Маршрут під вас:</strong> напишіть «Я їду у Львів на 2 дні, люблю кав’ярні та тихі дворики» — отримаєте готовий погодинний план.</li>
          <li><strong>Переклад через камеру:</strong> миттєво перекладайте меню в ресторанах чи дорожні таблички за кордоном.</li>
        </ul>`
    },
    {
      keywords: ['привіт', 'добрий', 'вітаю', 'почат', 'новач', 'як користуватися'],
      reply: `Радий допомогти з першими кроками! Спробуйте поставити ШІ одне з простих щоденних завдань:
        <ul>
          <li>«Склади список покупок на тиждень для родини з 3 осіб».</li>
          <li>«Поясни простими словами, як працює кешбек або складні відсотки».</li>
          <li>«Напиши тепле привітання з днем народження для колеги».</li>
        </ul>
        Напишіть будь-яку сферу нижче — я підкажу конкретний сценарій!`
    }
  ];

  const escapeHtml = (text) => {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  };

  const scrollToBottom = () => {
    chatMessages.scrollTop = chatMessages.scrollHeight;
  };

  const appendMessage = (htmlContent, sender = 'ai') => {
    const wrapper = document.createElement('div');
    wrapper.className = `message message-${sender}`;

    const avatar = document.createElement('div');
    avatar.className = 'msg-avatar';
    avatar.innerHTML = sender === 'ai' ? '<i class="bi bi-stars"></i>' : '<i class="bi bi-person-fill"></i>';

    const bubble = document.createElement('div');
    bubble.className = 'msg-bubble';
    bubble.innerHTML = htmlContent;

    wrapper.appendChild(avatar);
    wrapper.appendChild(bubble);
    chatMessages.appendChild(wrapper);
    scrollToBottom();
    return wrapper;
  };

  const findBestReply = (userText) => {
    const normalized = userText.toLowerCase();
    for (const item of knowledgeBase) {
      if (item.keywords.some((kw) => normalized.includes(kw))) {
        return item.reply;
      }
    }

    return `Чудове запитання про «<strong>${escapeHtml(userText)}</strong>»! Щоб отримати найкращий результат від будь-якого ШІ-помічника, опишіть задачу за формулою:
      <ul>
        <li><strong>Роль:</strong> ким має бути ШІ (наприклад, консультант з побуту, репетитор, кухар).</li>
        <li><strong>Мета:</strong> що саме потрібно зробити та для кого.</li>
        <li><strong>Обмеження:</strong> час, бюджет, стиль або формат (список, таблиця, покроковий план).</li>
      </ul>
      Також ви можете обрати одну зі швидких тем ліворуч, щоб побачити готові приклади.`;
  };

  const handleUserQuestion = (rawText) => {
    const text = rawText.trim();
    if (!text) return;

    appendMessage(escapeHtml(text), 'user');
    chatInput.value = '';

    const typingNode = appendMessage(
      '<div class="typing-dots" aria-label="ШІ друкує відповідь"><span></span><span></span><span></span></div>',
      'ai'
    );

    setTimeout(() => {
      typingNode.remove();
      const reply = findBestReply(text);
      appendMessage(reply, 'ai');
    }, 650);
  };

  chatForm.addEventListener('submit', (e) => {
    e.preventDefault();
    handleUserQuestion(chatInput.value);
  });

  promptChips.forEach((chip) => {
    chip.addEventListener('click', () => {
      const prompt = chip.dataset.prompt || chip.textContent;
      handleUserQuestion(prompt);
      chatInput.focus();
    });
  });

  if (clearBtn) {
    clearBtn.addEventListener('click', () => {
      chatMessages.innerHTML = '';
      appendMessage(initialGreeting, 'ai');
      chatInput.focus();
    });
  }
}
