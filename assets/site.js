/* 港大论坛 存档 -- progressive enhancement only; every page works without this file. */
(function () {
  'use strict';

  var TIMEOUT_MS = 15000;

  // External images: load on click.  The 2005 image hosts are mostly gone; some of them
  // never answer at all, so give up after TIMEOUT_MS and point at the Internet Archive.
  function loadExt(box, url) {
    if (box.getAttribute('data-state')) return;
    var a = box.querySelector('a'), note = box.querySelector('i'), img = new Image(), done = false;
    box.setAttribute('data-state', 'loading');
    a.textContent = '正在加载…';

    function fail() {
      if (done) return;
      done = true;
      box.removeAttribute('data-state');
      box.classList.add('dead');
      a.textContent = '图片已失效';
      a.href = 'https://web.archive.org/web/2010/' + url;
      if (note) note.textContent = '在 Internet Archive 中查找';
    }

    img.referrerPolicy = 'no-referrer';
    img.alt = url;
    img.onload = function () {
      if (done) return;
      done = true;
      box.removeAttribute('data-state');
      box.innerHTML = '';
      var link = document.createElement('a');
      link.href = url;
      link.target = '_blank';
      link.rel = 'noopener';
      link.appendChild(img);
      box.appendChild(link);
    };
    img.onerror = fail;
    setTimeout(fail, TIMEOUT_MS);
    img.src = url;
  }

  // "跳转到第 N 页": page 1 has its own file name (index.html / t123.html)
  function jump(e) {
    var b = e.target.closest && e.target.closest('.pager button');
    if (!b) return;
    var input = b.parentNode.querySelector('input');
    var n = parseInt(input.value, 10), max = parseInt(input.getAttribute('data-max'), 10);
    if (!n || n < 1 || n > max) { input.value = ''; return; }
    location.href = n === 1 ? input.getAttribute('data-first')
      : input.getAttribute('data-base') + n + input.getAttribute('data-ext');
  }

  function jumpEnter(e) {
    if (e.key === 'Enter' && e.target.matches && e.target.matches('.pager input')) {
      var b = e.target.parentNode.querySelector('button');
      if (b) b.click();
    }
  }

  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('.extimg > a');
    if (a) {
      e.preventDefault();
      loadExt(a.parentNode, a.parentNode.getAttribute('data-url'));
      return;
    }
    jump(e);
    if (e.target.closest && e.target.closest('.tools button.loadall')) {
      var boxes = document.querySelectorAll('.extimg:not([data-state]):not(.dead)');
      for (var i = 0; i < boxes.length; i++) loadExt(boxes[i], boxes[i].getAttribute('data-url'));
    }
  });
  document.addEventListener('keydown', jumpEnter);

  // Avatars that pointed at third-party hosts: hide the broken image instead of showing an icon.
  document.addEventListener('error', function (e) {
    if (e.target && e.target.tagName === 'IMG' && e.target.classList.contains('ext')) e.target.style.display = 'none';
  }, true);
})();
