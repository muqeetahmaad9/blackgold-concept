(() => {
  "use strict";
  gsap.registerPlugin(ScrollTrigger);

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  for (const d of MENU) d.note = d.note.replace(/Rs /g, "Rs "); // keep "Rs" and the number on one line
  const rs = (n) => "Rs " + n.toLocaleString("en-US");
  const byId = Object.fromEntries(MENU.map((d) => [d.id, d]));
  const src = (d) => `img/${d.img}.webp`;
  const pos = (d) => (d.pos ? ` style="object-position:${d.pos}"` : "");

  const store = {
    get() { try { return JSON.parse(localStorage.getItem("blackgold")) || {}; } catch { return {}; } },
    set(v) { try { localStorage.setItem("blackgold", JSON.stringify(v)); } catch { /* private window */ } },
  };
  const whatsapp = (text) =>
    window.open(`https://wa.me/${RESTAURANT.live ? RESTAURANT.whatsapp : ""}?text=${encodeURIComponent(text.replace(/ /g, " "))}`, "_blank", "noopener");

  /* Gold star lattice and veins on the black marble */
  function engraving() {
    const star = (cx, cy, R, r, n = 8) => "M" + Array.from({ length: n * 2 }, (_, i) => {
      const a = (i * Math.PI) / n, q = i % 2 ? r : R;
      return (cx + q * Math.sin(a)).toFixed(1) + " " + (cy - q * Math.cos(a)).toFixed(1);
    }).join("L") + "Z";
    const ring = (n, f) => Array.from({ length: n }, (_, i) => `<g transform="rotate(${(i * 360) / n} 500 500)">${f}</g>`).join("");
    return `<svg viewBox="0 0 1000 1000" fill="none" stroke="#d9a441" stroke-width="2.6" stroke-linejoin="round">
      <g stroke="#e9c06a" stroke-opacity=".5"><path d="M-10 320C120 350 150 250 270 290S420 180 520 215S700 90 780 110S900 40 1010 60"/>
      <path stroke-width="1.4" d="M270 290C300 380 250 440 300 520S250 690 330 760S300 900 380 1010M520 215C560 300 640 300 680 380S820 420 850 520S930 560 1010 640"/>
      <path stroke-width="4" stroke-opacity=".3" d="M60 880C190 800 260 860 400 780S600 830 690 730S860 760 1010 690"/></g>
      <circle cx="500" cy="500" r="486"/><circle cx="500" cy="500" r="462"/>
      ${ring(60, `<path stroke-width="1.8" d="M500 16L509 26L500 36L491 26Z"/>`)}
      <circle cx="500" cy="500" r="196" fill="#070503"/><circle cx="500" cy="500" r="186"/>
      <path d="${star(500, 500, 186, 128)}"/><path d="${star(500, 500, 128, 96)}"/><path d="${star(500, 500, 96, 52)}"/>
      ${ring(8, `<path d="M500 314V372M500 404V448"/><path d="M549 382L571 328"/>`)}
      <circle cx="500" cy="500" r="30"/></svg>`;
  }

  /* ---------------- 1. Turning table ---------------- */
  const stage = $("#stage"), tray = $("#tray"), lid = $("#lid"), intro = $("#intro"), spot = $("#spot");
  const spiceBox = $("#spices"), steps = $("#steps");
  const heroDishes = HERO.map((id) => byId[id]);
  const STEP = 360 / heroDishes.length, RING = 0.345;
  const stacked = matchMedia("(max-width: 480px), (max-width: 1100px) and (max-aspect-ratio: 4/5)"); // same rule as in style.css
  const state = { p: 0, spin: 0 };
  let geo, active = -1, heroST = null, opening = null, flight = null, held = false;

  tray.innerHTML = engraving() + heroDishes.map((d, i) => {
    const a = (i * STEP * Math.PI) / 180;
    return `<div class="bowl" data-i="${i + 1}" style="left:${50 + RING * 100 * Math.cos(a)}%;top:${50 + RING * 100 * Math.sin(a)}%"><img src="${src(d)}" alt=""></div>`;
  }).join("");

  steps.innerHTML = ["All dishes", ...heroDishes.map((d) => d.name)]
    .map((n, i) => `<button type="button" data-i="${i}" aria-label="${n}" title="${n}"></button>`).join("");

  function measure() {
    const W = stage.clientWidth, H = stage.clientHeight, phone = stacked.matches;
    const dish = phone ? Math.min(W * 0.56, H * 0.27) : Math.min(H * 0.5, W * (W < 900 ? 0.25 : 0.29));
    const Z = dish / 0.21;
    const focus = phone ? { x: W * 0.5, y: H * 0.6 } : { x: W * (W < 900 ? 0.58 : 0.61), y: H * 0.54 };
    // On short phones the table shrinks so it stays clear of the buttons
    const room = H - (intro.offsetTop + intro.offsetHeight) - 88;
    const small = phone ? Math.min(W * 0.9, H * 0.5, Math.max(room, 190)) : Math.min(H * 0.8, W * 0.5);
    geo = {
      W, H, phone, Z, focus, r: dish / 2, small,
      turn: phone ? -90 : 180,
      far: phone ? { x: W * 0.5, y: H - small * 0.5 - 70 } : { x: W * 0.95 - small * 0.5 - 10, y: H * 0.53 },
      near: phone ? { x: focus.x, y: focus.y + RING * Z } : { x: focus.x + RING * Z, y: focus.y },
    };
    gsap.set([tray, lid], { width: Z, height: Z });
    tray.style.fontSize = Z / 60 + "px";
    lid.style.setProperty("--s", Z + "px");
    layoutSpices();
    render();
  }

  const ease = (t) => t * t * (3 - 2 * t);
  const mix = (a, b, t) => a + (b - a) * t;

  function pose(p) {
    const g = geo;
    const z = ease(Math.min(p, 1));
    const seg = Math.max(p - 1, 0), k = Math.floor(seg);
    const turns = k + ease(seg - k);
    const cx = mix(g.far.x, g.near.x, z), cy = mix(g.far.y, g.near.y, z);
    // One dish before the first close-up, so the tray turns as it comes in
    const rotation = g.turn + (STEP * 2 + state.spin) * (1 - z) - turns * STEP;
    return { x: cx - g.Z / 2, y: cy - g.Z / 2, scale: mix(g.small / g.Z, 1, z), rotation };
  }

  function render() {
    if (flight) return;
    gsap.set(tray, pose(state.p));
    const i = Math.round(state.p);
    if (i !== active) showStep(i);
  }

  // Go straight from the dish on screen to dish i, without passing the ones in between
  function goTo(i) {
    if (i === active && !flight) return;
    if (opening) { opening.progress(1); opening = null; }
    if (flight) { flight.kill(); flight = null; }
    gsap.killTweensOf(state);
    if (calm) { state.p = i; render(); return; }
    const to = pose(i), now = gsap.getProperty(tray, "rotation");
    to.rotation = now + gsap.utils.wrap(-180, 180, to.rotation - now);
    state.p = i;
    flight = gsap.to(tray, { ...to, duration: 0.95, ease: "power3.inOut", onComplete: () => { flight = null; render(); } });
    showStep(i);
    scrollTo({ top: heroST.start + ((heroST.end - heroST.start) * i) / SPOTLIGHT, behavior: "instant" });
  }

  function showStep(i) {
    const back = i < active;
    active = i;
    $("#nav").classList.toggle("close-up", i > 0);
    $$("button", steps).forEach((b, n) => b.setAttribute("aria-current", n === i));
    gsap.to(intro, { autoAlpha: i ? 0 : 1, y: 0, duration: calm ? 0 : 0.3, overwrite: true });
    $$("a", intro).forEach((a) => (a.tabIndex = i ? -1 : 0));
    gsap.killTweensOf(spiceBox.children);
    spiceBox.innerHTML = "";
    if (!i) { spot.innerHTML = ""; return; }

    const d = heroDishes[i - 1];
    spot.innerHTML = `<h2>${d.short || d.name}</h2><span class="kind">${d.kind}</span>
      <h3>Ingredients</h3><p>${d.made}</p><p class="note">${d.note}</p>
      <div class="row"><button class="btn" type="button" data-add="${d.id}">Add to order, ${rs(d.price)}</button><button class="btn ghost" type="button" data-back>All dishes</button></div>`;
    spiceBox.innerHTML = d.spices.map((s) =>
      `<div class="spice"><img src="img/spice/${s}.webp" alt=""><span>${SPICES[s]}</span></div>`).join("");
    layoutSpices();
    if (calm) return;
    gsap.from(spot.children, { y: back ? -34 : 34, autoAlpha: 0, duration: 0.45, stagger: 0.05, ease: "power3.out" });
    $$(".spice", spiceBox).forEach((el, n) => {
      gsap.from(el, { x: geo.focus.x - geo.r * 0.28, y: geo.focus.y - geo.r * 0.28, scale: 0.4, rotation: -140,
        duration: 0.75, delay: 0.12 + n * 0.06, ease: "back.out(1.5)" });
      gsap.from(el.lastElementChild, { autoAlpha: 0, duration: 0.25, delay: 0.65 + n * 0.06 });
    });
  }

  function layoutSpices() {
    const g = geo, size = g.r * 0.56, dist = g.r * 1.72;
    const all = $$(".spice", spiceBox);
    all.forEach((el, n) => {
      const a = ((g.phone ? 90 : 0) + (g.phone ? -1 : 1) * (n - (all.length - 1) / 2) * 24) * (Math.PI / 180);
      gsap.set(el, { width: size, height: size, x: g.focus.x + Math.cos(a) * dist - size / 2, y: g.focus.y + Math.sin(a) * dist - size / 2 });
    });
  }

  measure();

  $("#rays").innerHTML = Array.from({ length: 90 }, (_, i) => `<path transform="rotate(${i * 4} 300 300)" d="M300 ${i % 2 ? 190 : 170}V112"/>`).join("");

  if (calm) {
    lid.remove();
  } else {
    heroST = ScrollTrigger.create({
      trigger: stage, pin: true, start: "top top", end: () => "+=" + innerHeight * 0.55 * SPOTLIGHT,
      invalidateOnRefresh: true,
      snap: { snapTo: 1 / SPOTLIGHT, duration: { min: 0.2, max: 0.55 }, delay: 0.06, ease: "power2.inOut" },
      onUpdate: (s) => {
        // Scrolling during the opening skips the rest of it
        if (opening && s.progress > 0.01) { opening.progress(1); opening = null; }
        if (flight) {
          if (Math.abs(s.progress * SPOTLIGHT - state.p) < 0.05) return;
          flight.kill(); flight = null; // scrolling takes over from a click
        }
        gsap.to(state, { p: s.progress * SPOTLIGHT, duration: 0.45, ease: "power2.out", overwrite: true, onUpdate: render });
      },
    });
    // Opening: the gold seal lifts off the table
    if (scrollY < 40) {
      const g = geo, s = (g.small / g.Z) * 0.99;
      gsap.set(lid, { x: g.far.x - g.Z / 2, y: g.far.y - g.Z / 2, scale: s });
      opening = gsap.timeline({ delay: 0.55, onComplete: () => { lid.remove(); opening = null; measure(); } });
      opening
        .to(lid, { scale: s * 1.12, duration: 0.45, ease: "power2.out" })
        .to(lid, { y: -g.Z, x: "+=" + g.W * 0.12, rotation: 24, duration: 0.85, ease: "power3.in" })
        .from($$(".bowl", tray), { scale: 0.72, duration: 0.6, stagger: 0.04, ease: "back.out(2.2)" }, "-=0.5")
        .from(intro.children, { y: 40, autoAlpha: 0, duration: 0.6, stagger: 0.08, ease: "power3.out" }, 0.15);
    } else lid.remove();
  }

  // Text height can change once the fonts arrive
  document.fonts.ready.then(() => { if (!opening) measure(); });

  steps.addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    goTo(+b.dataset.i);
  });
  tray.addEventListener("click", (e) => { const b = e.target.closest(".bowl"); if (b) goTo(+b.dataset.i); });
  spot.addEventListener("click", (e) => {
    if (!e.target.closest("[data-back]")) return;
    goTo(0);
    $("button", steps).focus({ preventScroll: true });
  });

  // The table keeps turning until a dish is opened. It waits while the mouse is on a dish, so it is easy to click.
  tray.addEventListener("pointerover", (e) => (held = e.pointerType === "mouse" && !!e.target.closest(".bowl")));
  tray.addEventListener("pointerleave", () => (held = false));
  if (!calm) gsap.ticker.add((t, ms) => {
    if (held || flight || state.p > 0.001 || scrollY > innerHeight) return;
    state.spin = gsap.utils.wrap(-180, 180, state.spin + (Math.min(ms, 60) / 1000) * (360 / SECONDS_PER_TURN));
    render();
  });

  addEventListener("resize", () => {
    // Phones also fire this when the address bar hides, so ignore changes that do not affect the stage
    if (stage.clientWidth === geo.W && stage.clientHeight === geo.H) return;
    if (opening) { opening.progress(1); opening = null; }
    if (flight) { flight.kill(); flight = null; }
    measure();
  });

  /* ---------------- nav ---------------- */
  const nav = $("#nav"), burger = $("#burger");
  const solid = () => nav.classList.toggle("solid", scrollY > innerHeight * (heroST ? 0.35 : 0.9));
  addEventListener("scroll", solid, { passive: true });
  solid();
  const closeNav = () => { nav.classList.remove("open"); burger.setAttribute("aria-expanded", "false"); };
  burger.addEventListener("click", () => burger.setAttribute("aria-expanded", nav.classList.toggle("open")));
  addEventListener("keydown", (e) => e.key === "Escape" && closeNav());
  document.addEventListener("click", (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const t = $(a.getAttribute("href"));
    if (!t) return;
    e.preventDefault();
    closeNav();
    const top = t.id === "top" ? 0 : t.getBoundingClientRect().top + scrollY;
    // Long jumps over the pinned table would play every dish, so go straight there
    const jump = calm || (heroST && scrollY < heroST.end && top > heroST.end) || (t.id === "top");
    scrollTo({ top, behavior: jump ? "instant" : "smooth" });
    history.replaceState(null, "", a.getAttribute("href"));
    if (a.classList.contains("skip")) { t.tabIndex = -1; t.focus({ preventScroll: true }); }
  });

  /* ---------------- 2. Order ---------------- */
  let cart = Object.fromEntries(Object.entries(store.get()).filter(([id, n]) => byId[id] && Number.isInteger(n) && n > 0 && n < 100));
  let group = GROUPS[0][0];
  const plate = $("#plate"), billlist = $("#billlist"), tabs = $("#tabs"), dishes = $("#dishes");

  tabs.innerHTML = GROUPS.map(([id, n]) => `<button type="button" role="tab" aria-controls="dishes" data-g="${id}">${n}</button>`).join("");
  function drawTab() {
    $$("button", tabs).forEach((b) => {
      const on = b.dataset.g === group;
      b.setAttribute("aria-selected", on);
      b.tabIndex = on ? 0 : -1;
      if (on) dishes.setAttribute("aria-label", b.textContent);
    });
    dishes.innerHTML = MENU.filter((d) => d.group === group).map((d) => `<li class="dish">
      <img src="${src(d)}" alt="" loading="lazy"${pos(d)}>
      <div><h3>${d.name}</h3><p>${d.note}</p></div>
      <div class="buy"><span>${rs(d.price)}</span><button class="add" type="button" data-add="${d.id}" aria-label="Add ${d.name}">Add</button></div></li>`).join("");
  }
  tabs.addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (b) { group = b.dataset.g; drawTab(); ScrollTrigger.refresh(); }
  });
  tabs.addEventListener("keydown", (e) => {
    const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!d) return;
    const i = (GROUPS.findIndex(([g]) => g === group) + d + GROUPS.length) % GROUPS.length;
    group = GROUPS[i][0]; drawTab(); tabs.children[i].focus();
  });

  const total = () => Object.entries(cart).reduce((s, [id, n]) => s + byId[id].price * n, 0);
  const SLOTS = 8;
  function drawCart(landed) {
    store.set(cart);
    const ids = Object.keys(cart), count = Object.values(cart).reduce((a, b) => a + b, 0);
    $("#navcount").textContent = count;
    $("#mycart").setAttribute("aria-label", `My order, ${count} item${count === 1 ? "" : "s"}`);
    $("#total").textContent = rs(total());
    $("#send").disabled = !count;
    plate.innerHTML = engraving() + ids.slice(0, SLOTS).map((id, i) => {
      const d = byId[id], a = ((i - 1) * 360 / (SLOTS - 1) - 90) * Math.PI / 180, R = i ? 34.5 : 0;
      return `<div class="bowl" data-id="${id}" style="left:${50 + R * Math.cos(a)}%;top:${50 + R * Math.sin(a)}%"><img src="${src(d)}" alt="${d.name}"${pos(d)}>${cart[id] > 1 ? `<i>${cart[id]}</i>` : ""}</div>`;
    }).join("");
    $("#platenote").textContent = !count ? "Your table is empty. Add a dish to start."
      : ids.length > SLOTS ? `The table is full, so ${ids.length - SLOTS} more will come on the side.` : "";
    billlist.innerHTML = ids.length ? ids.map((id) => `<li><span>${byId[id].name}</span>
      <div class="qty"><button type="button" data-q="-1" data-id="${id}" aria-label="One ${byId[id].name} fewer">−</button><b>${cart[id]}</b><button type="button" data-q="1" data-id="${id}" aria-label="One more ${byId[id].name}">+</button></div>
      <small>${rs(byId[id].price * cart[id])}</small></li>`).join("") : `<li class="empty">Nothing here yet. A half karahi and two garlic naan is a good start.</li>`;
    // A dish that is still flying stays hidden on the tray until it lands
    if (landed) return $(`.bowl[data-id="${landed}"]`, plate);
  }

  function add(id, from) {
    cart[id] = Math.min((cart[id] || 0) + 1, 99);
    $("#ordermsg").textContent = "";
    const isNew = cart[id] === 1;
    const bowl = drawCart(id);
    if (calm || !from) return;
    if (bowl && isNew) bowl.style.visibility = "hidden";
    // Fly to the tray when it is on screen, otherwise to the counter in the nav
    const holder = from.closest(".dish, .drink");
    const a = holder ? $("img", holder).getBoundingClientRect()
      : { left: geo.focus.x - geo.r, top: geo.focus.y - geo.r, width: geo.r * 2 };
    const pr = plate.getBoundingClientRect();
    const seen = pr.top > -pr.height * 0.4 && pr.top < innerHeight * 0.7;
    const ids = Object.keys(cart), i = ids.indexOf(id);
    let b;
    if (seen && i < SLOTS) {
      const t = ((i - 1) * 360 / (SLOTS - 1) - 90) * Math.PI / 180, R = i ? 0.345 : 0, w = pr.width * 0.25;
      b = { left: pr.left + pr.width * (0.5 + R * Math.cos(t)) - w / 2, top: pr.top + pr.height * (0.5 + R * Math.sin(t)) - w / 2, width: w };
    } else {
      const n = $("#navcount").getBoundingClientRect();
      b = { left: n.left, top: n.top, width: n.width };
    }
    const d = byId[id], im = new Image();
    im.src = src(d); im.alt = ""; im.className = "flyer";
    if (d.pos) im.style.objectPosition = d.pos;
    document.body.append(im);
    gsap.set(im, { x: a.left, y: a.top, width: a.width, height: a.width });
    gsap.timeline({ onComplete: () => {
      im.remove();
      const now = $(`.bowl[data-id="${id}"]`, plate);
      if (!now) return;
      now.style.visibility = "";
      gsap.fromTo(now, { scale: 1.3 }, { scale: 1, duration: 0.5, ease: "bounce.out" });
    } })
      .to(im, { x: b.left, width: b.width, height: b.width, rotation: 200, duration: 0.6, ease: "power1.inOut" }, 0)
      .to(im, { y: b.top, duration: 0.6, ease: "back.in(1.2)" }, 0);
  }
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-add]");
    if (b) add(b.dataset.add, b);
  });
  billlist.addEventListener("click", (e) => {
    const b = e.target.closest("[data-q]");
    if (!b) return;
    const { id, q } = b.dataset;
    cart[id] = Math.min(cart[id] + +q, 99);
    if (cart[id] < 1) delete cart[id];
    drawCart();
    ($(`[data-id="${id}"][data-q="${q}"]`, billlist) || $("button", billlist) || $("button", tabs)).focus({ preventScroll: true });
  });
  $("#send").addEventListener("click", () => {
    const lines = Object.entries(cart).map(([id, n]) => `${n} x ${byId[id].name}: ${rs(byId[id].price * n)}`);
    whatsapp(`Hello ${RESTAURANT.name}, I would like to order:\n\n${lines.join("\n")}\n\nTotal: ${rs(total())}`);
    $("#ordermsg").textContent = RESTAURANT.live ? "WhatsApp has opened with your order. Press send there to finish." : "Concept version: WhatsApp has opened with the order, but it is not addressed to the restaurant.";
  });
  drawTab();
  drawCart();

  /* ---------------- 3. Kitchen ---------------- */
  const strips = $("#strips");
  strips.innerHTML = KITCHEN.map(([img, t, p], i) => `<button class="strip" type="button" aria-expanded="${!i}" aria-label="${t}. ${p}">
    <img src="img/photo/${img}.webp" alt="" loading="lazy"><div><strong>${t}</strong>${p}</div></button>`).join("");
  const open = (s) => s && $$(".strip", strips).forEach((x) => x.setAttribute("aria-expanded", x === s));
  strips.addEventListener("click", (e) => open(e.target.closest(".strip")));
  strips.addEventListener("pointerover", (e) => e.pointerType === "mouse" && open(e.target.closest(".strip")));

  /* ---------------- 4. Menu book ---------------- */
  const book = $("#bookel");
  const num = (n) => n.toLocaleString("en-US");
  const list = ([, , parts]) => `<div class="list">${parts.map(([title, rows, cols]) => `<h3>${title}</h3><ul${cols ? ' class="two"' : ""}>${
    cols ? `<li class="cols"><span></span><span>${cols[0]}</span><span>${cols[1]}</span></li>` : ""}${
    rows.map(([n, a, b]) => `<li><span>${n}</span><b>${num(a)}</b>${b ? `<b>${num(b)}</b>` : ""}</li>`).join("")}</ul>`).join("")}</div>`;
  const pic = (n) => `<img src="img/photo/${n}.webp" alt="" loading="lazy">`;
  // Each leaf: menu page on the front, the picture that faces the next page on the back
  const leaves = [
    [`<i>BG</i><b>Black Gold</b><span>Hotel, restaurant and café</span>`, pic(BOOK[0][1]), "cover"],
    ...BOOK.slice(0, -1).map((p, i) => [list(p), pic(BOOK[i + 1][1])]),
  ];
  book.innerHTML = `<div class="base"><div class="face">${list(BOOK[BOOK.length - 1])}</div></div>` +
    leaves.map(([f, b, c]) => `<div class="leaf"><div class="face ${c || ""}">${f}</div><div class="face back">${b}</div></div>`).join("");
  const chapters = $("#chapters");
  chapters.innerHTML = BOOK.map(([n], i) => `<button type="button" data-p="${i + 1}">${n}</button>`).join("");
  let page = 0;
  const leafEls = $$(".leaf", book), N = leaves.length;
  function turn(to) {
    const was = page;
    page = Math.max(0, Math.min(N, to));
    book.classList.toggle("closed", page === 0);
    leafEls.forEach((l, i) => {
      const moving = i >= Math.min(was, page) && i < Math.max(was, page);
      const wait = moving && !calm ? (page > was ? i - was : was - 1 - i) * 55 : 0;
      const rest = () => (l.style.zIndex = i < page ? i + 1 : N - i);
      clearTimeout(l.half); clearTimeout(l.done);
      l.style.transitionDelay = wait + "ms";
      l.classList.toggle("turned", i < page);
      if (!moving || calm) return rest();
      // Turning leaves stay above the rest, and swap order as they pass the spine
      l.style.zIndex = 50 + (page > was ? N - i : i);
      l.half = setTimeout(() => (l.style.zIndex = 50 + (page > was ? i : N - i)), wait + 320);
      l.done = setTimeout(rest, wait + 950);
    });
    $(".base", book).inert = page !== N;
    leafEls.forEach((l, i) => (l.firstElementChild.inert = i !== page));
    $$("button", chapters).forEach((b) => b.setAttribute("aria-current", +b.dataset.p === page));
    $("#prev").disabled = page === 0;
    $("#next").disabled = page === N;
    $("#pageno").textContent = page ? `${page} of ${N}` : "Cover";
  }
  chapters.addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) turn(+b.dataset.p); });
  $("#prev").addEventListener("click", () => turn(page - 1));
  $("#next").addEventListener("click", () => turn(page + 1));
  book.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") turn(page + 1);
    if (e.key === "ArrowLeft") turn(page - 1);
  });
  book.addEventListener("click", (e) => {
    const r = book.getBoundingClientRect();
    turn(page + (e.clientX > r.left + r.width / 2 || page === 0 ? 1 : -1));
  });
  turn(0);

  /* ---------------- 5. Booking: take the lift, pick a table ---------------- */
  const form = $("#bookform"), days = $("#days"), times = $("#times"), plan = $("#planart"), info = $("#planinfo");
  const clock = (t) => { const [h, m] = t.split(":").map(Number); return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${h < 12 ? "am" : "pm"}`; };
  const isPast = (day, t) => { const [h, m] = t.split(":").map(Number), x = new Date(day); x.setHours(h, m, 0, 0); return x < Date.now() + 30 * 60e3; };
  const closed = (day, t) => isPast(day, t) || (day.getDay() === 5 && t < RESTAURANT.fridayFrom);
  const dayList = Array.from({ length: 14 }, (_, i) => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + i); return d; })
    .filter((d) => RESTAURANT.slots.some((t) => !closed(d, t)));
  const midnight = new Date().setHours(0, 0, 0, 0);
  const longDay = (d) => d.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" });
  days.innerHTML = dayList.map((d, i) => `<label class="chip"><input type="radio" name="day" value="${i}"${i ? "" : " checked"}>
    <span><small>${+d === midnight ? "Today" : d.toLocaleDateString("en-GB", { weekday: "short" })}</small><b>${d.getDate()}</b><small>${d.toLocaleDateString("en-GB", { month: "short" })}</small></span></label>`).join("");
  function drawTimes() {
    const keep = form.elements.time && form.elements.time.value;
    const d = dayList[+form.elements.day.value];
    times.innerHTML = RESTAURANT.slots.map((t) => `<label class="chip"><input type="radio" name="time" value="${t}"${closed(d, t) ? " disabled" : t === keep ? " checked" : ""}><span>${clock(t)}</span></label>`).join("");
  }
  drawTimes();

  // The rooms are drawings in gold line. Tables come from AREAS in data.js.
  const arch = (x, y, w, h) => `M${x} ${y + h}V${y + h * 0.45}Q${x} ${y + h * 0.12} ${x + w / 2} ${y}Q${x + w} ${y + h * 0.12} ${x + w} ${y + h * 0.45}V${y + h}`;
  const starPath = (cx, cy, R, r) => "M" + Array.from({ length: 16 }, (_, i) => {
    const a = (i * Math.PI) / 8, q = i % 2 ? r : R;
    return (cx + q * Math.sin(a)).toFixed(1) + " " + (cy - q * Math.cos(a)).toFixed(1);
  }).join("L") + "Z";
  const DEFS = `<defs>
    <radialGradient id="lampG"><stop offset="0" stop-color="#ffcf6b" stop-opacity=".36"/><stop offset="1" stop-color="#ffcf6b" stop-opacity="0"/></radialGradient>
    <linearGradient id="sunG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff2c4" stop-opacity=".2"/><stop offset="1" stop-color="#fff2c4" stop-opacity="0"/></linearGradient>
    <linearGradient id="skyG" x1="0" y1="0" x2="0" y2="1"><stop class="s1" offset="0"/><stop class="s2" offset="1"/></linearGradient>
    <linearGradient id="tFoil" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f7d65f"/><stop offset=".5" stop-color="#d9962f"/><stop offset="1" stop-color="#fbe287"/></linearGradient>
    <pattern id="jaliP" width="16" height="16" patternUnits="userSpaceOnUse"><path d="M8 0L16 8L8 16L0 8ZM8 4L12 8L8 12L4 8Z" fill="none" stroke="#d9a441" stroke-width="1.2"/></pattern></defs>`;
  const door = `<path class="wall" d="M360 480H20V20H780V480H440"/><text class="lbl" x="400" y="496">Lift and entrance</text>`;
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const city = (() => {
    let x = 0, out = "";
    while (x < 800) {
      const w = 30 + rnd() * 44, h = 22 + rnd() * 56, top = 92 - h;
      out += `<rect class="bld" x="${x.toFixed(1)}" y="${top.toFixed(1)}" width="${(w - 3).toFixed(1)}" height="${h.toFixed(1)}"/>`;
      for (let yy = top + 6; yy < 86; yy += 10) for (let xx = x + 5; xx < x + w - 9; xx += 9)
        if (rnd() > 0.55) out += `<rect class="lit" x="${xx.toFixed(1)}" y="${yy.toFixed(1)}" width="4" height="5"/>`;
      x += w;
    }
    return out;
  })();
  const ROOM = {
    hall: `${[95, 270, 420, 600, 720].map((x) => `<path class="day" fill="url(#sunG)" d="M${x - 32} 22H${x + 32}L${x + 70} 230H${x - 70}Z"/><path class="win" d="M${x - 30} 20H${x + 30}"/>`).join("")}
      <rect class="screen" x="160" y="58" width="14" height="384" fill="url(#jaliP)"/>${door}`,
    dk: `<path class="faint" d="${starPath(400, 270, 210, 120)}"/>
      ${[200, 400, 600].map((x) => `<path class="archline" d="${arch(x - 48, 34, 96, 92)}"/>`).join("")}
      ${[90, 300, 500, 710].map((x) => `<rect class="screen" x="${x - 26}" y="36" width="52" height="88" fill="url(#jaliP)"/>`).join("")}${door}`,
    roof: `<rect x="0" y="0" width="800" height="94" fill="url(#skyG)"/>${city}
      <path class="rail" d="M20 96H780"/>${Array.from({ length: 20 }, (_, i) => `<path class="rail thin" d="M${40 + i * 38} 96V106"/>`).join("")}
      <path class="wall" d="M20 96V480H360M440 480H780V96"/><text class="lbl" x="400" y="496">Lift and entrance</text>
      <path class="string" d="M20 118Q210 162 400 118Q590 162 780 118"/>
      ${[0, 380].flatMap((dx) => Array.from({ length: 9 }, (_, k) => { const t = k / 8; return `<circle class="bulb" cx="${(20 + dx + 380 * t).toFixed(1)}" cy="${(118 + 88 * t * (1 - t)).toFixed(1)}" r="4"/>`; })).join("")}
      ${[[44, 140], [756, 140], [44, 450], [756, 450]].map(([x, y]) => `<circle class="plant" cx="${x}" cy="${y}" r="16"/>`).join("")}`,
  };

  function table(t, i) {
    const seats = t.seats, x = t.x, y = t.y;
    const shape = t.shape || (seats <= 2 || seats === 8 ? "round" : seats === 4 ? "square" : "rect");
    const chairs = [];
    let body, size;
    if (shape === "round") {
      const R = 16 + seats * 3.2;
      body = `<circle class="top" cx="${x}" cy="${y}" r="${R}"/>`;
      size = R;
      for (let k = 0; k < seats; k++) {
        const a = (seats === 2 ? 0 : -Math.PI / 2) + (k * 2 * Math.PI) / seats; // tables for two: a chair each side
        chairs.push([x + Math.cos(a) * (R + 14), y + Math.sin(a) * (R + 14)]);
      }
    } else {
      const ends = shape === "rect" ? 0 : 1, side = seats - 2 * ends, top = Math.ceil(side / 2), bot = side - top;
      const gap = shape === "long" ? 46 : 40, w = shape === "square" ? 64 : top * gap + 20, h = shape === "long" ? 80 : shape === "square" ? 64 : 56;
      body = `<rect class="top" x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" rx="6"/>`;
      size = Math.max(w, h) / 2;
      // Chairs go round the table in order, so guests fill it like people sitting down
      const row = (n, yy, back) => {
        const xs = Array.from({ length: n }, (_, k) => x - ((n - 1) * gap) / 2 + k * gap);
        (back ? xs.reverse() : xs).forEach((xx) => chairs.push([xx, yy]));
      };
      row(top, y - h / 2 - 14);
      if (ends) chairs.push([x + w / 2 + 14, y]);
      row(bot, y + h / 2 + 14, true);
      if (ends) chairs.push([x - w / 2 - 14, y]);
    }
    const name = typeof t.n === "number" ? `Table ${t.n}` : t.n;
    return {
      lamp: `<circle class="lamp" cx="${x}" cy="${y}" r="${size + 70}" fill="url(#lampG)"/>`,
      g: `<g class="tb" data-t="${i}" role="button" tabindex="0" aria-pressed="false" aria-label="${name}, ${seats} seats${t.note ? ", " + t.note : ""}">
        <circle class="hit" cx="${x}" cy="${y}" r="${(size + 24).toFixed(1)}"/>${chairs.map(([cx, cy]) => `<circle class="ch" cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="9.5"/>`).join("")}${body}
        <text x="${x}" y="${y + 6}">${t.n}</text></g>`,
    };
  }

  const lift = $("#lift"), guests = $("#guests");
  let area = Math.max(0, AREAS.findIndex((a) => a.id === "hall")), pickedTable = null, liftRide = null;
  lift.innerHTML = AREAS.map((a, i) => `<label class="liftbtn"><input type="radio" name="area" value="${i}"${i === area ? " checked" : ""}>
    <span><b>${a.floor}</b><small>${a.name}</small></span></label>`).join("");
  const tableName = (t) => (typeof t.n === "number" ? `Table ${t.n}` : t.n);

  function drawPlan() {
    const a = AREAS[area], parts = a.tables.map(table);
    plan.innerHTML = `<svg viewBox="0 0 800 500" role="group" aria-label="${a.name} floor plan. Each table is a button.">${DEFS}${ROOM[a.id] || door}
      ${parts.map((p) => p.lamp).join("")}${parts.map((p) => p.g).join("")}</svg>`;
    $("#liftno").textContent = a.floor;
    update();
  }

  function update() {
    const a = AREAS[area], n = +guests.textContent, time = form.elements.time.value;
    $$(".tb", plan).forEach((g) => {
      const i = +g.dataset.t, small = a.tables[i].seats < n;
      g.classList.toggle("small", small);
      g.setAttribute("aria-disabled", small);
      g.setAttribute("aria-pressed", i === pickedTable);
      $$(".ch", g).forEach((c, k) => c.classList.toggle("sit", i === pickedTable && k < n));
    });
    // Evening tables get the lamps and the city lights
    $("#plan").classList.toggle("night", time ? time >= "18:00" : new Date().getHours() >= 18);
    $("#anytable").hidden = pickedTable === null;
    const t = pickedTable === null ? null : a.tables[pickedTable];
    $("#ticket").innerHTML = [
      ["Day", longDay(dayList[+form.elements.day.value])], ["Time", time ? clock(time) : "Choose a time"],
      ["Floor", a.where], ["Table", t ? tableName(t) : "Any table"], ["Guests", n],
    ].map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join("");
  }

  const say = (s) => (info.textContent = s);
  const hint = "Tap a table to choose it, or leave it to the restaurant.";
  function pick(g) {
    const i = +g.dataset.t, t = AREAS[area].tables[i], n = +guests.textContent;
    if (t.seats < n) return say(`${tableName(t)} seats ${t.seats}. Choose a bigger table, or fewer guests.`);
    pickedTable = pickedTable === i ? null : i;
    say(pickedTable === null ? hint : `${tableName(t)}: ${t.seats} seats${t.note ? ", " + t.note : ""}.`);
    update();
    if (pickedTable !== null && !calm) gsap.from($$(".ch.sit", g), { scale: 0, transformOrigin: "50% 50%", duration: 0.35, stagger: 0.04, ease: "back.out(3)" });
  }
  plan.addEventListener("click", (e) => { const g = e.target.closest(".tb"); if (g) pick(g); });
  plan.addEventListener("keydown", (e) => {
    const g = e.target.closest(".tb");
    if (g && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); pick(g); }
  });
  $("#anytable").addEventListener("click", () => { pickedTable = null; say(hint); update(); $("#planart .tb").focus(); });

  // Changing floor: the lift doors close, the floor changes, the doors open
  lift.addEventListener("change", () => {
    const to = +form.elements.area.value, up = AREAS[to].floor > AREAS[area].floor;
    const go = () => {
      area = to;
      const a = AREAS[area];
      pickedTable = a.whole && a.tables[0].seats >= +guests.textContent ? 0 : null;
      drawPlan();
      say(pickedTable === null ? hint : `${a.name}: ${a.tables[0].note || "the whole room"}.`);
    };
    if (liftRide) liftRide.progress(1);
    $("#liftarrow").textContent = AREAS[to].floor === AREAS[area].floor ? "" : up ? "▲" : "▼";
    if (calm) return go();
    const doors = $$(".door"), num = $(".doors b");
    num.textContent = AREAS[to].floor;
    liftRide = gsap.timeline({ onComplete: () => { liftRide = null; $("#liftarrow").textContent = ""; } })
      .to(doors, { scaleX: 1, duration: 0.38, ease: "power2.in" })
      .to(num, { autoAlpha: 1, duration: 0.15 }, "-=0.1")
      .call(go)
      .to(num, { autoAlpha: 0, duration: 0.15 }, "+=0.35")
      .to(doors, { scaleX: 0, duration: 0.5, ease: "power2.out" });
  });

  days.addEventListener("change", () => { drawTimes(); update(); });
  times.addEventListener("change", update);
  $(".stepper").addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    const n = Math.max(1, Math.min(30, +guests.textContent + +b.dataset.g));
    guests.textContent = n;
    const t = pickedTable === null ? null : AREAS[area].tables[pickedTable];
    if (t && t.seats < n) { pickedTable = null; say(`${tableName(t)} seats only ${t.seats}, so it is back to any table.`); }
    update();
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const msg = $("#bookmsg"), nm = $("#bname"), ph = $("#bphone"), time = form.elements.time.value;
    const digits = ph.value.replace(/\D/g, "");
    nm.setAttribute("aria-invalid", !nm.value.trim());
    ph.setAttribute("aria-invalid", digits.length < 10);
    if (!time) { msg.textContent = "Choose a time for your table."; $("input:not(:disabled)", times).focus(); return; }
    if (!nm.value.trim()) { msg.textContent = "Add your name so we know who the table is for."; nm.focus(); return; }
    if (digits.length < 10) { msg.textContent = "Enter a full phone number, for example 0300 1234567."; ph.focus(); return; }
    const a = AREAS[area], t = pickedTable === null ? null : a.tables[pickedTable], day = longDay(dayList[+form.elements.day.value]);
    whatsapp(`Hello ${RESTAURANT.name}, I would like to book a table.\n\nDay: ${day}\nTime: ${clock(time)}\nWhere: ${a.where}\nTable: ${t ? tableName(t) : "Any table"}\nGuests: ${guests.textContent}\nName: ${nm.value.trim()}\nPhone: ${ph.value.trim()}`);
    msg.textContent = RESTAURANT.live ? `WhatsApp has opened with your request for ${day} at ${clock(time)}. Press send there, and the table is yours once we reply.`
      : `Concept version: WhatsApp has opened with a request for ${day} at ${clock(time)}, but it is not addressed to the restaurant.`;
    const seal = $("#seal");
    seal.hidden = false;
    if (!calm) gsap.fromTo(seal, { scale: 2.4, rotation: -40, autoAlpha: 0 }, { scale: 1, rotation: -12, autoAlpha: 1, duration: 0.55, ease: "back.out(2)" });
  });
  say(hint);
  drawPlan();

  /* ---------------- 6. Drinks ---------------- */
  const rail = $("#rail"), swap = $("#swap"), drinks = MENU.filter((d) => d.group === "drink");
  rail.innerHTML = drinks.map((d) => `<article class="drink"><img src="${src(d)}" alt="${d.name}" loading="lazy" draggable="false"${pos(d)}>
    <h3>${d.name}</h3><p>${d.line}</p><button class="btn" type="button" data-add="${d.id}">Add to order, ${rs(d.price)}</button></article>`).join("");
  let word = 0;
  function railMove() {
    const max = rail.scrollWidth - rail.clientWidth;
    const i = max > 0 ? Math.round((rail.scrollLeft / max) * (drinks.length - 1)) : 0;
    if (i === word) return;
    word = i;
    gsap.killTweensOf(swap);
    if (calm) { swap.textContent = drinks[i].word; return; }
    gsap.timeline().to(swap, { yPercent: -40, autoAlpha: 0, duration: 0.14, onComplete: () => (swap.textContent = drinks[word].word) })
      .fromTo(swap, { yPercent: 40 }, { yPercent: 0, autoAlpha: 1, duration: 0.3, ease: "back.out(2)" });
  }
  rail.addEventListener("scroll", railMove, { passive: true });
  let drag = null;
  rail.addEventListener("pointerdown", (e) => {
    if (e.pointerType === "mouse" && !e.target.closest("button")) drag = { x: e.clientX, s: rail.scrollLeft };
  });
  addEventListener("pointermove", (e) => {
    if (!drag) return;
    rail.classList.add("drag");
    rail.scrollLeft = drag.s - (e.clientX - drag.x);
  });
  addEventListener("pointerup", () => { drag = null; rail.classList.remove("drag"); });

  /* ---------------- 7. Floors ---------------- */
  const floorimg = $("#floorimg"), floorlist = $("#floorlist");
  floorlist.innerHTML = FLOORS.map(([n, t, p], i) => `<li><button type="button" data-n="${i}"><i>${n}</i><span><b>${t}</b>${p}</span></button></li>`).join("");
  const showFloor = (i) => {
    floorimg.src = `img/photo/${FLOORS[i][3]}.webp`;
    $$("button", floorlist).forEach((b, n) => b.setAttribute("aria-pressed", n === i));
  };
  const pickFloor = (e) => { const b = e.target.closest("button"); if (b) showFloor(+b.dataset.n); };
  floorlist.addEventListener("click", pickFloor);
  floorlist.addEventListener("pointerover", (e) => e.pointerType === "mouse" && pickFloor(e));
  showFloor(0);

  /* ---------------- 8. Slider and footer ---------------- */
  const cmp = $("#cmp");
  cmp.addEventListener("input", () => $("#compare").style.setProperty("--x", cmp.value + "%"));
  $("#faddr").textContent = RESTAURANT.address;
  $("#fhours").textContent = RESTAURANT.hours;
  $("#fphones").innerHTML = RESTAURANT.phones.map((p) => `<a href="tel:${p.replace(/\s/g, "")}">${p}</a>`).join("<br>");
  $("#concept").hidden = RESTAURANT.live;
  $("#ctag").hidden = RESTAURANT.live;

  addEventListener("load", () => ScrollTrigger.refresh());
})();
