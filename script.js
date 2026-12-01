// ============================================================
//  A LOVE ADVENTURE - script.js
//  Things you can change easily:
//    NAME           -> her name (shown in gallery compliments)
//    PIN / HINT     -> lock screen PIN and hint (near the bottom)
//    DEFAULT_TRACK  -> first music track (0 to 3)
//    MY_AUDIO       -> your own song as a data: URL
//    C1, Q, S arrays -> compliments, decoder words, story scenes
// ============================================================

const $ = (s) => document.querySelector(s),
  $$ = (s) => [...document.querySelectorAll(s)],
  rnd = (a) => [...a].sort(() => Math.random() - 0.5);
const done = [0, 0, 0, 0],
  got = [];
const init = {};
const NAME = ""; // add her name here, e.g. 'Aanya'
const bg = $("#bg");
for (let i = 0; i < 16; i++) {
  const e = document.createElement("i");
  e.textContent = ["💗", "💕", "🌸", "✨", "💖"][i % 5];
  e.style.cssText = `left:${Math.random() * 100}%;font-size:${14 + Math.random() * 22}px;animation-duration:${9 + Math.random() * 12}s;animation-delay:${-Math.random() * 20}s`;
  bg.append(e);
}

// ============================================================
// SOUND EFFECTS (Web Audio)
// ============================================================
let AC,
  mute = false;
const tone = (f, d = 0.18, t = "sine", v = 0.07, dl = 0) => {
  if (mute) return;
  try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)();
    if (AC.state == "suspended") AC.resume();
    const o = AC.createOscillator(),
      g = AC.createGain(),
      s = AC.currentTime + dl;
    o.type = t;
    o.frequency.value = f;
    g.gain.setValueAtTime(v, s);
    g.gain.exponentialRampToValueAtTime(0.001, s + d);
    o.connect(g).connect(AC.destination);
    o.start(s);
    o.stop(s + d);
  } catch (e) {}
};
const sfx = {
  pop: () => tone(700, 0.1),
  bad: () => tone(150, 0.22, "triangle", 0.1),
  ok: () => [523, 659, 784].forEach((f, i) => tone(f, 0.3, "sine", 0.07, i * 0.09)),
  win: () => [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, 0.45, "sine", 0.07, i * 0.11)),
  star: (i) => tone(400 + i * 55, 0.35),
};
$("#snd").onclick = (e) => {
  mute = !mute;
  e.target.textContent = mute ? "🔇" : "🔊";
  mvol();
};

// ============================================================
// EFFECTS: hearts burst, win popup, shake
// ============================================================
function burst() {
  for (let i = 0; i < 22; i++) {
    const s = document.createElement("span");
    s.className = "b";
    s.textContent = ["💖", "✨", "💗", "🌸"][i % 4];
    const a = Math.random() * 6.28,
      r = 120 + Math.random() * 220;
    s.style.cssText = `--dx:${Math.cos(a) * r}px;--dy:${Math.sin(a) * r}px;font-size:${18 + Math.random() * 16}px`;
    document.body.append(s);
    setTimeout(() => s.remove(), 1500);
  }
}
function win(t, txt, cb, btn = "Continue 💞") {
  sfx.win();
  burst();
  const m = $("#modal");
  m.innerHTML = `<div class="glass box"><div class="gift">💌</div><h3>${t}</h3><p>${txt}</p><button class="btn">${btn}</button></div>`;
  m.classList.add("on");
  m.querySelector("button").onclick = () => {
    m.classList.remove("on");
    sfx.pop();
    cb && cb();
  };
}
function shake(e) {
  e.classList.remove("shake");
  void e.offsetWidth;
  e.classList.add("shake");
  sfx.bad();
}

