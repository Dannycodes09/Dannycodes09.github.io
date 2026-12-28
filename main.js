import { createDeviceScene } from './scene.js';

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const smallScreen = window.matchMedia('(max-width: 900px)');

/* ---------- Navigation ---------- */
const navToggle = $('.nav-toggle');
const siteNav = $('#site-nav');
const siteHeader = $('.site-header');

function setNav(open) {
  if (!navToggle || !siteNav) return;
  navToggle.setAttribute('aria-expanded', String(open));
  navToggle.textContent = open ? 'Close' : 'Menu';
  siteNav.classList.toggle('is-open', open);
  document.body.classList.toggle('nav-open', open);
}

if (navToggle && siteNav) {
  navToggle.addEventListener('click', () => {
    setNav(navToggle.getAttribute('aria-expanded') !== 'true');
  });
  siteNav.addEventListener('click', (event) => {
    if (event.target.closest('a')) setNav(false);
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && siteNav.classList.contains('is-open')) {
      setNav(false);
      navToggle.focus();
    }
  });
  document.addEventListener('click', (event) => {
    if (siteNav.classList.contains('is-open') && !event.target.closest('.header-inner')) setNav(false);
  });
  smallScreen.addEventListener('change', () => {
    if (!smallScreen.matches) setNav(false);
  });
}

function updateHeader() {
  if (siteHeader) siteHeader.classList.toggle('is-scrolled', window.scrollY > 6);
}
window.addEventListener('scroll', updateHeader, { passive: true });
updateHeader();

/* ---------- Contact email: single source of truth is the link in the contact section ---------- */
const emailLink = $('[data-contact-email]');
const contactEmail = emailLink
  ? emailLink.getAttribute('href').replace(/^mailto:/i, '').trim()
  : '';

$$('[data-contact-email-copy]').forEach((link) => {
  if (!contactEmail) return;
  link.href = `mailto:${contactEmail}`;
  link.textContent = contactEmail;
});

const copyEmailBtn = $('[data-copy-email]');
if (copyEmailBtn) {
  copyEmailBtn.addEventListener('click', async () => {
    if (!contactEmail) return;
    const original = copyEmailBtn.textContent;
    try {
      await navigator.clipboard.writeText(contactEmail);
      copyEmailBtn.textContent = 'Copied';
    } catch {
      copyEmailBtn.textContent = contactEmail;
    }
    window.setTimeout(() => {
      copyEmailBtn.textContent = original;
    }, 1800);
  });
}

/* ---------- Plan links preselect the form ---------- */
$$('[data-plan]').forEach((link) => {
  link.addEventListener('click', () => {
    const select = $('#plan');
    if (select && link.dataset.plan) {
      select.value = link.dataset.plan;
      select.dispatchEvent(new Event('change', { bubbles: true }));
    }
  });
});

/* ---------- Contact form: validates, then prepares a real email draft ---------- */
const form = $('#contact-form');
const readyPanel = $('#brief-ready');
const briefPreview = $('#brief-preview');
const briefMailto = $('#brief-mailto');
const briefStatus = $('#form-status');
const copyBriefBtn = $('#copy-brief');
const editBriefBtn = $('#edit-brief');

const fieldConfig = {
  name: { required: true, message: 'Please tell me your name.' },
  business: { required: true, message: 'Please add your business name.' },
  email: { required: true, message: 'Please add an email address I can reply to.' },
  plan: { required: true, message: 'Pick the option closest to what you need.' },
  message: { required: true, message: 'A sentence or two about the business is plenty.' },
};

function fieldError(input) {
  const cfg = fieldConfig[input.name];
  if (!cfg) return '';
  const value = input.value.trim();
  if (cfg.required && !value) return cfg.message;
  if (input.name === 'email' && value && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)) {
    return "That email address doesn't look right. Mind checking it?";
  }
  if (input.name === 'message' && value && value.length < 12) {
    return 'Tell me a little more so I can give you a useful reply.';
  }
  return '';
}

function setFieldError(input, message) {
  const field = input.closest('.field');
  const errorEl = field ? field.querySelector('.field-error') : null;
  if (field) field.classList.toggle('has-error', Boolean(message));
  input.setAttribute('aria-invalid', message ? 'true' : 'false');
  if (errorEl) errorEl.textContent = message;
}

function validateForm() {
  if (!form) return true;
  let firstInvalid = null;
  $$('input, select, textarea', form).forEach((input) => {
    if (!input.name) return;
    const message = fieldError(input);
    setFieldError(input, message);
    if (message && !firstInvalid) firstInvalid = input;
  });
  if (firstInvalid) {
    firstInvalid.focus();
    return false;
  }
  return true;
}

