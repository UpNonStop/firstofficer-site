/* Kiss and Tell. Stories come from FO_KISS. The living field stays still when asked. */
(function () {
  'use strict';

  var DATA = window.FO_KISS;
  var reduce = (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) || document.documentElement.classList.contains('fo-still');

  function usd(n) { return '$' + Math.round(n).toLocaleString('en-US'); }
  function fmt(n) { return Math.round(n).toLocaleString('en-US'); }
  function text(sel, value) {
    document.querySelectorAll(sel).forEach(function (el) { el.textContent = value; });
  }
  function programLabel(story) { return story.program ? story.program : 'Program not in the log'; }
  function cabinLabel(story) { return story.cabin ? story.cabin : 'Cabin not in the log'; }

  function figures(story) {
    var rate = Number(DATA.earnRate) || 2;
    var spend = Number(DATA.assumedMonthlySpend) || 10000;
    var cpp = ((story.cashFare - story.taxes) / story.points) * 100;
    return {
      cash: usd(story.cashFare),
      cpp: cpp.toFixed(1) + '¢',
      oop: ((story.taxes / story.cashFare) * 100).toFixed(1) + '%',
      store: usd(story.points * 0.01),
      ret: (rate * cpp).toFixed(1) + '¢',
      months: String(Math.round(story.points / (spend * rate))),
      spend: usd(spend),
      rate: String(rate),
      miles: fmt(story.points),
      taxes: story.taxCurrency === 'USD' ? usd(story.taxes) + ' USD' : fmt(story.taxes)
    };
  }

  function fillStory(story) {
    if (!story || story.open) return;
    var fig = figures(story);
    text('[data-client-type]', story.clientType);
    text('[data-location]', story.location);
    text('[data-brief]', story.brief);
    text('[data-past]', story.past);
    text('[data-caption]', story.photoCaption);
    var photo = document.querySelector('[data-photo]');
    if (photo) {
      photo.src = story.photo;
      photo.alt = story.photoAlt;
    }
    var steps = document.querySelector('[data-steps]');
    if (steps && story.journey) {
      steps.innerHTML = '';
      story.journey.forEach(function (item, i) {
        var li = document.createElement('li');
        if (i >= 2) li.className = 'kt-step-hot';
        var k = document.createElement('p');
        k.className = 'kt-mono';
        k.textContent = item.step;
        var line = document.createElement('p');
        line.textContent = item.line;
        li.appendChild(k);
        li.appendChild(line);
        steps.appendChild(li);
      });
    }
    text('[data-k="cash"]', fig.cash);
    text('[data-k="cpp"]', fig.cpp);
    text('[data-k="oop"]', fig.oop);
    text('[data-k="store"]', fig.store);
    text('[data-k="return"]', fig.ret);
    text('[data-k="months"]', fig.months);
    text('[data-k="spend"]', fig.spend);
    text('[data-k="rate"]', fig.rate);
    if (story.iiwi) {
      text('[data-score]', String(story.iiwi.score));
      text('[data-verdict]', story.iiwi.verdict);
      var marker = document.querySelector('[data-marker]');
      if (marker) marker.style.left = story.iiwi.score + '%';
      var list = document.querySelector('[data-pillars]');
      if (list && story.iiwi.pillars) {
        list.innerHTML = '';
        story.iiwi.pillars.forEach(function (pillar) {
          var li = document.createElement('li');
          li.className = 'kt-pillar';
          li.setAttribute('data-tone', pillar.tone);
          var name = document.createElement('span');
          name.textContent = pillar.name;
          var score = document.createElement('b');
          score.textContent = String(pillar.score);
          var bar = document.createElement('i');
          bar.style.setProperty('--w', pillar.score + '%');
          bar.setAttribute('aria-hidden', 'true');
          li.appendChild(name);
          li.appendChild(score);
          li.appendChild(bar);
          list.appendChild(li);
        });
      }
      var bar = document.querySelector('.kt-verdict-bar');
      if (bar) bar.setAttribute('aria-label', 'Verdict bar. The sample score ' + story.iiwi.score + ' sits in ' + story.iiwi.verdict + '.');
    }
  }

  function card(story) {
    var btn = document.createElement(story.open ? 'article' : 'button');
    if (!story.open) btn.type = 'button';
    btn.className = 'kt-card';
    var tags = document.createElement('ul');
    tags.className = 'kt-tags';
    var labels = story.open
      ? ['Open seat']
      : [story.clientType, story.region, programLabel(story), cabinLabel(story)];
    labels.forEach(function (label) {
      var li = document.createElement('li');
      li.textContent = label;
      tags.appendChild(li);
    });
    var title = document.createElement('h3');
    title.textContent = story.open ? story.title : story.clientType;
    var line = document.createElement('p');
    line.textContent = story.open ? story.line : story.location + '. ' + story.brief;
    btn.appendChild(tags);
    btn.appendChild(title);
    btn.appendChild(line);
    if (!story.open) {
      btn.addEventListener('click', function () {
        var target = document.getElementById('story');
        if (target) target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
      });
    }
    return btn;
  }

  function fillRail() {
    var rail = document.getElementById('kt-rail');
    if (!rail || !DATA || !DATA.stories) return;
    rail.innerHTML = '';
    DATA.stories.forEach(function (story) { rail.appendChild(card(story)); });
  }

  function dressFooter() {
    var foot = document.getElementById('fo-footer');
    if (!foot || !foot.shadowRoot) return;
    var fine = foot.shadowRoot.querySelector('.fine');
    if (fine) fine.textContent = 'Real, not typical. Individual results vary. An educational tool, not a licensed financial advisor, investment advisor or fiduciary.';
  }

  if (DATA && DATA.stories) {
    var live = DATA.stories.filter(function (story) { return !story.open; })[0];
    fillStory(live);
    fillRail();
  }
  var marker = document.querySelector('[data-marker]');
  if (marker && !marker.style.left) marker.style.left = '87%';
  dressFooter();
  setTimeout(dressFooter, 400);
  setTimeout(dressFooter, 1200);

  var a = document.querySelector('.kt-layer-a');
  var b = document.querySelector('.kt-layer-b');
  var kisses = document.querySelector('.kt-kisses');
  var bloom = document.querySelector('.kt-bloom');
  if (!a || !b || reduce) return;
  var px = 0, py = 0, tx = 0, ty = 0, raf = 0;
  function paint() {
    raf = 0;
    var y = window.scrollY || 0;
    px += (tx - px) * 0.08;
    py += (ty - py) * 0.08;
    a.style.transform = 'translate3d(' + (px * 0.42) + 'px,' + (y * -0.035 + py * 0.42) + 'px,0)';
    b.style.transform = 'translate3d(' + (px * -0.62) + 'px,' + (y * -0.07 + py * -0.48) + 'px,0)';
    if (kisses) kisses.style.transform = 'translate3d(' + (px * 0.28) + 'px,' + (y * -0.02 + py * 0.28) + 'px,0)';
    if (bloom) bloom.style.marginLeft = (px * 0.18) + 'px';
    if (Math.abs(tx - px) > 0.1 || Math.abs(ty - py) > 0.1) raf = requestAnimationFrame(paint);
  }
  function ask() { if (!raf) raf = requestAnimationFrame(paint); }
  addEventListener('scroll', ask, { passive: true });
  if (matchMedia('(pointer:fine)').matches) {
    addEventListener('pointermove', function (e) {
      tx = (e.clientX / innerWidth - 0.5) * 34;
      ty = (e.clientY / innerHeight - 0.5) * 22;
      ask();
    }, { passive: true });
  }
  ask();
})();