// ============================================================
// ROUTER: switches between pages using #hash
// ============================================================
const P = ["home", "game1", "game2", "game3", "game4", "unlock", "gallery"];
function route() {
  let h = location.hash.slice(1) || "home";
  if (!P.includes(h)) h = "home";
  if ((h == "unlock" || h == "gallery") && !done.every(Boolean)) h = "home";
  $$(".page").forEach((s) => s.classList.toggle("on", s.id == h));
  $$("#dots b").forEach((b, i) => b.classList.toggle("d", !!done[i]));
  scrollTo(0, 0);
  init[h] && init[h]();
}
addEventListener("hashchange", route);
const go = (n) => (location.hash = n);
let mst = 0;
const mgo = () => {
  if (mst) return;
  if (mu.aud && !mu.aud.paused) {
    mst = 1;
    return;
  }
  mst = 1;
  mplay();
};
addEventListener("pointerdown", mgo);
addEventListener("touchend", mgo);
addEventListener("click", mgo);
addEventListener("keydown", mgo);

// ============================================================
// HOME PAGE: game cards
// ============================================================
init.home = () => {
  const G = [
    ["🌸", "Chasing Your Smile", "Something sweet is hiding here 🍬"],
    ["🔐", "The Secret Message Decoder", "Only you can open this one 🗝️"],
    ["🌷", "Choose Our Adventure", "Trust your heart on this one 💭"],
    ["✨", "Written in the Stars", "The last piece is a little magic ✨"],
  ];
  $("#path").innerHTML = G.map(
    (g, i) =>
      `<div class="gc ${done[i] ? "ok" : ""}"><span>${g[0]}</span><b>${i + 1}. ${g[1]}</b><small>${done[i] ? "Completed 💖" : g[2]}</small></div>`,
  ).join("");
  $("#start").onclick = () => go("game" + (done.indexOf(0) + 1 || 1));
};

// ============================================================
// GAME 1: The Secret Behind Your Smile
// ============================================================
const C1 = [
  "Careful, your smile is dangerously good at making my day. 😊",
  "Talking to you is honestly one of the best parts of my day. 💬",
  "If cute were a person, I think she'd look a lot like you. 💗",
];
init.game1 = () => {
  let st = 0;
  const R = $("#g1");
  const pips = () =>
    ($("#p1").innerHTML = [0, 1, 2]
      .map((i) => `<b class="${i < st ? "d" : i == st ? "c" : ""}"></b>`)
      .join(""));
  const next = () => {
    got.push(C1[st]);
    win("Compliment unlocked ✨", C1[st], () => {
      st++;
      st < 3 ? stage() : ((done[0] = 1), go("game2"));
    });
  };
  const S = [
    () => {
      R.innerHTML = `<p class="hint center">Stage 1 · Five little hearts are hiding among the blossoms. Can you find them all?</p><div class="garden" id="gd"></div><p class="cnt">Hearts found: <span id="hc">0</span>/5</p>`;
      const gd = $("#gd");
      for (let i = 0; i < 28; i++) {
        const e = document.createElement("em");
        e.textContent = ["🌸", "🌷", "🍃", "🌺", "🦋"][i % 5];
        e.style.cssText = `left:${Math.random() * 92}%;top:${Math.random() * 88}%;animation-delay:${-Math.random() * 4}s`;
        gd.append(e);
      }
      let f = 0;
      [
        [12, 22],
        [80, 15],
        [46, 62],
        [86, 72],
        [22, 82],
      ].forEach((p) => {
        const b = document.createElement("button");
        b.className = "h";
        b.textContent = "💗";
        b.style.cssText = `left:${p[0]}%;top:${p[1]}%`;
        b.onclick = () => {
          b.classList.add("f");
          sfx.ok();
          $("#hc").textContent = ++f;
          if (f == 5) setTimeout(next, 700);
        };
        gd.append(b);
      });
    },
    () => {
      R.innerHTML = `<div class="chips"><em>🗝️ Clue 1: it lights up my darkest day</em></div><p class="hint center">Stage 2 · Match the romantic symbols. <b id="mv">Moves: 0</b></p><div class="mem" id="mem"></div>`;
      const sy = ["🌹", "🌙", "☕", "✨"],
        d = rnd([...sy, ...sy]);
      let a = null,
        lock = 0,
        mv = 0,
        m = 0;
      $("#mem").innerHTML = d
        .map(
          (s, i) =>
            `<button class="mc" data-i="${i}"><div><u>💗</u><span>${s}</span></div></button>`,
        )
        .join("");
      $$(".mc").forEach(
        (c) =>
          (c.onclick = () => {
            if (lock || c.classList.contains("up")) return;
            c.classList.add("up");
            sfx.pop();
            if (!a) {
              a = c;
              return;
            }
            mv++;
            $("#mv").textContent = "Moves: " + mv;
            const b = a;
            a = null;
            if (d[b.dataset.i] == d[c.dataset.i]) {
              b.classList.add("ok");
              c.classList.add("ok");
              sfx.ok();
              if (++m == 4) setTimeout(next, 800);
            } else {
              lock = 1;
              setTimeout(() => {
                b.classList.remove("up");
                c.classList.remove("up");
                lock = 0;
              }, 800);
            }
          }),
      );
    },
    () => {
      R.innerHTML = `<div class="chips"><em>🗝️ it lights up my darkest day</em><em>🗝️ it makes my heart skip</em></div><p class="hint center">Stage 3 · The secret clue. I appear when you’re happy, I light up a room without a single bulb. What am I?</p><div class="opts" id="op"></div>`;
      $("#op").innerHTML = ["The moon 🌙", "Her smile 😊", "A candle 🕯️", "Sunshine ☀️"]
        .map((o) => `<button class="opt">${o}</button>`)
        .join("");
      $$(".opt").forEach(
        (b) =>
          (b.onclick = () => (b.textContent.includes("smile") ? (sfx.ok(), next()) : shake(b))),
      );
    },
  ];
  const stage = () => {
    pips();
    S[st]();
  };
  stage();
};

