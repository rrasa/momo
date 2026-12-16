import "@fontsource-variable/nunito";
import "./style.css";
import {
  createIcons,
  House,
  ListChecks,
  ChartNoAxesColumn,
  Volume2,
  VolumeX,
  Settings,
  Star,
  Paintbrush,
  Fish,
  Volleyball,
  HandHeart,
  Sprout,
  RotateCcw,
  Plus,
  ArrowUpRight,
  X,
  Play,
  Pause,
  Check,
  Ellipsis,
} from "lucide";
import { room } from "./room";
const $ = (s) => document.querySelector(s);
const icons = () =>
  createIcons({
    icons: {
      House,
      ListChecks,
      ChartNoAxesColumn,
      Volume2,
      VolumeX,
      Settings,
      Star,
      Paintbrush,
      Fish,
      Volleyball,
      HandHeart,
      Sprout,
      RotateCcw,
      Plus,
      ArrowUpRight,
      X,
      Play,
      Pause,
      Check,
      Ellipsis,
    },
  });
const icon = (s) => ' <i data-lucide="' + s + '"></i> ';
const key = "momo.v1";
let data = {
  xp: 0,
  theme: 0,
  sound: true,
  focus: 25,
  rest: 5,
  goal: 4,
  mode: "focus",
  end: 0,
  left: 1500000,
  tasks: ["Minum air putih", "Baca buku 10 menit", "Peregangan ringan"].map(
    (name, id) => ({ name, id }),
  ),
  log: {},
};
try {
  Object.assign(data, JSON.parse(localStorage.getItem(key)));
} catch {}
let scene, toastId, bubbleId, audio;
const dateKey = (d) =>
  [d.getFullYear(), d.getMonth() + 1, d.getDate()].join("-");
let day = dateKey(new Date());
function log(d = day) {
  return (data.log[d] ??= { sessions: 0, min: 0, done: [], gifts: [] });
}
function toast(msg) {
  clearTimeout(toastId);
  $("#alert").textContent = msg;
  toastId = setTimeout(() => ($("#alert").textContent = ""), 3000);
}
function save() {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch {
    toast("Penyimpanan browser tidak tersedia.");
  }
}
function bubble(msg, keep = false) {
  clearTimeout(bubbleId);
  $("#bubble").textContent = msg;
  if (!keep) bubbleId = setTimeout(() => ($("#bubble").textContent = ""), 2350);
}
function sound(freq = 560) {
  if (!data.sound || !window.AudioContext) return;
  audio ??= new AudioContext();
  if (audio.state === "suspended") audio.resume();
  const o = audio.createOscillator(),
    g = audio.createGain();
  o.connect(g);
  g.connect(audio.destination);
  o.frequency.value = freq;
  o.frequency.exponentialRampToValueAtTime(
    freq * 1.36,
    audio.currentTime + 0.15,
  );
  g.gain.value = 0.045;
  g.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + 0.32);
  o.start();
  o.stop(audio.currentTime + 0.33);
}
function level() {
  $("#lvl").textContent = "Level " + (Math.floor(data.xp / 100) + 1);
  $(".track div").style.width = (data.xp % 100) + "%";
  $("#xp").textContent = (data.xp % 100) + " / 100 XP";
}
function reward(n) {
  const before = Math.floor(data.xp / 100);
  data.xp = Math.max(0, data.xp + n);
  level();
  if (before < Math.floor(data.xp / 100)) toast("Momo naik level!");
  save();
}
function act(id) {
  if (id === "sleep") return bubble("Zzz…", true);
  if (id === "awake") return bubble("");
  scene?.act(id);
  let bonus = !log().gifts.includes(id);
  if (bonus) {
    log().gifts.push(id);
    reward(5);
  }
  bubble(
    { food: "Nyam, makasih!", pet: "Purrr…", play: "Tangkap bolanya!" }[id] +
      (bonus ? "  +5 XP" : ""),
  );
  sound(id === "pet" ? 340 : id === "food" ? 470 : 650);
}
for (let id of ["food", "play", "pet"]) $("#" + id).onclick = () => act(id);
try {
  scene = room($("canvas"), act);
  scene.theme(data.theme);
} catch (e) {
  console.error(e);
  $("canvas").style.background = "url(/cat.svg) center / 45% no-repeat";
  toast("WebGL tidak tersedia. Momo tampil dalam 2D.");
}
for (const e of ["pointermove", "keydown", "pointerdown", "scroll"])
  window.addEventListener(e, () => scene?.wake(), { passive: true });