function selectedText(select) {
  if (!select) return '';
  return select.options[select.selectedIndex]?.textContent.trim() || '';
}

function buildBrief() {
  const data = new FormData(form);
  const name = String(data.get('name') || '').trim();
  const business = String(data.get('business') || '').trim();
  const email = String(data.get('email') || '').trim();
  const plan = selectedText($('#plan'));
  const timeline = selectedText($('#timeline'));
  const message = String(data.get('message') || '').trim();
  const lines = [
    `Name: ${name}`,
    `Business: ${business}`,
    `Email: ${email}`,
    `Looking for: ${plan}`,
    `Timeline: ${timeline}`,
    '',
    'What the website should do for the business:',
    message,
    '',
    "Sent from Danial Niazi's project brief form.",
  ];
  const subject = `Project brief — ${business || name}`;
  const mailto = `mailto:${contactEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines.join('\n'))}`;
  return { text: lines.join('\n'), subject, mailto };
}

if (form) {
  $$('input, select, textarea', form).forEach((input) => {
    const clear = () => {
      if (input.getAttribute('aria-invalid') === 'true') setFieldError(input, fieldError(input));
    };
    input.addEventListener('input', clear);
    input.addEventListener('change', clear);
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!validateForm()) {
      if (briefStatus) briefStatus.textContent = 'Please fix the highlighted fields and try again.';
      return;
    }
    const brief = buildBrief();
    if (briefPreview) briefPreview.textContent = brief.text;
    if (briefMailto) briefMailto.href = brief.mailto;
    if (briefStatus) briefStatus.textContent = '';
    form.hidden = true;
    if (readyPanel) {
      readyPanel.hidden = false;
      const heading = readyPanel.querySelector('h3');
      if (heading) {
        heading.setAttribute('tabindex', '-1');
        heading.focus({ preventScroll: true });
      }
      readyPanel.scrollIntoView({ behavior: reduceMotion.matches ? 'auto' : 'smooth', block: 'nearest' });
    }
  });
}

if (editBriefBtn && form && readyPanel) {
  editBriefBtn.addEventListener('click', () => {
    readyPanel.hidden = true;
    form.hidden = false;
    const first = $('#name');
    if (first) first.focus();
  });
}

if (copyBriefBtn && briefPreview) {
  copyBriefBtn.addEventListener('click', async () => {
    const text = briefPreview.textContent || '';
    const original = copyBriefBtn.textContent;
    try {
      await navigator.clipboard.writeText(text);
      copyBriefBtn.textContent = 'Copied';
    } catch {
      const range = document.createRange();
      range.selectNodeContents(briefPreview);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      copyBriefBtn.textContent = 'Selected — press Ctrl/Cmd+C';
    }
    window.setTimeout(() => {
      copyBriefBtn.textContent = original;
    }, 2200);
  });
}

if (briefMailto) {
  briefMailto.addEventListener('click', () => {
    if (briefStatus) briefStatus.textContent = 'Opening your email app with the brief filled in.';
  });
}

/* ---------- 3D scenes ---------- */
const heroStage = $('[data-model="hero"]');
const heroCanvas = $('#hero-canvas');
const processStage = $('[data-model="process"]');
const processCanvas = $('#process-canvas');
const steps = $$('.process-step');

let heroScene = null;
let processScene = null;
let processInitialized = false;
let rafId = 0;

function hasWebGL() {
  try {
    const test = document.createElement('canvas');
    const gl = test.getContext('webgl2') || test.getContext('webgl') || test.getContext('experimental-webgl');
    if (!gl) return false;
    const lose = gl.getExtension('WEBGL_lose_context');
    if (lose) lose.loseContext();
    return true;
  } catch {
    return false;
  }
}

function markFallback(stage, canvas) {
  if (!stage || !canvas) return;
  stage.classList.remove('is-ready');
  stage.classList.add('is-fallback');
  canvas.setAttribute('aria-hidden', 'true');
  document.body.classList.add('no-webgl');
}

function observeSceneVisibility(stageEl, scene) {
  if (!stageEl || !scene) return;
  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) scene.setVisible(entry.isIntersecting);
    },
    { rootMargin: '160px 0px' }
  );
  io.observe(stageEl);
}

