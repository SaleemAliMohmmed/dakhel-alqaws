{
  const PHONE = '966562555788';
  const wa = text => `https://wa.me/${PHONE}?text=${encodeURIComponent(text)}`;
  const $ = s => document.querySelector(s);
  const $$ = s => [...document.querySelectorAll(s)];

  // أزرار الواتساب: كل زر يفتح المحادثة برسالة جاهزة
  for (const a of $$('[data-wa]')) {
    a.href = wa(a.dataset.wa || 'السلام عليكم، شفت موقعكم وأرغب بالاستفسار عن خدمات الديكور.');
    a.target = '_blank';
    a.rel = 'noopener';
  }

  // شريط التنقل العلوي، شريط التقدم، وقائمة الجوال
  const topbar = $('#topbar');
  const scrollProgress = $('#scrollProgress');
  const menuBtn = $('#menuBtn');
  const mobileNav = $('#mobileNav');
  const toggleMenu = open => {
    const next = typeof open === 'boolean' ? open : mobileNav.hidden;
    mobileNav.hidden = !next;
    menuBtn.setAttribute('aria-expanded', String(next));
    menuBtn.querySelector('use').setAttribute('href', next ? '#close' : '#menu');
  };
  menuBtn?.addEventListener('click', () => toggleMenu());
  mobileNav?.addEventListener('click', e => {
    if (e.target.closest('a')) toggleMenu(false);
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !mobileNav.hidden) toggleMenu(false);
  });

  // تمييز القسم النشط أثناء التمرير وتحديث مؤشر التقدم
  const navLinks = $$('#nav a, #mobileNav a');
  const sections = $$('main section[id]');
  const onScroll = () => {
    const yPos = window.scrollY;
    topbar?.classList.toggle('scrolled', yPos > 18);

    if (scrollProgress) {
      const docH = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docH > 0 ? Math.min(100, Math.max(0, (yPos / docH) * 100)) : 0;
      scrollProgress.style.width = `${pct.toFixed(1)}%`;
    }

    const y = yPos + 140;
    let current = '';
    for (const sec of sections) {
      if (sec.offsetTop <= y) current = sec.id;
    }
    for (const link of navLinks) {
      link.classList.toggle('is-active', current !== '' && link.getAttribute('href') === `#${current}`);
    }
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // معرض الصور المكبّرة مع التنقل بين الصور والعدّاد
  const box = $('#box');
  const dlgCount = $('#dlgCount');
  const galleryItems = $$('main button[data-f]');
  let activeIndex = 0;

  const showItem = index => {
    if (!galleryItems.length) return;
    activeIndex = (index + galleryItems.length) % galleryItems.length;
    const b = galleryItems[activeIndex];
    const img = box.querySelector('img');
    img.src = `img/${b.dataset.f}.jpg`;
    img.alt = b.dataset.t;
    if (dlgCount) dlgCount.textContent = `${activeIndex + 1} / ${galleryItems.length}`;
    box.querySelector('.dlg-bar p').textContent = b.dataset.t;
    box.querySelector('.dlg-bar a').href = wa(`السلام عليكم، أعجبني في موقعكم: ${b.dataset.t}. أرغب بشيء مشابه.`);
  };

  document.querySelector('main').addEventListener('click', e => {
    const b = e.target.closest('button[data-f]');
    if (!b) return;
    showItem(galleryItems.indexOf(b));
    box.showModal();
  });

  $('#dlgPrev')?.addEventListener('click', () => showItem(activeIndex - 1));
  $('#dlgNext')?.addEventListener('click', () => showItem(activeIndex + 1));
  $('#dlgClose')?.addEventListener('click', () => box.close());
  box.addEventListener('click', e => {
    if (e.target === box) box.close();
  });
  box.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft') { e.preventDefault(); showItem(activeIndex + 1); }
    if (e.key === 'ArrowRight') { e.preventDefault(); showItem(activeIndex - 1); }
  });

  // نموذج الرسالة ونسخ النص
  const f = $('#f');
  const msgEl = $('#msg');
  const sendEl = $('#send');
  const copyBtn = $('#copyBtn');

  const compose = () => {
    const d = new FormData(f), v = k => (d.get(k) || '').trim();
    const svcs = d.getAll('svc').map(s => s.trim()).filter(Boolean);
    const t = [
      'السلام عليكم،',
      v('name') && `معكم ${v('name')}.`,
      `أرغب بديكور: ${v('kind')}.`,
      svcs.length && `الأعمال المطلوبة: ${svcs.join('، ')}.`,
      v('area') && `الحي: ${v('area')}.`,
      v('note') && `تفاصيل: ${v('note')}`,
      'متى يناسبكم نتواصل؟'
    ].filter(Boolean).join('\n');
    msgEl.textContent = t;
    sendEl.href = wa(t);
  };
  f.addEventListener('input', compose);
  f.addEventListener('change', compose);
  f.addEventListener('submit', e => { e.preventDefault(); sendEl.click(); });
  compose();

  copyBtn?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(msgEl.textContent);
      const label = copyBtn.querySelector('span');
      const prev = label.textContent;
      label.textContent = 'تم النسخ';
      copyBtn.classList.add('copied');
      setTimeout(() => {
        label.textContent = prev;
        copyBtn.classList.remove('copied');
      }, 1800);
    } catch {
      const range = document.createRange();
      range.selectNodeContents(msgEl);
      const sel = window.getSelection();
      sel.removeAllRanges();
      sel.addRange(range);
    }
  });

  // ظهور تدريجي للعناصر عند التمرير مع تتابع لطيف داخل الشبكات
  const revealEls = $$('[data-reveal]');
  if ('IntersectionObserver' in window && revealEls.length) {
    document.documentElement.classList.add('reveal-ready');
    const io = new IntersectionObserver(entries => {
      let batch = 0;
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const el = entry.target;
        el.style.transitionDelay = `${Math.min(batch * 60, 240)}ms`;
        batch++;
        el.classList.add('in-view');
        io.unobserve(el);
      }
    }, { threshold: 0.1, rootMargin: '0px 0px -36px 0px' });
    for (const el of revealEls) io.observe(el);
  }
}