function soundUI() {
  $("#sound").innerHTML = icon(data.sound ? "volume-2" : "volume-x");
  $("#sound").setAttribute("aria-pressed", data.sound);
  icons();
}
$("#sound").onclick = () => {
  data.sound = !data.sound;
  save();
  soundUI();
  sound();
};
function renderTasks() {
  const host = $("#tasks");
  host.replaceChildren();
  data.tasks.forEach((task) => {
    const row = document.createElement("div");
    row.className = "task";
    const btn = document.createElement("button"),
      edit = document.createElement("button");
    let done = log().done.includes(task.id);
    btn.innerHTML =
      '<span class="check">' + (done ? icon("check") : "") + "</span>";
    btn.append(task.name);
    btn.setAttribute("aria-pressed", done);
    btn.onclick = () => {
      if (done) log().done = log().done.filter((i) => i !== task.id);
      else log().done.push(task.id);
      reward(done ? -10 : 10);
      renderTasks();
      stats();
      if (!done) {
        sound();
        toast("Kebiasaan selesai! +10 XP");
      }
    };
    edit.setAttribute("aria-label", "Edit " + task.name);
    edit.innerHTML = icon("ellipsis");
    edit.onclick = () => taskForm(task);
    row.append(btn, edit);
    host.append(row);
  });
  if (!data.tasks.length)
    host.textContent = "Tekan + untuk menambah kebiasaan pertamamu.";
  icons();
}
function stats() {
  let week = Array.from({ length: 7 }, (_, i) => {
    let d = new Date();
    d.setDate(d.getDate() - 6 + i);
    return { d, ...log(dateKey(d)) };
  });
  let minutes = week.reduce((a, r) => a + r.min, 0),
    total = week.reduce((a, r) => a + r.sessions, 0);
  let max = Math.max(1, ...week.map((x) => x.min));
  $("#chart").innerHTML =
    `<b>${minutes} menit · ${total} sesi dalam 7 hari</b><div class="week">${week.map((x) => `<div class="day" title="${x.d.toLocaleDateString("id-ID")}">${x.min}<div><i style="height:${(100 * x.min) / max}%"></i></div>${x.d.toLocaleDateString("id-ID", { weekday: "short" })}</div>`).join("")}</div>` +
    (document.body.dataset.page === "statistik"
      ? `<p>${week.reduce((a, r) => a + r.done.length, 0)} kebiasaan selesai · ${week.filter((x) => x.sessions >= data.goal).length} hari mencapai target ${data.goal} sesi</p><small>Grafik mencatat menit dari sesi fokus yang selesai.</small>`
      : "");
  $("#sessions").textContent =
    log().sessions + " / " + data.goal + " sesi hari ini";
  $("#dots").innerHTML = Array.from(
    { length: data.goal },
    (_, i) => '<i class="' + (i < log().sessions ? "done" : "") + '"></i>',
  ).join("");
}
const duration = () => data[data.mode] * 60000;
function timerUI() {
  for (let id of ["focus", "rest"]) {
    $("#" + id).classList.toggle("selected", id === data.mode);
    $("#" + id).setAttribute("aria-pressed", id === data.mode);
  }
  $(".timer").classList.toggle("break", data.mode === "rest");
  $("#start").innerHTML = data.end
    ? icon("pause") + "Jeda"
    : icon("play") +
      (data.left < duration()
        ? "Lanjutkan"
        : data.mode === "focus"
          ? "Mulai fokus"
          : "Mulai istirahat");
  $("#phase").textContent = data.end
    ? data.mode === "focus"
      ? "Semangat, ya!"
      : "Santai dulu…"
    : data.left < duration()
      ? "Dijeda"
      : data.mode === "focus"
        ? "Waktunya fokus"
        : "Waktunya istirahat";
  icons();
  save();
  display();
}
function display() {
  let left = data.end ? Math.max(0, data.end - Date.now()) : data.left;
  let s = Math.ceil(left / 1000),
    label = [Math.floor(s / 60), s % 60]
      .map((v) => String(v).padStart(2, "0"))
      .join(":");
  $("#clock").textContent = label;
  $("#arc").style.strokeDashoffset = 100 * (1 - left / duration());
  document.title = (data.end ? label + " · " : "") + "Momo · Teman fokusmu";
}
function reset(mode = data.mode) {
  data.mode = mode;
  data.end = 0;
  data.left = duration();
  timerUI();
}
function confirmReset(cb) {
  if (!data.end && data.left === duration()) return cb();
  modal(
    "Akhiri sesi ini?",
    '<div>Sisa waktu akan dihapus. Sesi ini belum dihitung.</div><button class="primary" id="yes">Akhiri sesi</button><button id="no">Kembali</button>',
  );
  $("#yes").onclick = () => {
    dialog.close();
    cb();
  };
  $("#no").onclick = () => dialog.close();
}
for (let id of ["focus", "rest"])
  $("#" + id).onclick = () => {
    if (data.mode !== id) confirmReset(() => reset(id));
  };