function computeProcess() {
  const vh = window.innerHeight;
  const stageRect = processStage ? processStage.getBoundingClientRect() : null;
  const mobile = smallScreen.matches;
  let anchor = vh * 0.55;
  if (mobile && stageRect) {
    const below = Math.max(0, vh - stageRect.bottom);
    anchor = stageRect.bottom + below * 0.45;
  }
  let best = 0;
  let bestDist = Infinity;
  let containing = -1;
  steps.forEach((step, index) => {
    const r = step.getBoundingClientRect();
    const center = r.top + r.height / 2;
    if (r.top <= anchor && r.bottom >= anchor) containing = index;
    const dist = Math.abs(center - anchor);
    if (dist < bestDist) {
      bestDist = dist;
      best = index;
    }
  });
  if (containing >= 0) best = containing;
  return best;
}

function updateProcess(force = false) {
  if (!steps.length) return;
  if (reduceMotion.matches) {
    const last = steps.length - 1;
    steps.forEach((step, index) => step.classList.toggle('is-active', index === last));
    if (processScene) {
      processScene.setStage(last, true);
      processScene.setProgress(1);
      if (force) processScene.render(0);
    }
    return;
  }
  const active = computeProcess();
  steps.forEach((step, index) => step.classList.toggle('is-active', index === active));
  if (processScene) {
    processScene.setStage(active);
    processScene.setProgress(active / Math.max(1, steps.length - 1));
  }
}

async function initProcessScene() {
  if (processInitialized || !processStage || !processCanvas) return;
  if (document.body.classList.contains('no-webgl')) return;
  processInitialized = true;
  try {
    processScene = await createDeviceScene({ canvas: processCanvas, variant: 'process' });
  } catch {
    processScene = null;
  }
  if (!processScene) {
    markFallback(processStage, processCanvas);
    return;
  }
  processStage.classList.add('is-ready');
  observeSceneVisibility(processStage, processScene);
  updateProcess(true);
  if (reduceMotion.matches) {
    processScene.setStage(steps.length - 1, true);
    processScene.setProgress(1);
    processScene.render(0);
  }
}

function maybeInitProcess() {
  if (processInitialized || !processStage) return;
  if (document.body.classList.contains('no-webgl')) return;
  const r = processStage.getBoundingClientRect();
  if (r.top < window.innerHeight + 900 && r.bottom > -900) initProcessScene();
}

function startLoop() {
  if (rafId || reduceMotion.matches) return;
  rafId = window.requestAnimationFrame(tick);
}

function tick(now) {
  rafId = 0;
  if (reduceMotion.matches) return;
  if (heroScene && heroScene.state.visible) heroScene.render(now);
  if (processScene && processScene.state.visible) processScene.render(now);
  rafId = window.requestAnimationFrame(tick);
}

async function initScenes() {
  if (!heroStage || !heroCanvas || !processStage || !processCanvas) return;
  if (!hasWebGL()) {
    markFallback(heroStage, heroCanvas);
    markFallback(processStage, processCanvas);
    return;
  }
  try {
    await document.fonts.ready;
  } catch {
    /* fonts are optional for the scene */
  }

  try {
    heroScene = await createDeviceScene({ canvas: heroCanvas, variant: 'hero' });
  } catch {
    heroScene = null;
  }

  if (heroScene) {
    heroStage.classList.add('is-ready');
    observeSceneVisibility(heroStage, heroScene);
    if (reduceMotion.matches) heroScene.render(0);
  } else {
    markFallback(heroStage, heroCanvas);
  }

  const processObserver = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          initProcessScene();
          processObserver.disconnect();
        }
      }
    },
    { rootMargin: '700px 0px' }
  );
  processObserver.observe(processStage);
  maybeInitProcess();

  const resizeObserver = new ResizeObserver(() => {
    if (heroScene) {
      heroScene.resize();
      if (reduceMotion.matches) heroScene.render(0);
    }
    if (processScene) {
      processScene.resize();
      if (reduceMotion.matches) processScene.render(0);
    }
  });
  resizeObserver.observe(heroStage);
  resizeObserver.observe(processStage);

  startLoop();
}

window.addEventListener('scroll', () => {
  maybeInitProcess();
  updateProcess();
}, { passive: true });

window.addEventListener('resize', () => {
  updateProcess();
});

reduceMotion.addEventListener('change', () => {
  if (reduceMotion.matches) {
    if (heroScene) heroScene.render(0);
    if (processScene) {
      processScene.setStage(steps.length - 1, true);
      processScene.setProgress(1);
      processScene.render(0);
    }
    updateProcess(true);
  } else {
    updateProcess();
    startLoop();
  }
});

updateProcess();
initScenes();