// ============================================================
// GAME 2: The Secret Message Decoder
// ============================================================
init.game2 = () => {
  let r = 0;
  const R = $("#g2");
  const Q = [
    { w: "SMILE", h: "Scrambled letters: the thing you wear best 😊" },
    {
      w: "FRIEND",
      h: "Use the symbol key. This is what you are to me 🤝",
      k: { F: "☀️", R: "🌙", I: "⭐", E: "🌸", N: "💫", D: "🍀" },
    },
    { w: "SPECIAL", h: "Scrambled letters: what you are, in every way ✨" },
  ];
  const pips = () =>
    ($("#p2").innerHTML = [0, 1, 2]
      .map((i) => `<b class="${i < r ? "d" : i == r ? "c" : ""}"></b>`)
      .join(""));
  function round() {
    pips();
    const q = Q[r],
      w = q.w;
    let pos = 0;
    R.innerHTML = `<p class="hint">Round ${r + 1} · ${q.h}</p>${
      q.k
        ? `<div class="key">${Object.entries(q.k)
            .map(([l, s]) => `<em>${s} = ${l}</em>`)
            .join("")}</div>`
        : ""
    }<div class="slots">${[...w].map((l) => `<div class="sl"><small>${q.k ? q.k[l] : ""}</small><span></span></div>`).join("")}</div><div class="tiles">${rnd(
      w,
    )
      .map((l) => `<button class="tile">${l}</button>`)
      .join("")}</div>`;
    const sl = $$(".sl span");
    $$(".tile").forEach(
      (t) =>
        (t.onclick = () => {
          if (t.textContent == w[pos]) {
            sl[pos].textContent = w[pos];
            sl[pos].classList.add("f");
            t.classList.add("u");
            sfx.pop();
            pos++;
            if (pos == w.length) {
              sfx.ok();
              setTimeout(() => {
                r++;
                r < 3 ? round() : cine();
              }, 900);
            }
          } else shake(t);
        }),
    );
  }
  function cine() {
    const c = $("#cine"),
      h = $("#ct");
    c.classList.add("on");
    sfx.win();
    let n = 0;
    h.innerHTML = "";
    ["Decoded ✨", "You are a truly", "special friend,", "and I’m so glad we met."].forEach(
      (ln, i) => {
        const d = document.createElement("div");
        d.style.minHeight = "1.3em";
        [...ln].forEach((ch) => {
          const s = document.createElement("span");
          s.textContent = ch;
          s.style.animationDelay = n++ * 0.07 + i * 0.5 + "s";
          d.append(s);
        });
        h.append(d);
      },
    );
    setTimeout(burst, 4200);
    setTimeout(() => {
      burst();
      sfx.win();
    }, 6500);
    $("#cb").onclick = () => {
      c.classList.remove("on");
      got.push("You are the kind of friend people are lucky to have.");
      done[1] = 1;
      go("game3");
    };
  }
  round();
};

