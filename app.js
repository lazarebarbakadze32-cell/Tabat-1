const $ = (s) => document.querySelector(s);
const $$ = (s) => document.querySelectorAll(s);

// Mobile menu
$('#menu').addEventListener('click', () => {
  const open = $('#links').classList.toggle('open');
  $('#menu').setAttribute('aria-expanded', open);
});

// Scroll progress and back to top
addEventListener('scroll', () => {
  const max = document.documentElement.scrollHeight - innerHeight;
  $('#bar').style.width = (max ? (scrollY / max) * 100 : 0) + '%';
});
$('#top').addEventListener('click', () => scrollTo({ top: 0, behavior: 'smooth' }));

// Reveal on scroll and count-up numbers
if ('IntersectionObserver' in window) {
  document.documentElement.classList.add('js');
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add('show');
      e.target.querySelectorAll('[data-count]').forEach((el) => {
        const end = Number(el.dataset.count);
        let n = 0;
        const timer = setInterval(() => {
          el.textContent = ++n;
          if (n >= end) clearInterval(timer);
        }, 1000 / end);
      });
      io.unobserve(e.target);
    });
  });
  $$('.reveal, .stats').forEach((el) => io.observe(el));
}

// Photo viewer
if ($('.ph')) {
  const box = document.createElement('dialog');
  box.innerHTML = '<button class="btn">Close</button><img alt="">';
  document.body.append(box);
  $$('.ph').forEach((b) => b.addEventListener('click', () => {
    const big = box.querySelector('img');
    big.src = b.querySelector('img').src;
    big.alt = b.querySelector('img').alt;
    box.showModal();
  }));
  box.addEventListener('click', (e) => { if (e.target.tagName !== 'IMG') box.close(); });
}

const say = (form, text) => { form.querySelector('.msg').textContent = text; };

// Contact form (Netlify Forms)
if ($('#contact')) {
  $('#contact').addEventListener('submit', async (e) => {
    e.preventDefault();
    const form = e.target;
    try {
      const res = await fetch('/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams(new FormData(form)).toString()
      });
      if (!res.ok) throw new Error();
      form.reset();
      say(form, 'Message sent. Thank you!');
    } catch {
      say(form, 'Message not sent. This form works after the site is published on Netlify.');
    }
  });
}

// Demo register and log in (this browser only)
const store = {
  get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } }
};
const hash = (text) => [...text].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) | 0, 7);

if ($('#register')) {
  const reg = $('#register');
  const log = $('#login');
  const out = $('#logout');
  reg.addEventListener('submit', (e) => {
    e.preventDefault();
    const user = {
      name: $('#r-name').value.trim(),
      email: $('#r-email').value.trim().toLowerCase(),
      pass: hash($('#r-pass').value)
    };
    if (!store.set('tabatUser', user)) return say(reg, 'This browser blocks saving. Allow site data and try again.');
    reg.reset();
    say(reg, 'Account created. Now log in.');
  });
  log.addEventListener('submit', (e) => {
    e.preventDefault();
    const user = store.get('tabatUser');
    const ok = user && user.email === $('#l-email').value.trim().toLowerCase() && user.pass === hash($('#l-pass').value);
    say(log, ok ? `Welcome, ${user.name}!` : 'Wrong email or password. Register first if you have no account.');
    out.hidden = !ok;
    if (ok) log.reset();
  });
  out.addEventListener('click', () => { out.hidden = true; say(log, 'You are logged out.'); });
}