$("#reset").onclick = () => confirmReset(() => reset());
$("#start").onclick = () => {
  if (data.end && data.end <= Date.now()) return tick();
  if (data.end) {
    data.left = data.end - Date.now();
    data.end = 0;
  } else {
    data.end = Date.now() + data.left;
    sound();
    bubble(data.mode === "focus" ? "Aku temani, ya!" : "Yuk, rehat!");
  }
  timerUI();
};
function tick() {
  if (day !== dateKey(new Date())) {
    day = dateKey(new Date());
    renderTasks();
    stats();
  }
  if (data.end && Date.now() >= data.end) {
    const focus = data.mode === "focus",
      entry = log(dateKey(new Date(data.end)));
    if (focus) {
      entry.sessions++;
      entry.min += data.focus;
      data.xp += 25;
    }
    reset(focus ? "rest" : "focus");
    level();
    stats();
    toast(
      focus ? "Fokus selesai! +25 XP" : "Istirahat selesai. Yuk, fokus lagi!",
    );
    sound(760);
    setTimeout(() => sound(950), 240);
  } else if (data.end) display();
}
const dialog = $("dialog");
function modal(title, html) {
  $("#title").textContent = title;
  $("#contents").innerHTML = html;
  if (!dialog.open) dialog.showModal();
}
$("#close").onclick = () => dialog.close();
function taskForm(task) {
  modal(
    task ? "Edit kebiasaan" : "Kebiasaan baru",
    `<form><label>Nama kebiasaan<input maxlength="60" required pattern=".*\\S.*" placeholder="Contoh: Jalan pagi"></label><button class="primary">Simpan</button></form>${task ? '<button id="remove">Hapus kebiasaan</button>' : ""}`,
  );
  const input = $("input");
  input.value = task?.name || "";
  input.focus();
  $("form").onsubmit = (e) => {
    e.preventDefault();
    if (!input.value.trim()) return;
    if (task) task.name = input.value.trim();
    else data.tasks.push({ id: Date.now(), name: input.value.trim() });
    save();
    renderTasks();
    dialog.close();
  };
  if (task)
    $("#remove").onclick = () => {
      data.tasks = data.tasks.filter((t) => t !== task);
      save();
      renderTasks();
      dialog.close();
    };
}
$("#add").onclick = () => taskForm();
$("#decor").onclick = () => {
  modal(
    "Dekorasi kamar",
    ["Persik hangat", "Kebun mint", "Senja lavender"]
      .map(
        (s, i) =>
          `<button style="background:${["#ffd4ad", "#c5e6cd", "#e5d9ff"][i]}" aria-pressed="${i === data.theme}">${s}</button>`,
      )
      .join(""),
  );
  document.querySelectorAll("#contents button").forEach(
    (b, i) =>
      (b.onclick = () => {
        data.theme = i;
        scene?.theme(i);
        save();
        dialog.close();
        sound();
      }),
  );
};
$("#settings").onclick = () => {
  modal(
    "Pengaturan",
    `<form>${[
      ["focus", "Fokus (menit)", 90],
      ["rest", "Istirahat (menit)", 30],
      ["goal", "Target sesi harian", 8],
    ]
      .map(
        ([id, title, max]) =>
          `<label>${title}<input name="${id}" type="number" required min="1" max="${max}" value="${data[id]}"></label>`,
      )
      .join(
        "",
      )}<button class="primary">Simpan</button></form><small>Progres tersimpan di browser ini. Selesaikan sesi fokus untuk 25 XP, centang kebiasaan untuk 10 XP, dan dapatkan 5 XP untuk tiap interaksi pertama setiap hari.</small>`,
  );
  $("form").onsubmit = (e) => {
    e.preventDefault();
    const values = Object.fromEntries(
      [...new FormData(e.target)].map(([k, v]) => [k, +v]),
    );
    dialog.close();
    if (data[data.mode] !== values[data.mode])
      confirmReset(() => {
        Object.assign(data, values);
        reset();
        stats();
      });
    else {
      Object.assign(data, values);
      stats();
      save();
    }
  };
};
function route() {
  let page = location.hash.slice(1);
  if (!["kebiasaan", "statistik"].includes(page)) page = "kamar";
  document.body.dataset.page = page;
  document
    .querySelectorAll("nav a")
    .forEach((a) => a.classList.toggle("active", a.hash === "#" + page));
  stats();
  window.scrollTo(0, 0);
}
window.onhashchange = route;
window.addEventListener("storage", (e) => {
  if (e.key === key && e.newValue) {
    Object.assign(data, JSON.parse(e.newValue));
    level();
    stats();
    renderTasks();
    soundUI();
    scene?.theme(data.theme);
    timerUI();
  }
});
document.addEventListener("visibilitychange", tick);
route();
soundUI();
level();
renderTasks();
tick();
timerUI();
setInterval(tick, 300);