// ============================================================
// GAME 3: Choose Our Adventure
// ============================================================
init.game3 = () => {
  const S = [
    {
      n: "Evening Walk",
      i: "🌙",
      c: "s-moon",
      h: '<i class="a bob" style="top:10%;right:12%;font-size:3.4rem">🌙</i><i class="a bob" style="top:20%;left:10%">✨</i><i class="a bob" style="top:35%;left:50%">⭐</i><i class="a walk">🚶‍♂️💞🚶‍♀️</i>',
      t: "The moon lights our path and we talk about everything and nothing.",
      o: [
        ["Let’s walk a little longer", "Deal. Time flies when we talk. 🌙"],
        ["I’m getting cold", "Take my hoodie. Friends look out for each other. 🧥"],
      ],
    },
    {
      n: "Coffee Date",
      i: "☕",
      c: "s-coffee",
      h: '<i class="a steam" style="left:30%;top:30%">☁️</i><i class="a steam" style="left:62%;top:30%;animation-delay:1s">☁️</i><i class="a bob" style="left:26%;bottom:22%;font-size:4rem">☕</i><i class="a bob" style="left:60%;bottom:22%;font-size:4rem">☕</i><i class="a flick" style="left:46%;bottom:30%">💗</i>',
      t: "Two cups, one table, and a conversation that never runs out.",
      o: [
        ["I’ll have what you’re having", "Great taste! You’re officially my coffee buddy. ☕"],
        ["Stay a little longer?", "Sure! Good company beats any deadline. 😊"],
      ],
    },
    {
      n: "Long Drive",
      i: "🚗",
      c: "s-drive",
      h: '<i class="a bob" style="top:12%;left:12%">☁️</i><i class="a bob" style="top:18%;right:14%">🌤️</i><div class="a road"></div><i class="a bob" style="bottom:22%;left:40%;font-size:3.6rem">🚗</i><i class="a steam" style="bottom:40%;left:36%;font-size:1.5rem">💗</i>',
      t: "Windows down, our song on, and no destination in mind.",
      o: [
        ["Take the long way home", "Gladly. Any road is better with great company. 🚗"],
        ["Sing with me", "Off-key and proud. Best duet partner ever! 🎶"],
      ],
    },
    {
      n: "Sunset Chill",
      i: "🌅",
      c: "s-sunset",
      h: '<div class="a sun"></div><i class="a bob" style="bottom:10%;left:42%;font-size:3rem">🧑‍🤝‍🧑</i><i class="a flick" style="top:12%;left:14%">✨</i><i class="a flick" style="top:20%;right:16%">💗</i>',
      t: "The sky turns pink and gold, and everything feels peaceful.",
      o: [
        ["Make a wish", "I already have great friends, so I’m ahead of the game. 🌅"],
        ["Take a picture", "Best view, best company. Photo time! 📸"],
      ],
    },
    {
      n: "Surprise Dinner",
      i: "🕯️",
      c: "s-dinner",
      h: '<i class="a flick" style="left:30%;bottom:34%;font-size:3.6rem">🕯️</i><i class="a flick" style="left:60%;bottom:34%;font-size:3.6rem;animation-delay:.5s">🕯️</i><i class="a bob" style="left:46%;bottom:18%">🍷</i><i class="a bob" style="top:8%;left:10%">✨ ✨ ✨ ✨</i><i class="a steam" style="left:48%;bottom:50%">💗</i>',
      t: "Fairy lights, soft music, and a table set just to celebrate you.",
      o: [
        ["You planned all this?", "Every detail, just to see you smile. 🕯️"],
        ["Let’s toast", "To friendship and many more adventures! 🥂"],
      ],
    },
  ];
  const seen = new Set();
  $("#sv").innerHTML = "";
  $("#c3").textContent = "0/3";
  $("#fin3").disabled = true;
  $("#sc").innerHTML = S.map(
    (s, i) => `<button data-i="${i}"><span>${s.i}</span>${s.n}</button>`,
  ).join("");
  $$("#sc button").forEach(
    (b) =>
      (b.onclick = () => {
        const s = S[b.dataset.i];
        sfx.ok();
        b.classList.add("v");
        seen.add(b.dataset.i);
        $("#c3").textContent = Math.min(seen.size, 3) + "/3";
        $("#fin3").disabled = seen.size < 3;
        $("#sv").innerHTML =
          `<div class="scene ${s.c}">${s.h}</div><p class="center"><b>${s.t}</b></p><div class="opts">${s.o.map((o, j) => `<button class="opt" data-j="${j}">${o[0]}</button>`).join("")}</div><div id="rp"></div>`;
        $$("#sv .opt").forEach(
          (o) =>
            (o.onclick = () => {
              $("#rp").innerHTML = `<div class="reply">${s.o[o.dataset.j][1]}</div>`;
              sfx.win();
              burst();
            }),
        );
      }),
  );
  $("#fin3").onclick = () =>
    win("What a lovely adventure 🌷", "Every moment with you becomes a good memory.", () => {
      got.push("Every hangout with you turns into a favorite memory.");
      done[2] = 1;
      go("game4");
    });
};

