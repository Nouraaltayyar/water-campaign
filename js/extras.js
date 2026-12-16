/* إضافات: الاختبار + بطاقة التعهد */
(function () {
  var $ = function (i) { return document.getElementById(i); };
  var fmt = function (n) { return Number(n).toLocaleString("ar-SA"); };
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  /* ===== الأسئلة: عدّليها من هنا (a = رقم الإجابة الصحيحة تبدأ من 0) ===== */
  var Q = [
    { q: "أي وقت أنسب لري الحديقة لتقليل التبخر؟",
      o: ["وقت الظهيرة", "صباحًا باكرًا أو مساءً", "لا فرق بين الأوقات"], a: 1,
      e: "الحرارة العالية وقت الظهيرة ترفع التبخر، فيضيع جزء من الماء قبل أن تمتصه التربة." },
    { q: "المياه الجوفية العميقة في المملكة مورد...",
      o: ["متجدد يعوّضه المطر بسرعة", "غير متجدد تكوّن عبر آلاف السنين", "لا يُستخدم أبدًا"], a: 1,
      e: "تكوّنت هذه الطبقات عبر آلاف السنين، وسحبها أسرع من قدرتها على التجدد، فحمايتها أمانة للأجيال." },
    { q: "ماذا يفعل صنبور يتنقّط باستمرار؟",
      o: ["لا يؤثر على الاستهلاك", "قد يهدر مئات اللترات في الشهر", "يهدر لترين فقط في الشهر"], a: 1,
      e: "التسريب الصغير يبدو بسيطًا، لكنه يتراكم على مدار الشهر، ولهذا نفحص الصنابير دوريًا." },
    { q: "متى نشغّل الغسالة لترشيد المياه؟",
      o: ["بأي كمية ملابس", "بحمولة كاملة", "كل ساعة"], a: 1,
      e: "الحمولة الجزئية تستهلك تقريبًا كمية الماء نفسها، فاجمع الملابس ثم اغسلها دفعة واحدة." },
    { q: "أي طريقة ري توصل الماء إلى الجذور مباشرة وتقلل الهدر؟",
      o: ["الري بالتنقيط", "الرش الواسع", "الخرطوم المفتوح"], a: 0,
      e: "الري بالتنقيط يوجّه الماء إلى الجذور فقط، فيقل التبخر والهدر." }
  ];

  var box = $("qbox"), idx = 0, score = 0;

  function start() { idx = 0; score = 0; show(); }

  function show() {
    box.innerHTML = "";
    if (idx >= Q.length) { result(); return; }
    var q = Q[idx];
    var top = el("div", "qprog");
    top.append(el("span", null, "سؤال " + fmt(idx + 1) + " من " + fmt(Q.length)));
    var bar = el("div", "qbar"), fill = el("i");
    fill.style.width = (idx / Q.length * 100) + "%"; bar.append(fill);
    box.append(top, bar, el("h3", "qq", q.q));

    var opts = el("div", "qopts");
    var items = shuffle(q.o.map(function (t, i) { return { t: t, ok: i === q.a }; }));
    var exp = el("p", "qexp"); exp.hidden = true;
    var next = el("button", "btn tealb qnext", idx === Q.length - 1 ? "عرض النتيجة" : "السؤال التالي");
    next.type = "button"; next.hidden = true;

    items.forEach(function (it) {
      var b = el("button", "qopt", it.t); b.type = "button";
      b.onclick = function () {
        if (opts.dataset.done) return;
        opts.dataset.done = "1";
        if (it.ok) score++;
        Array.prototype.forEach.call(opts.children, function (x, k) { x.disabled = true; if (items[k].ok) x.classList.add("ok"); });
        if (!it.ok) b.classList.add("bad");
        exp.textContent = (it.ok ? "إجابة صحيحة. " : "ليست الإجابة الصحيحة. ") + q.e;
        exp.hidden = false; next.hidden = false; next.focus();
      };
      opts.append(b);
    });
    next.onclick = function () { idx++; show(); };
    box.append(opts, exp, next);
  }

  function result() {
    box.innerHTML = "";
    var msg = score === Q.length ? "ممتاز! معلوماتك عن الماء قوية، شاركها مع من حولك."
            : score >= 3 ? "جيد! عندك أساس طيب، والإرشادات أعلاه تكمّل الباقي."
            : "بداية موفقة. تصفح الإرشادات وأعد المحاولة.";
    var r = el("div", "qres");
    r.append(el("div", "qscore", fmt(score) + " / " + fmt(Q.length)), el("p", null, msg));
    var a = el("a", "btn gold", "اترك أثرًا"); a.href = "#pledge";
    var b = el("button", "btn out", "أعد الاختبار"); b.type = "button"; b.onclick = start;
    var row = el("div", "qrow"); row.append(a, b); r.append(row);
    box.append(r);
  }
  start();

  /* ===== اترك أثرًا ===== */
  var form = $("pform"), done = $("pdone"), last = null;

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var name = $("pName").value.trim();
    var text = $("pPledge").value.trim().replace(/^أتعهد\s+بأن\s*/, "");
    if (!text) return;
    last = { name: name, text: text };
    $("pdText").textContent = "أتعهد بأن " + text;
    $("pdName").textContent = name ? "— " + name : "";
    form.hidden = true; done.hidden = false;
    done.scrollIntoView({ behavior: "smooth", block: "center" });
  });
  $("pAgain").onclick = function () { form.reset(); done.hidden = true; form.hidden = false; $("pName").focus(); };

  function wrap(ctx, text, max) {
    var words = text.split(" "), lines = [], cur = "";
    words.forEach(function (w) {
      var t = cur ? cur + " " + w : w;
      if (ctx.measureText(t).width > max && cur) { lines.push(cur); cur = w; } else cur = t;
    });
    if (cur) lines.push(cur);
    return lines;
  }
  function draw(logo) {
    var c = document.createElement("canvas"); c.width = 1080; c.height = 1350;
    var x = c.getContext("2d");
    var g = x.createLinearGradient(0, 0, 0, 1350); g.addColorStop(0, "#103352"); g.addColorStop(1, "#0A2238");
    x.fillStyle = g; x.fillRect(0, 0, 1080, 1350);
    x.strokeStyle = "#CEA245"; x.lineWidth = 4; x.strokeRect(40, 40, 1000, 1270);
    if (logo) x.drawImage(logo, 440, 100, 200, Math.round(200 * logo.height / logo.width));
    x.direction = "rtl"; x.textAlign = "center";
    x.fillStyle = "#CEA245"; x.font = "800 58px Cairo, sans-serif"; x.fillText("أغلى من الذهب", 540, 500);
    x.fillStyle = "#8FB5CE"; x.font = "600 40px Cairo, sans-serif"; x.fillText("أتعهد بأن", 540, 640);
    x.fillStyle = "#FFFFFF"; x.font = "800 64px Cairo, sans-serif";
    var y = 740;
    wrap(x, last.text, 860).slice(0, 5).forEach(function (l) { x.fillText(l, 540, y); y += 100; });
    if (last.name) { x.fillStyle = "#CEA245"; x.font = "700 48px Cairo, sans-serif"; x.fillText("— " + last.name, 540, y + 50); }
    x.fillStyle = "#8FB5CE"; x.font = "600 36px Cairo, sans-serif"; x.fillText("مياهنا... لا تُقدَّر بثمن", 540, 1230);
    return c;
  }
  function out(c) {
    c.toBlob(function (b) {
      var u = URL.createObjectURL(b), a = document.createElement("a");
      a.href = u; a.download = "pledge.png"; document.body.append(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(u); }, 2000);
    }, "image/png");
  }
  $("pSave").onclick = function () {
    if (!last) return;
    var fonts = document.fonts && document.fonts.load ? Promise.all([document.fonts.load("800 58px Cairo", "أغلى"), document.fonts.load("600 40px Cairo", "أتعهد")]) : Promise.resolve();
    fonts.catch(function () {}).then(function () {
      var img = new Image();
      img.onload = function () { try { out(draw(img)); } catch (e) { out(draw(null)); } };
      img.onerror = function () { out(draw(null)); };
      img.src = "assets/logo.png";
    });
    /* ===== التنقّل بين الأقسام كصفحات داخل index.html ===== */
var views = document.querySelectorAll(".page-view");
var navBtns = document.querySelectorAll("[data-page-btn]");
var goLinks = document.querySelectorAll("[data-go-page]");

function openSection(name, pushHash) {
var allowed = Array.prototype.map.call(views, function (v) { return v.dataset.page; });
var target = allowed.indexOf(name) !== -1 ? name : "home";

Array.prototype.forEach.call(views, function (v) {
  v.hidden = v.dataset.page !== target;
});

Array.prototype.forEach.call(navBtns, function (btn) {
  var active = btn.dataset.pageBtn === target;
  btn.classList.toggle("active", active);
  btn.setAttribute("aria-selected", active ? "true" : "false");
});

if (pushHash && history.replaceState) {
  history.replaceState(null, "", target === "home" ? "#home" : "#" + target);
}

window.scrollTo({ top: 0, behavior: "smooth" });
}

Array.prototype.forEach.call(navBtns, function (btn) {
btn.addEventListener("click", function () {
openSection(btn.dataset.pageBtn, true);
});
});

Array.prototype.forEach.call(goLinks, function (link) {
link.addEventListener("click", function (ev) {
ev.preventDefault();
openSection(link.dataset.goPage, true);
});
});

// أي رابط داخل المحتوى يشير إلى #posts أو #quiz أو #pledge يفتح القسم مباشرة
document.addEventListener("click", function (ev) {
var anchor = ev.target.closest("a[href^='#']");
if (!anchor) return;
var hashName = anchor.getAttribute("href").slice(1);
var exists = Array.prototype.some.call(views, function (v) { return v.dataset.page === hashName; });
if (exists) {
ev.preventDefault();
openSection(hashName, true);
}
});

window.addEventListener("hashchange", function () {
openSection(location.hash.replace("#", ""), false);
});

openSection(location.hash.replace("#", "") || "home", false);
  };
})();
