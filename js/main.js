/* Z Shifting Services – vanilla JS, no dependencies */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var bn = function (n) { return String(n).replace(/\d/g, function (d) { return '০১২৩৪৫৬৭৮৯'[d]; }); };

  /* ---------- Header: solid after scrolling ---------- */
  var hdr = $('#hdr');
  var solid = null;
  function onScroll() { var s = window.scrollY > 24; if (s !== solid) { solid = s; hdr.classList.toggle('solid', s); } }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Mobile menu ---------- */
  var menu = $('#menu'), openB = $('#menu-open');
  function setMenu(open, refocus) {
    menu.classList.toggle('open', open);
    menu.inert = !open;
    $$('main, .hdr, .ftr, .bar, .fab').forEach(function (el) { el.inert = open; });
    document.body.classList.toggle('lock', open);
    openB.setAttribute('aria-expanded', open);
    if (open) $('#menu-close').focus(); else if (refocus) openB.focus();
  }
  openB.addEventListener('click', function () { setMenu(true); });
  $('#menu-close').addEventListener('click', function () { setMenu(false, true); });
  menu.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && menu.classList.contains('open')) setMenu(false, true);
  });
  window.matchMedia('(min-width:1180px)').addEventListener('change', function (m) {
    if (m.matches && menu.classList.contains('open')) setMenu(false);
  });

  /* ---------- Scroll reveal ---------- */
  var ro = null;
  if ('IntersectionObserver' in window) {
    ro = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); ro.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -6% 0px' });
    $$('[data-reveal]').forEach(function (el) { ro.observe(el); });
  } else $$('[data-reveal]').forEach(function (el) { el.classList.add('in'); });

  /* ---------- Mobile bar: appears once the hero buttons scroll away ---------- */
  if ('IntersectionObserver' in window) new IntersectionObserver(function (e) {
    $('.bar').classList.toggle('off', e[e.length - 1].isIntersecting);
  }).observe($('.hero .cta'));

  /* ---------- Premium: headings split into words ---------- */
  $$('main h2').forEach(function (h) {
    var k = 0;
    (function walk(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (c) {
        if (c.nodeType === 3) {
          var f = document.createDocumentFragment();
          c.nodeValue.split(/(\s+)/).forEach(function (t) {
            if (!t) return;
            if (/^\s+$/.test(t)) { f.appendChild(document.createTextNode(' ')); return; }
            var s = document.createElement('span');
            s.className = 'w'; s.style.setProperty('--k', k++); s.textContent = t; f.appendChild(s);
          });
          node.replaceChild(f, c);
        } else if (c.nodeType === 1) walk(c);
      });
    })(h);
    h.classList.add('split-h');
    if (ro) ro.observe(h); else h.classList.add('in');
  });

  /* Once a card has arrived, drop the entrance delay so hover responds at once */
  $$('.card, .rev').forEach(function (el) {
    el.addEventListener('transitionend', function (e) {
      if (e.target === el && e.propertyName === 'opacity') el.classList.add('done');
    });
  });

  /* ---------- Premium: scroll progress + truck on the route ---------- */
  var prog = $('#prog'), route = $('.route'), road = $('.road'), fill = $('.fill'), rig = $('.rig');
  var steps = $$('.step', route), ticking = false, max = 0, vh = 0, rTop = 0, rH = 0, tops = [];
  /* positions are measured once (and again on resize), never while scrolling */
  function measure() {
    var y = window.scrollY, r = road.getBoundingClientRect();
    vh = window.innerHeight; max = document.documentElement.scrollHeight - vh;
    rTop = r.top + y; rH = r.height;
    tops = steps.map(function (s) { return s.getBoundingClientRect().top + y; });
    ask();
  }
  function paint() {
    ticking = false;
    var sy = window.scrollY;
    prog.style.transform = 'scaleX(' + (max > 0 ? Math.min(1, sy / max) : 0) + ')';
    if (sy + vh > rTop - 200 && sy < rTop + rH + 200) {
      var p = Math.max(0, Math.min(1, (sy + vh * 0.55 - rTop) / rH));
      fill.style.transform = 'scaleY(' + p.toFixed(4) + ')';
      rig.style.transform = 'translateY(' + (p * rH).toFixed(1) + 'px)';
      var y = rTop + p * rH;
      steps.forEach(function (s, i) { var on = tops[i] <= y; if (s._on !== on) { s._on = on; s.classList.toggle('on', on); } });
    }
  }
  function ask() { if (!ticking) { ticking = true; requestAnimationFrame(paint); } }
  window.addEventListener('scroll', ask, { passive: true });
  window.addEventListener('resize', measure);
  window.addEventListener('load', measure);
  if ('ResizeObserver' in window) new ResizeObserver(measure).observe(document.body);
  measure();

  /* ---------- Premium: current section in the menu ---------- */
  if ('IntersectionObserver' in window) {
    var links = $$('.nav a');
    var so = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        links.forEach(function (a) {
          if (a.getAttribute('href') !== '#' + e.target.id) return;
          a.classList.toggle('on', e.isIntersecting);
          if (e.isIntersecting) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-45% 0px -54% 0px' });
    $$('main section[id]').forEach(function (s) { so.observe(s); });
  }

  /* ---------- Premium: spotlight follows the mouse on service cards ---------- */
  if (window.matchMedia('(hover:hover)').matches) {
    $$('.card.ico').forEach(function (c) {
      c.addEventListener('pointermove', function (e) {
        var b = c.getBoundingClientRect();
        c.style.setProperty('--mx', e.clientX - b.left + 'px');
        c.style.setProperty('--my', e.clientY - b.top + 'px');
      });
    });
    /* magnetic main buttons */
    if (!reduce.matches) $$('.cta .btn, .band .btn').forEach(function (b) {
      b.addEventListener('pointermove', function (e) {
        var r = b.getBoundingClientRect();
        b.style.transform = 'translate(' + ((e.clientX - r.left) / r.width - 0.5) * 10 + 'px,' + ((e.clientY - r.top) / r.height - 0.5) * 8 + 'px)';
      });
      b.addEventListener('pointerleave', function () { b.style.transform = ''; });
    });
  }

  /* ---------- Premium: numbers count up once ---------- */
  if ('IntersectionObserver' in window && !reduce.matches) {
    var co = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        co.unobserve(e.target);
        var el = e.target, end = +el.dataset.n, dec = +el.dataset.d, suf = el.dataset.s, t0 = performance.now();
        (function f(now) {
          var p = Math.max(0, Math.min(1, (now - t0) / 1400)), q = 1 - Math.pow(1 - p, 3);
          el.textContent = bn((end * q).toFixed(dec)) + suf;
          if (p < 1) requestAnimationFrame(f);
        })(t0);
      });
    }, { threshold: 0.6 });
    $$('[data-n]').forEach(function (el) { co.observe(el); });
  }

  /* ---------- Pause looping animations in sections that are off screen ---------- */
  if ('IntersectionObserver' in window) {
    var zo = new IntersectionObserver(function (es) {
      es.forEach(function (e) { e.target.classList.toggle('asleep', !e.isIntersecting); });
    }, { rootMargin: '80px' });
    $$('.hero, .sec').forEach(function (s) { zo.observe(s); });
  }

  /* ---------- Mobile: hero story pause ---------- */
  var story = $('#story');
  story.addEventListener('click', function () {
    var on = $('.hero').classList.toggle('paused');
    story.setAttribute('aria-pressed', on);
  });

  /* ---------- Mobile: header hides on scroll down; hero photo parallax ---------- */
  var phone768 = window.matchMedia('(max-width:767px)');
  var lastY = window.scrollY, heroImg = $('.hero-img');
  window.addEventListener('scroll', function () {
    var y = window.scrollY;
    if (Math.abs(y - lastY) > 6) {
      hdr.classList.toggle('away', phone768.matches && y > lastY && y > vh * 0.6 && !hdr.contains(document.activeElement));
      lastY = y;
    }
    if (!reduce.matches && phone768.matches) { if (y < vh * 1.2) heroImg.style.transform = 'translate3d(0,' + (y * 0.22).toFixed(1) + 'px,0)'; }
    else if (heroImg.style.transform) heroImg.style.transform = '';
  }, { passive: true });
  hdr.addEventListener('focusin', function () { hdr.classList.remove('away'); });

  /* ---------- Mobile: swipe carousels with dots ---------- */
  $$('.snap, .reels').forEach(function (car) {
    var items = Array.prototype.slice.call(car.children), wait = false;
    var dots = document.createElement('div');
    dots.className = 'dots'; dots.setAttribute('aria-hidden', 'true');
    items.forEach(function () { dots.appendChild(document.createElement('i')); });
    car.parentNode.insertBefore(dots, car.nextSibling);
    function mark() {
      wait = false;
      var mid = car.getBoundingClientRect().left + car.clientWidth / 2, best = 0, bd = Infinity;
      items.forEach(function (it, i) {
        var r = it.getBoundingClientRect(), d = Math.abs(r.left + r.width / 2 - mid);
        if (d < bd) { bd = d; best = i; }
      });
      /* the ends cannot reach the centre, so follow the scroll position there */
      if (car.scrollLeft < 12) best = 0;
      else if (car.scrollLeft > car.scrollWidth - car.clientWidth - 12) best = items.length - 1;
      items.forEach(function (it, i) { it.classList.toggle('act', i === best); dots.children[i].classList.toggle('act', i === best); });
    }
    car.addEventListener('scroll', function () { if (!wait) { wait = true; requestAnimationFrame(mark); } }, { passive: true });
    function setup() {
      dots.classList.toggle('on', phone768.matches);
      if (phone768.matches) { car.tabIndex = 0; mark(); }
      else { car.removeAttribute('tabindex'); items.forEach(function (it) { it.classList.remove('act'); }); }
    }
    phone768.addEventListener('change', setup);
    setup();
  });

  /* ---------- Gallery: seamless slow marquee ----------
     Each row keeps a pixel offset wrapped to the width of one image set.
     Enough clones are added to fill the row, so the wrap is never visible. */
  var SPEED = 30; // px per second
  var userPaused = false, dragged = false;

  function Row(el) {
    var self = this;
    this.el = el; this.track = $('.track', el); this.dir = +el.dataset.dir;
    this.items = $$('li', this.track); this.x = 0; this.v = 0; this.set = 0;
    this.hover = false; this.drag = null; this.target = null; this.hold = 0;
    this.measure();
    window.addEventListener('resize', function () { self.measure(); });

    el.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') self.hover = true; });
    el.addEventListener('pointerleave', function () { self.hover = false; });
    el.addEventListener('focusin', function (e) {
      self.focus = e.target.matches(':focus-visible');
      if (!self.focus) return;
      el.scrollLeft = 0; // keep the focused photo in view with the transform, not native scroll
      var li = e.target.closest('li');
      self.target = self.near(li.offsetLeft - 24);
    });
    el.addEventListener('focusout', function () { self.focus = false; });
    el.addEventListener('scroll', function () { el.scrollLeft = 0; });
    el.addEventListener('dragstart', function (e) { e.preventDefault(); });
    el.addEventListener('pointerdown', function (e) {
      if (e.button) return;
      dragged = false; self.target = null; self.v = 0;
      self.drag = { id: e.pointerId, x0: e.clientX, x: e.clientX, t: e.timeStamp, on: false };
    });
    el.addEventListener('pointermove', function (e) {
      var d = self.drag; if (!d || d.id !== e.pointerId) return;
      if (!d.on && Math.abs(e.clientX - d.x0) > 6) {
        d.on = dragged = true; el.classList.add('drag');
        try { el.setPointerCapture(e.pointerId); } catch (_) {}
      }
      if (!d.on) return;
      var dx = e.clientX - d.x, dt = Math.max(1, e.timeStamp - d.t);
      self.x -= dx; self.v = 0.6 * (-dx / dt * 1000) + 0.4 * self.v;
      d.x = e.clientX; d.t = e.timeStamp;
    });
    function end(e) {
      var d = self.drag; if (!d || d.id !== e.pointerId) return;
      if (e.timeStamp - d.t > 120) self.v = 0;
      self.drag = null; self.hold = performance.now() + 900;
      el.classList.remove('drag');
    }
    window.addEventListener('pointerup', end);
    window.addEventListener('pointercancel', end);
  }
  Row.prototype.measure = function () {
    $$('[data-clone]', this.track).forEach(function (c) { c.remove(); });
    this.set = this.items.reduce(function (s, li) { return s + li.getBoundingClientRect().width; }, 0);
    if (!this.set) return;
    var n = Math.ceil(this.el.clientWidth / this.set) + 1;
    for (var k = 1; k < n; k++) this.items.forEach(function (li) {
      var c = li.cloneNode(true); c.dataset.clone = ''; c.setAttribute('aria-hidden', 'true');
      $('button', c).tabIndex = -1; this.track.appendChild(c);
    }, this);
  };
  /* closest equivalent of position p to the current offset */
  Row.prototype.near = function (p) { return p + Math.round((this.x - p) / this.set) * this.set; };
  Row.prototype.step = function (s) {
    var w = this.items[0].getBoundingClientRect().width;
    this.target = (this.target === null ? this.x : this.target) + s * w; this.v = 0;
  };
  Row.prototype.tick = function (dt, now) {
    if (!this.set) return;
    if (!this.drag) {
      if (this.target !== null) {
        this.x += (this.target - this.x) * (1 - Math.exp(-dt * 6));
        if (Math.abs(this.target - this.x) < 0.5) { this.x = this.target; this.target = null; this.hold = now + 900; }
      } else {
        var idle = userPaused || reduce.matches || this.hover || this.focus || now < this.hold;
        var goal = idle ? 0 : SPEED * this.dir;
        this.v += (goal - this.v) * (1 - Math.exp(-dt * 2.5)); // gentle ease to a stop and back
        this.x += this.v * dt;
      }
    }
    var p = ((this.x % this.set) + this.set) % this.set;
    this.track.style.transform = 'translate3d(' + (-p).toFixed(2) + 'px,0,0)';
  };
  var rows = $$('.marquee').map(function (el) { return new Row(el); });
  var running = false, last = 0;
  function frame(now) {
    if (!running) return;
    var dt = Math.min(0.05, (now - last) / 1000); last = now;
    rows.forEach(function (r) { r.tick(dt, now); });
    requestAnimationFrame(frame);
  }
  function run(on) {
    if (on && !running) { running = true; last = performance.now(); requestAnimationFrame(frame); }
    else if (!on) running = false;
  }
  if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { run(e[e.length - 1].isIntersecting); }, { rootMargin: '100px' }).observe($('#rows'));
  else run(true);
  $('#g-prev').addEventListener('click', function () { rows.forEach(function (r) { r.step(-1); }); });
  $('#g-next').addEventListener('click', function () { rows.forEach(function (r) { r.step(1); }); });
  var pauseB = $('#g-pause');
  pauseB.addEventListener('click', function () {
    userPaused = !userPaused;
    pauseB.setAttribute('aria-pressed', userPaused);
  });
  if (reduce.matches) pauseB.hidden = true;

  /* ---------- Lightbox ---------- */
  var lb = $('#lb'), lbImg = $('#lb-img'), stage = $('#lb-stage'), cur = 0, opener = null;
  var shots = $$('.shot').filter(function (b) { return !b.closest('[data-clone]'); });
  function show(i) {
    cur = (i + shots.length) % shots.length;
    var b = shots[cur];
    lbImg.style.transform = ''; lbImg.style.opacity = '';
    lbImg.classList.remove('pop'); void lbImg.offsetWidth; lbImg.classList.add('pop');
    lbImg.src = b.dataset.full; lbImg.alt = b.dataset.cap;
    $('#lb-n').textContent = bn(cur + 1) + ' / ' + bn(shots.length);
    $('#lb-c').textContent = b.dataset.cap;
    new Image().src = shots[(cur + 1) % shots.length].dataset.full;
  }
  $('#rows').addEventListener('click', function (e) {
    var b = e.target.closest('.shot'); if (!b) return;
    if (dragged) { dragged = false; return; }
    opener = b; show(+b.dataset.i);
    lb.showModal(); document.body.classList.add('lock');
  });
  lb.addEventListener('close', function () {
    document.body.classList.remove('lock');
    if (opener) opener.focus({ preventScroll: true });
  });
  $('#lb-x').addEventListener('click', function () { lb.close(); });
  $('#lb-p').addEventListener('click', function () { show(cur - 1); });
  $('#lb-nx').addEventListener('click', function () { show(cur + 1); });
  lb.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowLeft') show(cur - 1);
    if (e.key === 'ArrowRight') show(cur + 1);
  });
  var sw = null;
  stage.addEventListener('pointerdown', function (e) {
    sw = { x: e.clientX, y: e.clientY, bg: e.target === stage };
    try { stage.setPointerCapture(e.pointerId); } catch (_) {}
  });
  stage.addEventListener('pointermove', function (e) {
    if (!sw) return;
    var dx = e.clientX - sw.x;
    lbImg.style.transform = 'translateX(' + dx + 'px)';
    lbImg.style.opacity = Math.max(0.35, 1 - Math.abs(dx) / 500);
  });
  stage.addEventListener('pointerup', function (e) {
    if (!sw) return;
    var dx = e.clientX - sw.x, dy = e.clientY - sw.y, bg = sw.bg; sw = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) show(cur + (dx < 0 ? 1 : -1));
    else { lbImg.style.transform = ''; lbImg.style.opacity = ''; if (bg && Math.abs(dx) < 6 && Math.abs(dy) < 6) lb.close(); }
  });
  stage.addEventListener('pointercancel', function () { sw = null; lbImg.style.transform = ''; lbImg.style.opacity = ''; });

  /* ---------- Videos: custom play button, one at a time ---------- */
  var vids = $$('.frame video');
  vids.forEach(function (v) {
    var b = $('.play', v.parentNode);
    v.controls = false; b.hidden = false;
    b.addEventListener('click', function () { var p = v.play(); if (p) p.catch(function () {}); });
    v.addEventListener('play', function () {
      if (b.contains(document.activeElement)) { v.tabIndex = 0; v.focus({ preventScroll: true }); }
      b.hidden = true; v.controls = true;
      vids.forEach(function (o) { if (o !== v) o.pause(); });
    });
    v.addEventListener('ended', function () { v.controls = false; b.hidden = false; v.load(); });
  });

  /* ---------- Enquiry form -> WhatsApp ---------- */
  var form = $('#enquiry');
  var d = new Date();
  form.elements.date.min = d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
  function phone(v) { // accepts Bangla digits, +88, spaces and dashes
    return v.replace(/[০-৯]/g, function (c) { return '০১২৩৪৫৬৭৮৯'.indexOf(c); }).replace(/[^\d]/g, '').replace(/^88(?=01)/, '');
  }
  var rules = {
    name: function (v) { return v.trim().length > 1 ? '' : 'আপনার নাম লিখুন'; },
    phone: function (v) { return /^01[3-9]\d{8}$/.test(phone(v)) ? '' : '১১ সংখ্যার সঠিক মোবাইল নম্বর লিখুন'; },
    service: function (v) { return v ? '' : 'একটি সার্ভিস বেছে নিন'; }
  };
  function check(k) {
    var el = form.elements[k], m = rules[k](el.value);
    $('#' + k + '-e').textContent = m;
    if (m) el.setAttribute('aria-invalid', 'true'); else el.removeAttribute('aria-invalid');
    return !m;
  }
  Object.keys(rules).forEach(function (k) {
    form.elements[k].addEventListener('input', function () { if (this.hasAttribute('aria-invalid')) check(k); });
  });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var bad = Object.keys(rules).filter(function (k) { return !check(k); });
    if (bad.length) { form.elements[bad[0]].focus(); return; }
    var f = form.elements;
    var lines = ['আসসালামু আলাইকুম, Z Shifting Services। আমি ফ্রি সার্ভে বুক করতে চাই।', ''];
    [['নাম', f.name.value], ['মোবাইল', phone(f.phone.value)], ['সার্ভিস', f.service.value], ['কোথা থেকে', f.from.value], ['কোথায়', f.to.value],
      ['রুম / তলা / লিফট', f.rooms.value], ['তারিখ', f.date.value.split('-').reverse().join('/')], ['মেসেজ', f.message.value]]
      .forEach(function (p) { if (p[1].trim()) lines.push(p[0] + ': ' + p[1].trim()); });
    var a = document.createElement('a');
    a.href = 'https://wa.me/8801755998249?text=' + encodeURIComponent(lines.join('\n'));
    a.target = '_blank'; a.rel = 'noopener';
    document.body.appendChild(a); a.click(); a.remove();
    $('#form-status').textContent = 'WhatsApp খোলা হচ্ছে। সেখানে “Send” চাপলেই মেসেজ পৌঁছে যাবে।';
  });
})();