// ============================================================
// GAME 4: The Heart Behind the Stars
// ============================================================
let raf;
init.game4 = () => {
  cancelAnimationFrame(raf);
  const cv = $("#cv"),
    x = cv.getContext("2d");
  let W, H;
  const msg = $("#smsg");
  msg.textContent = "";
  const fit = () => {
    const d = devicePixelRatio || 1,
      r = cv.getBoundingClientRect();
    W = r.width;
    H = r.height;
    cv.width = W * d;
    cv.height = H * d;
    x.setTransform(d, 0, 0, d, 0, 0);
  };
  fit();
  addEventListener("resize", fit);
  const st = [];
  for (let i = 0; i < 10; i++) {
    const t = Math.PI + (i * Math.PI * 2) / 10;
    st.push([
      0.5 + 16 * Math.pow(Math.sin(t), 3) * 0.0275,
      0.5 -
        (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t) + 2.5) *
          0.0255,
    ]);
  }
  const dec = Array.from({ length: 60 }, () => [Math.random(), Math.random(), Math.random() * 6]);
  let n = 0,
    ptr = null,
    fin = 0,
    t0 = 0;
  const pos = (i) => [st[i % 10][0] * W, st[i % 10][1] * H];
  function hit(e) {
    const r = cv.getBoundingClientRect();
    ptr = [e.clientX - r.left, e.clientY - r.top];
    if (fin) return;
    const [p, q] = pos(n);
    if (Math.hypot(ptr[0] - p, ptr[1] - q) < 30) {
      sfx.star(n);
      n++;
      if (n == 11) {
        fin = 1;
        sfx.win();
        burst();
        msg.innerHTML =
          "If friends were stars, you’d be the brightest one. ✨<br>Thank you for lighting up my world.";
        setTimeout(() => {
          got.push("You’re the kind of friend who makes everything brighter.");
          win(
            "You drew a heart in the sky ✨",
            "Even the stars agree: you’re one of a kind.",
            () => {
              done[3] = 1;
              go("unlock");
            },
          );
        }, 2600);
      } else if (n > 0 && n < 11) $("#h4").textContent = `Star ${n} of 10 connected…`;
    }
  }
  cv.onpointerdown = (e) => {
    cv.setPointerCapture(e.pointerId);
    hit(e);
  };
  cv.onpointermove = (e) => {
    if (e.buttons || e.pointerType == "touch") hit(e);
    else {
      const r = cv.getBoundingClientRect();
      ptr = [e.clientX - r.left, e.clientY - r.top];
    }
  };
  cv.onpointerup = () => (ptr = null);
  function loop(t) {
    if (!$("#game4").classList.contains("on")) return;
    const s = t / 1000;
    x.clearRect(0, 0, W, H);
    dec.forEach((d) => {
      x.globalAlpha = 0.3 + 0.7 * Math.abs(Math.sin(s + d[2]));
      x.fillStyle = "#fff";
      x.beginPath();
      x.arc(d[0] * W, d[1] * H, 1 + d[2] / 4, 0, 6.3);
      x.fill();
    });
    x.globalAlpha = 1;
    if (fin) {
      x.beginPath();
      st.forEach((p, i) => (i ? x.lineTo(p[0] * W, p[1] * H) : x.moveTo(p[0] * W, p[1] * H)));
      x.closePath();
      x.fillStyle = "rgba(255,120,180,.35)";
      x.shadowColor = "#ff7fb0";
      x.shadowBlur = 40;
      x.fill();
      x.shadowBlur = 0;
    }
    x.strokeStyle = "#ffc2e0";
    x.lineWidth = 3;
    x.shadowColor = "#ff9ec5";
    x.shadowBlur = 12;
    x.beginPath();
    for (let i = 0; i <= Math.min(n, 10); i++) {
      const [p, q] = pos(i);
      i ? x.lineTo(p, q) : x.moveTo(p, q);
    }
    x.stroke();
    if (ptr && n > 0 && !fin) {
      const [p, q] = pos(n - 1);
      x.globalAlpha = 0.5;
      x.beginPath();
      x.moveTo(p, q);
      x.lineTo(ptr[0], ptr[1]);
      x.stroke();
      x.globalAlpha = 1;
    }
    x.shadowBlur = 0;
    st.forEach((p, i) => {
      const X = p[0] * W,
        Y = p[1] * H,
        on = i < n || (n == 10 && i == 0 && 0),
        nx = i == n % 10 && n < 11,
        r = 11 + (nx ? 4 * Math.sin(s * 5) : 0);
      x.fillStyle = i < n ? "#fff6c4" : "#ffe2f2";
      x.shadowColor = nx ? "#fff" : "#ff9ec5";
      x.shadowBlur = nx ? 30 : 16;
      x.beginPath();
      x.arc(X, Y, r, 0, 6.3);
      x.fill();
      x.shadowBlur = 0;
      x.fillStyle = "#5a2a6a";
      x.font = "700 12px Quicksand,sans-serif";
      x.textAlign = "center";
      x.textBaseline = "middle";
      x.fillText(i + 1, X, Y + 1);
    });
    raf = requestAnimationFrame(loop);
  }
  raf = requestAnimationFrame(loop);
  $("#h4").textContent =
    "Connect the glowing stars in order, 1 to 10, then back to 1. Tap or drag.";
};

