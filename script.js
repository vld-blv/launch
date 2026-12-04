(function () {
  var lb = document.getElementById("lb"),
    im = lb.querySelector("img"),
    cap = lb.querySelector(".lbc"),
    bp = lb.querySelector(".lbp"),
    bn = lb.querySelector(".lbx"),
    grp = [],
    k = 0;
  function show() {
    var t = grp[k];
    im.src = t.src;
    im.alt = t.alt || "";
    var f = t.closest("figure"),
      c = f && f.querySelector("figcaption");
    cap.textContent =
      (grp.length > 1 ? k + 1 + " / " + grp.length + (c ? " · " : "") : "") +
      (c ? c.textContent : "");
    bp.style.display = bn.style.display = grp.length > 1 ? "block" : "none";
  }
  function step(d) {
    k = (k + d + grp.length) % grp.length;
    show();
  }
  document.addEventListener("click", function (e) {
    var t = e.target;
    if (t.closest && t.closest(".lbd")) {
      e.stopPropagation();
      dl(im);
      return;
    }
    if (t.closest && t.closest(".lbn")) {
      e.stopPropagation();
      step(t.closest(".lbx") ? 1 : -1);
      return;
    }
    if (t.matches && t.matches(".shots img, .fig")) {
      grp = t.matches(".fig")
        ? [t]
        : [].slice.call(t.closest(".shots").querySelectorAll("img"));
      k = grp.indexOf(t);
      show();
      lb.classList.add("on");
    } else if (lb.classList.contains("on")) {
      lb.classList.remove("on");
    }
  });
  document.addEventListener("keydown", function (e) {
    if (!lb.classList.contains("on")) return;
    if (e.key === "Escape") lb.classList.remove("on");
    if (e.key === "ArrowLeft") step(-1);
    if (e.key === "ArrowRight") step(1);
  });
  var tx = 0;
  lb.addEventListener(
    "touchstart",
    function (e) {
      tx = e.touches[0].clientX;
    },
    { passive: true },
  );
  lb.addEventListener(
    "touchend",
    function (e) {
      var d = e.changedTouches[0].clientX - tx;
      if (Math.abs(d) > 50 && grp.length > 1) step(d > 0 ? -1 : 1);
    },
    { passive: true },
  );

  /* скачивание картинок */
  // Prepare files before a tap so mobile sharing keeps user activation.
  var preparedImageFiles = new Map();
  var touch = window.matchMedia && matchMedia("(pointer:coarse)").matches;
  if (
    touch &&
    navigator.share &&
    navigator.canShare &&
    typeof File !== "undefined"
  ) {
    document.querySelectorAll(".shots img, .fig").forEach(function (img) {
      var source = img.currentSrc || img.src;
      fetch(source)
        .then(function (response) {
          if (!response.ok) throw new Error("Image request failed");
          return response.blob();
        })
        .then(function (blob) {
          preparedImageFiles.set(
            source,
            new File([blob], imageName(img), { type: blob.type }),
          );
        })
        .catch(function () {
          // Direct downloads remain available if a share file cannot be prepared.
        });
    });
  }
  function imageName(img) {
    return (
      ((img.alt || "image")
        .replace(/[^0-9A-Za-zА-Яа-яЁё]+/g, "-")
        .replace(/^-+|-+$/g, "")
        .slice(0, 70) || "image") + ".jpg"
    );
  }
  function dl(img) {
    var source = img.currentSrc || img.src;
    var name = imageName(img);
    var file = preparedImageFiles.get(source);
    if (touch && file && navigator.canShare({ files: [file] })) {
      navigator.share({ files: [file] }).catch(function (error) {
        if (error.name !== "AbortError") saveImageUrl(source, name);
      });
      return;
    }
    saveImageUrl(source, name);
  }
  function saveImageUrl(url, name) {
    var link = document.createElement("a");
    link.href = url;
    link.download = name;
    document.body.appendChild(link);
    link.click();
    setTimeout(function () {
      link.remove();
    }, 1500);
  }
  document
    .querySelectorAll(
      ".case:not(#c3) .shots figure, .case:not(#c3) .k-card > img.fig",
    )
    .forEach(function (el) {
      var img = el.tagName === "IMG" ? el : el.querySelector("img"),
        b = document.createElement("button");
      b.type = "button";
      b.className = "dl";
      b.textContent = "Скачать картинку";
      b.addEventListener("click", function (e) {
        e.stopPropagation();
        dl(img);
      });
      if (el.tagName === "IMG") el.insertAdjacentElement("afterend", b);
      else el.appendChild(b);
    });

  /* копирование ссылок */
  document.querySelectorAll('a.lk[href^="http"]').forEach(function (a) {
    var w = document.createElement("div");
    w.className = "lkw";
    a.parentNode.insertBefore(w, a);
    w.appendChild(a);
    var b = document.createElement("button");
    b.type = "button";
    b.className = "cp";
    b.textContent = "Копировать";
    b.setAttribute("aria-label", "Копировать ссылку");
    b.addEventListener("click", function () {
      var u = a.href;
      function done() {
        b.textContent = "Скопировано";
        b.classList.add("ok");
        setTimeout(function () {
          b.textContent = "Копировать";
          b.classList.remove("ok");
        }, 1600);
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(u).then(done, fb);
      } else fb();
      function fb() {
        var t = document.createElement("textarea");
        t.value = u;
        t.className = "clipboard-fallback";
        document.body.appendChild(t);
        t.select();
        try {
          document.execCommand("copy");
          done();
        } catch (x) {}
        document.body.removeChild(t);
      }
    });
    w.appendChild(b);
  });

  /* предыдущий / следующий кейс */
  var cs = [].slice.call(document.querySelectorAll(".case")),
    names = cs.map(function (c) {
      return c.querySelector("h2").textContent;
    });
  cs.forEach(function (c, i) {
    var n = document.createElement("div");
    n.className = "pn";
    var p =
      i > 0
        ? '<a class="pv" href="#' +
          cs[i - 1].id +
          '"><small>← Предыдущий кейс</small><b>' +
          names[i - 1] +
          "</b></a>"
        : '<span class="ph"></span>';
    var x =
      i < cs.length - 1
        ? '<a class="nx" href="#' +
          cs[i + 1].id +
          '"><small>Следующий кейс →</small><b>' +
          names[i + 1] +
          "</b></a>"
        : '<span class="ph"></span>';
    n.innerHTML = p + x + '<a class="all" href="#">Все кейсы</a>';
    c.appendChild(n);
  });

  /* наверх */
  var up = document.getElementById("up");
  up.addEventListener("click", function () {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
  window.addEventListener(
    "scroll",
    function () {
      up.classList.toggle(
        "on",
        window.scrollY > 500 && document.body.classList.contains("in-case"),
      );
    },
    { passive: true },
  );
})();

(function () {
  document.documentElement.classList.add("js");
  var cases = document.querySelectorAll(".case");
  function route() {
    var h = (location.hash || "").replace("#", ""),
      found = false;
    cases.forEach(function (c) {
      var on = c.id === h;
      c.classList.toggle("on", on);
      c.hidden = !on;
      if (on) found = true;
    });
    document.body.classList.toggle("in-case", found);
    window.scrollTo(0, 0);
  }
  window.addEventListener("hashchange", route);
  route();
})();
