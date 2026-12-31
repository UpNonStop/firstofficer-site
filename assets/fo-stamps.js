(function () {
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var roots = document.querySelectorAll("[data-fo-stamps]");
  if (!roots.length) return;

  function loadNear(root) {
    var imgs = root.querySelectorAll("img[data-src]");
    imgs.forEach(function (img) {
      if (img.dataset.src) {
        img.src = img.dataset.src;
        img.removeAttribute("data-src");
      }
      var source = img.parentElement && img.parentElement.querySelector("source[data-srcset]");
      if (source) {
        source.srcset = source.dataset.srcset;
        source.removeAttribute("data-srcset");
      }
    });
  }

  roots.forEach(function (root) {
    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          loadNear(root);
          io.disconnect();
        });
      }, { rootMargin: "800px 0px" });
      io.observe(root);
    } else {
      loadNear(root);
    }

    var button = root.querySelector(".fo-stamps-pause");
    var rails = [].slice.call(root.querySelectorAll(".fo-stamps-rail"));
    var paused = false;
    var hovering = false;
    var focused = false;
    var ready = false;
    var state = rails.map(function (rail, index) {
      return { rail: rail, track: rail.querySelector(".fo-stamps-track"), dir: index % 2 ? 1 : -1, x: 0 };
    });

    function maxShift(item) {
      return Math.max(0, item.track.scrollWidth - item.rail.clientWidth);
    }

    function paint() {
      state.forEach(function (item) {
        var max = maxShift(item);
        if (item.x < -max) item.x = -max;
        if (item.x > 0) item.x = 0;
        item.track.style.transform = "translateX(" + item.x.toFixed(1) + "px)";
      });
    }

    function setPaused(next) {
      paused = next;
      if (button) {
        button.textContent = paused ? "Play stamps" : "Pause stamps";
        button.setAttribute("aria-pressed", paused ? "true" : "false");
      }
    }

    if (button) button.addEventListener("click", function () { setPaused(!paused); });
    root.addEventListener("mouseenter", function () { hovering = true; });
    root.addEventListener("mouseleave", function () { hovering = false; });
    root.addEventListener("focusin", function () { focused = true; });
    root.addEventListener("focusout", function () {
      focused = root.contains(document.activeElement);
    });

    if (reduce) {
      setPaused(true);
      if (button) button.hidden = true;
      return;
    }

    function startWhenReady() {
      var imgs = [].slice.call(root.querySelectorAll("img"));
      var waiting = imgs.filter(function (img) {
        var box = img.getBoundingClientRect();
        var near = box.right > -80 && box.left < window.innerWidth + 80;
        return near && (!img.complete || img.naturalWidth < 1);
      });
      if (waiting.length) {
        waiting.forEach(function (img) {
          img.addEventListener("load", startWhenReady, { once: true });
          img.addEventListener("error", startWhenReady, { once: true });
        });
        return;
      }
      if (ready) return;
      ready = true;
      state.forEach(function (item, index) {
        item.x = 0;
        item.dir = -1;
      });
      paint();
      var started = performance.now() + 900;
      var last = started;
      function tick(now) {
        if (now < started) { requestAnimationFrame(tick); return; }
        var dt = Math.min(40, now - last);
        last = now;
        if (!paused && !hovering && !focused) {
          state.forEach(function (item) {
            var max = maxShift(item);
            if (max < 2) return;
            item.x += item.dir * dt * 0.032;
            if (item.x <= -max) { item.x = -max; item.dir = 1; }
            if (item.x >= 0) { item.x = 0; item.dir = -1; }
          });
          paint();
        }
        requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    }
    startWhenReady();
  });
})();