// ============================================================
// UNLOCK MESSAGE + COMPLIMENT GALLERY
// ============================================================
init.unlock = () => {
  const el = $("#ut");
  el.textContent = "";
  const tx = "You just unlocked something I’ve been waiting to tell you...";
  let i = 0;
  sfx.win();
  burst();
  const iv = setInterval(() => {
    el.textContent = tx.slice(0, ++i);
    if (i % 4 == 0) tone(900, 0.05, "sine", 0.03);
    if (i >= tx.length) {
      clearInterval(iv);
      setTimeout(() => go("gallery"), 2800);
    }
  }, 65);
};
let gIv;
init.gallery = () => {
  clearInterval(gIv);
  const E = [
    ["01 — Your smile", "Your smile is my favourite place to get lost.", "cp1"],
    ["02 — Your eyes", "Even the stars look a little less magical when compared to your eyes.", "cp2"],
    ["03 — Your cuteness", "Being this adorable should honestly be illegal. 🥹", "cp3"],
    ["04 — Your presence", "You don’t have to do anything special; just being you is enough.", "cp4"],
    ["05 — A little confession", "I don’t know if you see what I see, but I hope one day you see yourself through my eyes.", "cp5"],
  ];
  const st = $("#gal"),
    fin = $("#fin");
  let i = 0;
  fin.hidden = true;
  const show = () => {
    const [tag, tx, sym] = E[i],
      last = i == E.length - 1;
    st.innerHTML = `<div class="glass sc1"><svg viewBox="0 0 400 240"><use href="#${sym}"/></svg><div class="sb1"><small>${tag}</small><p class="tw" aria-label="${tx}"></p><div class="sp">${E.map((_, k) => `<b class="${k <= i ? "d" : ""}"></b>`).join("")}</div><button class="btn nx" hidden>${last ? "One last thing 💌" : "Next surprise 💗"}</button></div></div>`;
    const p = $(".tw"),
      nx = $(".nx"),
      card = $(".sc1");
    let n = 0;
    const end = () => {
      clearInterval(gIv);
      p.textContent = tx;
      p.classList.add("fd");
      nx.hidden = false;
      nx.scrollIntoView({ behavior: "smooth", block: "nearest" });
    };
    nx.onclick = () => {
      sfx.pop();
      if (last) {
        card.querySelector(".sb1").removeChild(nx);
        fin.hidden = false;
        sfx.win();
        burst();
        fin.scrollIntoView({ behavior: "smooth", block: "center" });
      } else {
        i++;
        show();
      }
    };
    card.onclick = (e) => e.target != nx && n < tx.length && ((n = tx.length), end());
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return end();
    p.classList.add("typing");
    gIv = setInterval(() => {
      p.textContent = tx.slice(0, ++n);
      if (n % 3 == 0) tone(900, 0.04, "sine", 0.025);
      if (n >= tx.length) end();
    }, 42);
    sfx.ok();
  };
  show();
};
route();
/* ===== MUSIC =====
   DEFAULT_TRACK: 0 Dreamy Pad, 1 Music Box, 2 Starlight, 3 Soft Morning.
   MY_AUDIO: paste a data: URL of your own song to add a 'My Song' track. */
