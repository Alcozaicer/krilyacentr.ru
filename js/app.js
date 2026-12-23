(function () {
  'use strict';

  document.documentElement.classList.add('js');

  var WA_PHONE = '79999947636';

  /* ---------- Год в подвале ---------- */
  var yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- Шапка: тень при прокрутке ---------- */
  var header = document.querySelector('.site-header');
  function onScroll() {
    if (header) header.classList.toggle('scrolled', window.scrollY > 8);
  }
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ---------- Мобильное меню ---------- */
  var burger = document.querySelector('.burger');
  var mobileMenu = document.getElementById('mobileMenu');

  function closeMenu() {
    if (!burger || !mobileMenu) return;
    burger.setAttribute('aria-expanded', 'false');
    burger.setAttribute('aria-label', 'Открыть меню');
    mobileMenu.hidden = true;
    document.body.classList.remove('menu-open');
  }

  if (burger && mobileMenu) {
    burger.addEventListener('click', function () {
      var open = burger.getAttribute('aria-expanded') === 'true';
      if (open) {
        closeMenu();
      } else {
        burger.setAttribute('aria-expanded', 'true');
        burger.setAttribute('aria-label', 'Закрыть меню');
        mobileMenu.hidden = false;
        document.body.classList.add('menu-open');
      }
    });
    mobileMenu.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', closeMenu);
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth > 1140) closeMenu();
    });
  }

  /* ---------- Появление блоков при прокрутке ---------- */
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var revealEls = document.querySelectorAll('.reveal');
  if (reduceMotion || !('IntersectionObserver' in window)) {
    revealEls.forEach(function (el) { el.classList.add('in'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    revealEls.forEach(function (el) { io.observe(el); });
  }

  /* ---------- Галерея: лайтбокс ---------- */
  var lightbox = document.getElementById('lightbox');
  var lbImg = document.getElementById('lbImg');
  var galleryItems = Array.prototype.slice.call(document.querySelectorAll('.g-item'));
  var lbIndex = 0;

  function lbShow(i) {
    if (!galleryItems.length) return;
    lbIndex = (i + galleryItems.length) % galleryItems.length;
    var btn = galleryItems[lbIndex];
    var img = btn.querySelector('img');
    lbImg.src = btn.getAttribute('data-full');
    lbImg.alt = img ? img.alt : 'Фото из студии «Крылья»';
  }

  function lbOpen(i) {
    if (!lightbox) return;
    lbShow(i);
    lightbox.hidden = false;
    document.body.classList.add('menu-open');
  }

  function lbClose() {
    if (!lightbox) return;
    lightbox.hidden = true;
    document.body.classList.remove('menu-open');
  }

  galleryItems.forEach(function (btn, i) {
    btn.addEventListener('click', function () { lbOpen(i); });
  });

  if (lightbox) {
    lightbox.querySelector('.lb-close').addEventListener('click', lbClose);
    lightbox.querySelector('.lb-prev').addEventListener('click', function () { lbShow(lbIndex - 1); });
    lightbox.querySelector('.lb-next').addEventListener('click', function () { lbShow(lbIndex + 1); });
    lightbox.addEventListener('click', function (e) {
      if (e.target === lightbox) lbClose();
    });

    var touchX = null;
    lightbox.addEventListener('touchstart', function (e) {
      touchX = e.changedTouches[0].clientX;
    }, { passive: true });
    lightbox.addEventListener('touchend', function (e) {
      if (touchX === null) return;
      var dx = e.changedTouches[0].clientX - touchX;
      if (Math.abs(dx) > 50) lbShow(dx > 0 ? lbIndex - 1 : lbIndex + 1);
      touchX = null;
    }, { passive: true });
  }

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      if (lightbox && !lightbox.hidden) lbClose();
      else closeMenu();
      return;
    }
    if (lightbox && !lightbox.hidden) {
      if (e.key === 'ArrowLeft') lbShow(lbIndex - 1);
      if (e.key === 'ArrowRight') lbShow(lbIndex + 1);
    }
  });

  /* ---------- Форма записи → WhatsApp ---------- */
  var form = document.getElementById('leadForm');
  var successBox = document.getElementById('formSuccess');
  var successWa = document.getElementById('successWa');
  var successText = document.getElementById('successText');
  var formAgain = document.getElementById('formAgain');
  var courseSelect = document.getElementById('f-course');

  document.querySelectorAll('.js-book').forEach(function (link) {
    link.addEventListener('click', function () {
      var course = link.getAttribute('data-course');
      if (courseSelect && course) {
        for (var i = 0; i < courseSelect.options.length; i++) {
          if (courseSelect.options[i].text === course) {
            courseSelect.selectedIndex = i;
            break;
          }
        }
      }
    });
  });

  function setInvalid(input, bad) {
    var field = input.closest('.field') || input.closest('.consent');
    if (field) field.classList.toggle('invalid', bad);
  }

  if (form) {
    var nameInput = form.querySelector('[name="name"]');
    var phoneInput = form.querySelector('[name="phone"]');
    var childInput = form.querySelector('[name="child"]');
    var commentInput = form.querySelector('[name="comment"]');
    var consentInput = form.querySelector('[name="consent"]');

    [nameInput, phoneInput].forEach(function (inp) {
      inp.addEventListener('input', function () { setInvalid(inp, false); });
    });
    consentInput.addEventListener('change', function () {
      setInvalid(consentInput, !consentInput.checked);
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();

      var ok = true;
      if (!nameInput.value.trim()) { setInvalid(nameInput, true); ok = false; }
      var digits = phoneInput.value.replace(/\D/g, '');
      if (digits.length < 10) { setInvalid(phoneInput, true); ok = false; }
      if (!consentInput.checked) { setInvalid(consentInput, true); ok = false; }

      if (!ok) {
        var firstBad = form.querySelector('.invalid input');
        if (firstBad) firstBad.focus();
        return;
      }

      var lines = [
        'Здравствуйте! Заявка с сайта krilyacentr.ru:',
        'Имя: ' + nameInput.value.trim(),
        'Телефон: ' + phoneInput.value.trim()
      ];
      if (childInput.value.trim()) lines.push('Ребёнок: ' + childInput.value.trim());
      if (courseSelect && courseSelect.value) lines.push('Направление: ' + courseSelect.value);
      if (commentInput.value.trim()) lines.push('Комментарий: ' + commentInput.value.trim());

      var url = 'https://wa.me/' + WA_PHONE + '?text=' + encodeURIComponent(lines.join('\n'));
      var win = window.open(url, '_blank');
      if (successWa) successWa.href = url;
      if (successText) {
        successText.textContent = win
          ? 'Мы открыли WhatsApp — отправьте сообщение, и администратор свяжется с вами.'
          : 'Нажмите кнопку ниже, чтобы открыть WhatsApp и отправить готовое сообщение.';
      }
      form.hidden = true;
      if (successBox) successBox.hidden = false;
    });
  }

  if (formAgain && form) {
    formAgain.addEventListener('click', function () {
      form.reset();
      form.querySelectorAll('.invalid').forEach(function (el) { el.classList.remove('invalid'); });
      if (successBox) successBox.hidden = true;
      form.hidden = false;
      var first = form.querySelector('input');
      if (first) first.focus();
    });
  }
})();
