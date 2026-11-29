/* 港大论坛 存档 -- progressive enhancement only; every page works without this file. */
(function () {
  'use strict';

  // External images: load on click; if the host is gone, point at the Internet Archive.
  function extClick(e) {
    var a = e.target.closest && e.target.closest('.extimg > a');
    if (!a) return;
    var box = a.parentNode, url = box.getAttribute('data-url');
    e.preventDefault();
    loadExt(box, url);
  }

  function loadExt(box, url) {
    if (box.getAttribute('data-state')) return;
    var a = box.querySelector('a'), note = box.querySelector('i');
    box.setAttribute('data-state', 'loading');
    a.textContent = '正在加载…';
    var img = new Image();
    img.referrerPolicy = 'no-referrer';
    img.alt = url;
    img.onload = function () {
      box.removeAttribute('data-state');
      box.innerHTML = '';
      var link = document.createElement('a');
      link.href = url; link.target = '_blank'; link.rel = 'noopener';
      link.appendChild(img);
      box.appendChild(link);
    };
    img.onerror = function () {
      box.removeAttribute('data-state');
      box.classList.add('dead');
      a.textContent = '图片已失效';
      a.href = 'https://web.archive.org/web/2010/' + url;
      if (note) note.textContent = '在 Internet Archive 中查找';
    };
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
    extClick(e);
    jump(e);
    var all = e.target.closest && e.target.closest('.tools button.loadall');
    if (all) {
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