const DEFAULT_TRACK = 0,
  MY_AUDIO = "song.mp3";
const TRACKS = [
  
];
if (MY_AUDIO) TRACKS.push({ n: "💝 My Song", src: MY_AUDIO });
const mu = { on: true, i: DEFAULT_TRACK, vol: 0.5, beat: 0, next: 0, tm: 0, mg: null, aud: null };
function mvol() {
  const q = mute || !mu.on;
  if (mu.mg) mu.mg.gain.value = q ? 0 : mu.vol * 0.5;
  if (mu.aud) mu.aud.volume = q ? 0 : mu.vol;
}
function mctx() {
  try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)();
    if (AC.state == "suspended") AC.resume();
    if (!mu.mg) {
      mu.mg = AC.createGain();
      const lp = AC.createBiquadFilter(),
        d = AC.createDelay(1),
        fb = AC.createGain();
      lp.type = "lowpass";
      lp.frequency.value = 1800;
      d.delayTime.value = 0.42;
      fb.gain.value = 0.35;
      mu.mg.connect(lp);
      lp.connect(AC.destination);
      lp.connect(d);
      d.connect(fb);
      fb.connect(d);
      d.connect(AC.destination);
    }
    mvol();
    return 1;
  } catch (e) {
    return 0;
  }
}
function nt(m, t, dur, v, w, a) {
  const o = AC.createOscillator(),
    g = AC.createGain();
  o.type = w;
  o.frequency.value = 440 * Math.pow(2, (m - 69) / 12);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(v, t + a);
  g.gain.exponentialRampToValueAtTime(0.0005, t + dur);
  o.connect(g).connect(mu.mg);
  o.start(t);
  o.stop(t + dur + 0.05);
}
function sched() {
  const T = TRACKS[mu.i],
    sb = 60 / T.bpm;
  while (mu.next < AC.currentTime + 0.5) {
    const b = mu.beat,
      c = T.ch[Math.floor(b / 4) % 4];
    if (b % 4 == 0) c.forEach((m) => nt(m - 12, mu.next, sb * 4, 0.05, "sine", 1.2));
    if (T.a) nt(c[b % 4] + 12, mu.next, sb * 1.8, 0.06, T.w, 0.01);
    else if (b % 2 == 0) nt(c[(b >> 1) % 4] + 12, mu.next, sb * 3, 0.04, "sine", 0.5);
    mu.next += sb;
    mu.beat++;
  }
}
function mstop() {
  clearInterval(mu.tm);
  if (mu.aud) {
    mu.aud.pause();
    mu.aud = null;
  }
}
function mplay() {
  if (!mu.on) return;
  mstop();
  const T = TRACKS[mu.i];
  if (T.src) {
    mu.aud = new Audio(T.src);
    mu.aud.loop = true;
    mvol();
    mu.aud
      .play()
      .then(() => (mst = 1))
      .catch(() => (mst = 0)); // blocked by browser -> wait for first tap
  } else if (mctx()) {
    mu.next = AC.currentTime + 0.1;
    mu.beat = 0;
    mu.tm = setInterval(sched, 150);
  }
}
function mrender() {
  $("#mp").innerHTML =
    `<b>Soft music 🎵</b>${TRACKS.map((t, i) => `<button class="t ${i == mu.i ? "on" : ""}" data-i="${i}">${t.n}</button>`).join("")}<label>Volume<input type="range" min="0" max="1" step=".05" value="${mu.vol}"></label><button class="t" id="mo">${mu.on ? "⏸ Pause music" : "▶ Play music"}</button>`;
  $$("#mp .t[data-i]").forEach(
    (b) =>
      (b.onclick = () => {
        mu.i = +b.dataset.i;
        mu.on = true;
        mplay();
        mrender();
      }),
  );
  $("#mp input").oninput = (e) => {
    mu.vol = +e.target.value;
    mvol();
  };
  $("#mo").onclick = () => {
    mu.on = !mu.on;
    mu.on ? mplay() : mstop();
    mrender();
  };
}
// Autoplay when the site opens. Browsers may block sound until the first tap/click,
// in which case the listeners above start the song on the very first interaction.
mplay();
$("#mb").onclick = () => {
  mrender();
  $("#mp").classList.toggle("on");
};
const PIN = "0109",
  HINT = "";
