const copy = {
  fa: {
    'nav.work': 'کارها',
    'nav.case': 'ایراتن',
    'nav.about': 'درباره',
    'nav.contact': 'تماس',
    'hero.brand': 'جیم دیزاین',
    'hero.name': 'محمد جواد کرمانی',
    'hero.lede': 'طراح لوگو و هویت بصری — مینیمال، امروزی، با اصالت ایرانی.',
    'hero.cta': 'مشاهده کارها',
    'hero.cta2': 'کیس ایراتن',
    'work.title': 'کارهای منتخب',
    'work.sub': 'هویت‌هایی از پاکیا تا کابینو — نمونه‌ی ایده‌پردازی از فایل‌های پورتفولیو.',
    'p.pakia.title': 'پاکیا',
    'p.pakia.meta': 'برندینگ و هویت بصری · صابون کودک',
    'p.vanil.title': 'وانیل',
    'p.vanil.meta': 'لوگو و هویت · شیرینی خانگی',
    'p.selma.title': 'سَلما',
    'p.selma.meta': 'هویت بصری · سلامت زنان',
    'p.cabine.title': 'کابینو دیزاین',
    'p.cabine.meta': 'لوگو و رنگ · کابینت و دکوراسیون',
    'p.titi.title': 'تی‌تی و نی‌نی',
    'p.titi.meta': 'لوگو و رنگ · پوشاک کودک',
    'case.eyebrow': 'کیس کامل',
    'case.title': 'ایراتن',
    'case.lede': 'مینیمال و امروزی، پریمیوم — با اصالت و هویت ایرانی. ارائه لوگوتایپ‌های پیشنهادی.',
    'case.meta': 'شهریور ۱۴۰۵ · پنج اتود',
    'case.c0': 'جلد',
    'case.c1': 'فضا',
    'case.c2': 'اتود ۱',
    'case.c3': 'اتود ۲',
    'case.c4': 'اتود ۳',
    'case.c5': 'اتود ۴',
    'case.c6': 'اتود ۵',
    'about.title': 'درباره',
    'about.body':
      'محمد جواد کرمانی، طراح لوگو و هویت بصری و دانشجوی کارشناسی گرافیک. این صفحه یک نمونه‌ی آزمایشی است، نه نسخه رسمی.',
    'contact.title': 'بزنید به چت',
    'contact.lede': 'خوشحال می‌شوم در شبکه‌های اجتماعی هم ببینمتان.',
    'foot.note': 'نمونه‌ی ایده‌پردازی — بدون تغییر روی اسکفولد Payload',
  },
  en: {
    'nav.work': 'Work',
    'nav.case': 'Iraten',
    'nav.about': 'About',
    'nav.contact': 'Contact',
    'hero.brand': 'Jim Design',
    'hero.name': 'Mohammad Javad Kermani',
    'hero.lede': 'Logo & visual identity — minimal, contemporary, with Iranian character.',
    'hero.cta': 'View work',
    'hero.cta2': 'Iraten case',
    'work.title': 'Selected work',
    'work.sub': 'Identities from Pakia to Cabine — a playground sample from his portfolio PDFs.',
    'p.pakia.title': 'Pakia',
    'p.pakia.meta': 'Branding & identity · baby soap',
    'p.vanil.title': 'Vanil',
    'p.vanil.meta': 'Logo & identity · home sweets',
    'p.selma.title': 'Selma',
    'p.selma.meta': 'Visual identity · women’s health',
    'p.cabine.title': 'Cabine Design',
    'p.cabine.meta': 'Logo & color · cabinets & interiors',
    'p.titi.title': 'Titi & Nini',
    'p.titi.meta': 'Logo & color · kidswear',
    'case.eyebrow': 'Full case',
    'case.title': 'Iraten',
    'case.lede':
      'Minimal and modern, premium — with Iranian authenticity. Proposed logotype studies.',
    'case.meta': 'Shahrivar 1405 · five sketches',
    'case.c0': 'Cover',
    'case.c1': 'Mood',
    'case.c2': 'Sketch 1',
    'case.c3': 'Sketch 2',
    'case.c4': 'Sketch 3',
    'case.c5': 'Sketch 4',
    'case.c6': 'Sketch 5',
    'about.title': 'About',
    'about.body':
      'Mohammad Javad Kermani is a logo and visual identity designer and a bachelor of graphic design student. This page is an experimental sample, not an official site.',
    'contact.title': 'Say hello',
    'contact.lede': 'Happy to meet you on social too.',
    'foot.note': 'Ideas playground — Payload scaffold left untouched',
  },
}

let lang = 'fa'

function applyLang(next) {
  lang = next
  const root = document.documentElement
  root.lang = next
  root.dir = next === 'fa' ? 'rtl' : 'ltr'
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.getAttribute('data-i18n')
    const value = copy[next][key]
    if (value) el.textContent = value
  })
  const toggle = document.getElementById('langToggle')
  if (toggle) toggle.textContent = next === 'fa' ? 'EN' : 'فا'
}

function setupReveal() {
  const nodes = [
    ...document.querySelectorAll('.section-head, .work-row, .case-copy, .case-rail, .about-media, .about-copy, .contact'),
  ]
  nodes.forEach((n) => n.setAttribute('data-reveal', ''))
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in')
          io.unobserve(entry.target)
        }
      })
    },
    { threshold: 0.14 },
  )
  nodes.forEach((n) => io.observe(n))
}

document.getElementById('langToggle')?.addEventListener('click', () => {
  applyLang(lang === 'fa' ? 'en' : 'fa')
})

applyLang('fa')
setupReveal()
