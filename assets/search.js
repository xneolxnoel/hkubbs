/* Title search over every topic, done in the browser (assets/data/titles.json). */
(function () {
  'use strict';
  var form = document.querySelector('.search'), box = document.querySelector('.results'), data = null, seq = 0;

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  function run() {
    var q = form.querySelector('input').value.trim().toLowerCase(), my = ++seq;
    if (!q) { box.innerHTML = ''; return; }
    box.innerHTML = '<p class="hint">搜索中…</p>';
    load(function (rows) {
      if (my !== seq) return;
      var hits = [];
      for (var i = 0; i < rows.length; i++) {
        var r = rows[i];
        if (r[1].toLowerCase().indexOf(q) >= 0) { hits.push(r); if (hits.length >= 200) break; }
      }
      if (!hits.length) { box.innerHTML = '<p>没有找到标题包含「' + esc(q) + '」的主题。</p>'; return; }
      var html = '<p>找到 ' + hits.length + (hits.length >= 200 ? '+' : '') + ' 个主题（按回复时间倒序）</p><ul>';
      for (var j = 0; j < hits.length; j++) {
        var r = hits[j], re = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'ig');
        html += '<li><a href="f' + r[0] + '/t' + r[2] + '.html">' + esc(r[1]).replace(re, function (m) { return '<mark>' + m + '</mark>'; }) +
          '</a> <span class="where">' + esc(r[3]) + ' · ' + esc(r[4]) + ' · 回复 ' + r[5] + '</span></li>';
      }
      box.innerHTML = html + '</ul>';
    });
  }

  function load(cb) {
    if (data) { cb(data); return; }
    var x = new XMLHttpRequest();
    x.open('GET', 'assets/data/titles.json', true);
    x.onload = function () { try { data = JSON.parse(x.responseText); } catch (e) { data = []; } cb(data); };
    x.onerror = function () { cb([]); };
    x.send();
  }

  var timer;
  form.querySelector('input').addEventListener('input', function () { clearTimeout(timer); timer = setTimeout(run, 150); });
})();