(function () {
  const L = $("#lock");
  $("#hn").textContent = HINT;
  let v = "";
  const tick = () => {
    const d = new Date();
    $("#lt").textContent = d.toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });
    $("#ld").textContent = d.toLocaleDateString([], {
      weekday: "long",
      month: "long",
      day: "numeric",
    });
  };
  tick();
  setInterval(tick, 20000);
  $("#kp").innerHTML = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "", "0", "⌫"]
    .map((k) => (k ? `<button ${k == "⌫" ? 'class="z"' : ""}>${k}</button>` : "<span></span>"))
    .join("");
  const dots = () => $$("#pd b").forEach((b, i) => b.classList.toggle("f", i < v.length));
  $$("#kp button").forEach(
    (b) =>
      (b.onclick = () => {
        const k = b.textContent;
        tone(500 + Math.random() * 80, 0.06, "sine", 0.05);
        if (k == "⌫") v = v.slice(0, -1);
        else if (v.length < 4) v += k;
        dots();
        if (v.length == 4) {
          if (v == PIN) {
            sfx.win();
            burst();
            L.classList.add("up");
            setTimeout(() => {
              L.style.display = "none";
              location.hash = "home";
              route();
            }, 900);
          } else {
            shake($("#pd"));
            v = "";
            setTimeout(dots, 350);
          }
        }
      }),
  );
})();