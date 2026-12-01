{
  const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (s, r = document) => r.querySelector(s),
    $$ = (s, r = document) => [...r.querySelectorAll(s)];

  /* top bar + progress */
  const top = $("#topbar"),
    prog = $("#prog");
  const onScroll = () => {
    const y = scrollY,
      h = document.documentElement.scrollHeight - innerHeight;
    top.classList.toggle("solid", y > 30);
    prog.style.setProperty("--p", h > 0 ? (y / h).toFixed(4) : 0);
  };
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* counters */
  const count = (el) => {
    const to = +el.dataset.to;
    if (RM) {
      el.textContent = to;
      return;
    }
    const t0 = performance.now(),
      dur = 1400;
    const step = (t) => {
      const k = Math.min(1, (t - t0) / dur),
        e = 1 - (1 - k) ** 3;
      el.textContent = Math.round(to * e);
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  /* reveal */
  const revealIO = new IntersectionObserver(
    (es) =>
      es.forEach((e) => {
        if (!e.isIntersecting) return;
        e.target.classList.add("in");
        revealIO.unobserve(e.target);
        $$(".cnt", e.target).forEach(count);
      }),
    { threshold: 0.18, rootMargin: "0px 0px -6% 0px" },
  );
  $$(".rv, .path").forEach((el) => revealIO.observe(el));

  /* hero parallax */
  const stage = $("#hstage");
  if (stage && !RM && matchMedia("(pointer:fine)").matches) {
    const parts = [
      [".hphone .phone", 14],
      [".hbox", 34],
      [".coin", 46],
      [".toast", 26],
    ];
    $(".hero").addEventListener("pointermove", (ev) => {
      const r = stage.getBoundingClientRect(),
        x = (ev.clientX - r.left - r.width / 2) / r.width,
        y = (ev.clientY - r.top - r.height / 2) / r.height;
      parts.forEach(([s, d]) =>
        $$(s, stage).forEach((el) => (el.style.translate = `${(-x * d).toFixed(1)}px ${(-y * d).toFixed(1)}px`)),
      );
    });
  }

  /* magnetic primary buttons */
  if (!RM && matchMedia("(pointer:fine)").matches)
    $$(".mag").forEach((b) => {
      b.addEventListener("pointermove", (e) => {
        const r = b.getBoundingClientRect();
        b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.15}px,${(e.clientY - r.top - r.height / 2) * 0.25}px)`;
      });
      b.addEventListener("pointerleave", () => (b.style.transform = ""));
    });

  /* story: sticky phone follows the step in view */
  const layers = $$(".p-story .layer"),
    rail = $$(".rail li"),
    steps = $$(".sstep");
  const setStory = (k) => {
    layers.forEach((l) => l.classList.toggle("on", l.dataset.k === k));
    rail.forEach((l) => l.classList.toggle("on", l.dataset.k === k));
    steps.forEach((s) => s.classList.toggle("on", s.dataset.k === k));
  };
  const storyIO = new IntersectionObserver(
    (es) =>
      es.forEach((e) => {
        if (e.isIntersecting) setStory(e.target.dataset.k);
      }),
    { rootMargin: "-45% 0px -45% 0px" },
  );
  steps.forEach((s) => storyIO.observe(s));
  rail.forEach((l) =>
    l.addEventListener("click", () =>
      $(`.sstep[data-k="${l.dataset.k}"]`).scrollIntoView({ behavior: RM ? "auto" : "smooth", block: "center" }),
    ),
  );
  if (steps[0]) steps[0].classList.add("on");

  /* currency */
  const RATE = { syp: 1, try: 134.5 / 50.5, usd: 134.5 };
  const fmt = (v, c) =>
    c === "syp"
      ? `${Math.round(v)} ل.س`
      : c === "try"
        ? `${(v / RATE.try).toFixed(2)} ل.ت`
        : `USD ${(v / RATE.usd).toFixed(2)}`;
  let cur = "syp";
  const list = $("#ckList"),
    tot = $("#ckTot");
  const rows = list ? $$(".ckr", list) : [];
  const render = () => {
    let sum = 0;
    rows.forEach((r) => {
      const p = $(".ckp", r),
        v = +p.dataset.syp;
      p.textContent = fmt(v, cur);
      if (!r.classList.contains("hid")) sum += v;
    });
    if (tot) {
      tot.textContent = fmt(sum, cur);
      tot.classList.add("flash");
      setTimeout(() => tot.classList.remove("flash"), 400);
    }
    $$("#ckSeg .cks").forEach((s) => s.classList.toggle("on", s.dataset.c === cur));
    $$(".cb").forEach((b) => {
      b.classList.toggle("on", b.dataset.c === cur);
      b.setAttribute("aria-pressed", b.dataset.c === cur);
    });
  };
  $$(".cb").forEach((b) =>
    b.addEventListener("click", () => {
      cur = b.dataset.c;
      render();
    }),
  );
  render();

  /* scan demo loop */
  const sst = $("#sstage"),
    boxes = sst ? $$(".sboxes .mbox", sst) : [],
    beep = $("#beep"),
    fly = $("#fly");
  let idx = 0,
    timer = null,
    running = false;
  const names = rows.map((r) => $(".ckn", r).textContent);
  const reset = () => {
    rows.forEach((r) => r.classList.add("hid"));
    idx = 0;
    showBox(0);
    render();
  };
  const showBox = (i) =>
    boxes.forEach((b, j) => {
      b.classList.remove("out");
      b.classList.toggle("on", j === i);
    });
  const tick = () => {
    if (idx >= rows.length) {
      timer = setTimeout(() => {
        reset();
        timer = setTimeout(tick, 1200);
      }, 2600);
      return;
    }
    const box = boxes[idx % boxes.length],
      row = rows[idx];
    beep.classList.remove("go");
    void beep.offsetWidth;
    beep.classList.add("go");
    const sr = sst.getBoundingClientRect(),
      br = box.getBoundingClientRect();
    row.classList.remove("hid");
    const rr = row.getBoundingClientRect();
    row.classList.add("hid");
    fly.textContent = names[idx];
    fly.style.display = "block";
    const x0 = br.left - sr.left + br.width * 0.2,
      y0 = br.top - sr.top + br.height * 0.3,
      x1 = rr.left - sr.left + 10,
      y1 = rr.top - sr.top - 30;
    const a = fly.animate(
      [
        { transform: `translate(${x0}px,${y0}px) scale(.8)`, opacity: 0 },
        { transform: `translate(${x0}px,${y0 - 40}px) scale(1)`, opacity: 1, offset: 0.25 },
        { transform: `translate(${x1}px,${y1}px) scale(.85)`, opacity: 1, offset: 0.85 },
        { transform: `translate(${x1}px,${y1 + 24}px) scale(.6)`, opacity: 0 },
      ],
      { duration: 1100, easing: "cubic-bezier(.4,0,.2,1)" },
    );
    fly.style.left = "0";
    fly.style.top = "0";
    a.onfinish = () => {
      fly.style.display = "none";
      row.classList.remove("hid");
      render();
      box.classList.add("out");
      idx++;
      setTimeout(() => {
        if (idx < rows.length) showBox(idx % boxes.length);
      }, 250);
      timer = setTimeout(tick, 1500);
    };
  };
  if (sst && rows.length && !RM) {
    const scanIO = new IntersectionObserver(
      (es) =>
        es.forEach((e) => {
          if (e.isIntersecting && !running) {
            running = true;
            reset();
            timer = setTimeout(tick, 900);
          } else if (!e.isIntersecting && running) {
            running = false;
            clearTimeout(timer);
            rows.forEach((r) => r.classList.remove("hid"));
            render();
          }
        }),
      { threshold: 0.35 },
    );
    scanIO.observe(sst);
  }
}
