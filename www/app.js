const STORAGE_KEY = "barber-app-data-v1";
const INTERVAL_PRESETS = [3, 4, 5, 6, 8, 10, 12, 16, 20];
const INTERVAL_MIN = 1;
const INTERVAL_MAX = 52;

function clampWeeks(n) {
  const x = Math.round(Number(n));
  if (!Number.isFinite(x)) return 4;
  return Math.min(INTERVAL_MAX, Math.max(INTERVAL_MIN, x));
}

const defaultState = () => ({
  settings: { intervalWeeks: 4, idealPhotoUri: "", currentPhotoUri: "", notifyEnabled: true },
  records: [],
});

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState();
    const parsed = JSON.parse(raw);
    const settings = { ...defaultState().settings, ...(parsed.settings || {}) };
    settings.intervalWeeks = clampWeeks(settings.intervalWeeks);
    return {
      settings,
      records: Array.isArray(parsed.records) ? parsed.records : [],
    };
  } catch {
    return defaultState();
  }
}

function saveState(state) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

let state = loadState();

function parseDate(iso) {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d);
}

function formatJa(iso) {
  const dt = parseDate(iso);
  const w = ["日", "月", "火", "水", "木", "金", "土"][dt.getDay()];
  return `${dt.getFullYear()}年${dt.getMonth() + 1}月${dt.getDate()}日（${w}）`;
}

function addWeeks(iso, weeks) {
  const dt = parseDate(iso);
  dt.setDate(dt.getDate() + weeks * 7);
  return dt.toISOString().slice(0, 10);
}

function daysBetween(a, b) {
  const ms = parseDate(b).getTime() - parseDate(a).getTime();
  return Math.round(ms / 86400000);
}

function todayIso() {
  return new Date().toISOString().slice(0, 10);
}

function lastRecord() {
  if (!state.records.length) return null;
  return [...state.records].sort((a, b) => (a.date < b.date ? 1 : -1))[0];
}

function computeStatus() {
  const last = lastRecord();
  if (!last) {
    return { kind: "empty", message: "まだ散髪の記録がありません。記録を登録しましょう。" };
  }
  const next = addWeeks(last.date, state.settings.intervalWeeks);
  const remain = daysBetween(todayIso(), next);
  const total = state.settings.intervalWeeks * 7;
  const elapsed = daysBetween(last.date, todayIso());
  const ratio = Math.min(1, Math.max(0, elapsed / total));
  let kind = "ok";
  let message = "余裕があります。理想の写真と見比べて伸びをチェックしましょう。";
  if (remain < 0) {
    kind = "over";
    message = "目安日を過ぎています。そろそろ散髪のタイミングかもしれません。";
  } else if (remain <= 7 || ratio >= 0.75) {
    kind = "soon";
    message = "そろそろ行きどきです。現在の写真を撮って、理想と比較してみましょう。";
  }
  return { kind, message, next, remain, ratio, last };
}

function uid() {
  return "r_" + Math.random().toString(36).slice(2, 10);
}

function renderHome(root) {
  const st = computeStatus();
  const ideal = state.settings.idealPhotoUri || lastRecord()?.idealPhotoUri || "";
  root.innerHTML = `
    <h1>散髪サポート</h1>
    <p class="muted">次の目安日と、伸び具合の目安を確認できます。</p>
    <div class="card status-${st.kind === "empty" ? "ok" : st.kind}">
      ${
        st.kind === "empty"
          ? `<p>${st.message}</p>`
          : `<p class="muted">前回</p><p class="big">${formatJa(st.last.date)}</p>
             <p class="muted">次の目安日</p><p class="big">${formatJa(st.next)}</p>
             <p>${st.remain >= 0 ? `あと <strong>${st.remain}</strong> 日` : `<strong>${-st.remain}</strong> 日過ぎています`}</p>
             <p>${st.message}</p>
             <p class="muted">伸びの目安（カット間隔に対する経過）</p>
             <div class="bar"><span style="width:${Math.round(st.ratio * 100)}%"></span></div>
             <p class="muted">${Math.round(st.ratio * 100)}% 経過 — だいたい ${Math.round(st.ratio * 100) >= 75 ? "行きどきゾーン" : "様子見ゾーン"}</p>`
      }
    </div>
    <button type="button" class="btn" id="goRecord">散髪を記録する</button>
    <button type="button" class="btn secondary" id="goCurrent">いまの髪型を撮る</button>
    <button type="button" class="btn secondary" id="goCompare">写真を比較する</button>
    ${ideal ? `<p class="muted">理想の状態の写真を保存済みです。</p>` : `<p class="muted">記録時に「理想の状態」の写真を撮っておくと比較しやすくなります。</p>`}
  `;
  root.querySelector("#goRecord").onclick = () => showPanel("record");
  root.querySelector("#goCurrent").onclick = () => showPanel("currentPhoto");
  root.querySelector("#goCompare").onclick = () => showPanel("compare");
}

function settingsAfterRecordsChange(records) {
  if (!records.length) {
    state.settings.lastHaircutDate = undefined;
    state.settings.idealPhotoUri = "";
    return;
  }
  const sorted = [...records].sort((a, b) => (a.date < b.date ? 1 : -1));
  const last = sorted[0];
  state.settings.lastHaircutDate = last.date;
  const ideal = sorted.find((r) => r.idealPhotoUri)?.idealPhotoUri;
  state.settings.idealPhotoUri = last.idealPhotoUri || ideal || "";
}

function deleteRecordById(id) {
  if (!confirm("この散髪の記録を削除します。元に戻せません。よろしいですか？")) return;
  state.records = state.records.filter((r) => r.id !== id);
  settingsAfterRecordsChange(state.records);
  saveState(state);
  render();
}

function renderHistory(root) {
  const items = [...state.records].sort((a, b) => (a.date < b.date ? 1 : -1));
  root.innerHTML = `<h1>カット履歴</h1><p class="muted">誤った記録は「削除」から消せます。</p>`;
  if (!items.length) {
    root.innerHTML += `<div class="card"><p>まだ記録がありません。</p></div>`;
    return;
  }
  items.forEach((rec) => {
    const div = document.createElement("div");
    div.className = "card history-item";
    const thumb = rec.idealPhotoUri;
    div.innerHTML = `${thumb ? `<img src="${thumb}" alt="" />` : `<div class="ph"></div>`}
      <div class="history-body"><strong>${formatJa(rec.date)}</strong><p class="muted">${rec.memo || "メモなし"}</p></div>
      <button type="button" class="history-delete" data-id="${rec.id}">削除</button>`;
    div.querySelector(".history-delete").onclick = () => deleteRecordById(rec.id);
    root.appendChild(div);
  });
}

function renderSettings(root) {
  const cur = state.settings.intervalWeeks;
  const presetOpts = INTERVAL_PRESETS.map(
    (w) => `<option value="${w}" ${cur === w ? "selected" : ""}>${w} 週間</option>`,
  ).join("");
  const customSelected = !INTERVAL_PRESETS.includes(cur);
  root.innerHTML = `
    <h1>設定</h1>
    <div class="card">
      <label class="block">カット間隔（よく使う目安）</label>
      <select id="intervalWeeks">
        ${presetOpts}
        <option value="custom" ${customSelected ? "selected" : ""}>その他（自由入力）</option>
      </select>
      <label class="block" id="customWeeksWrap" ${customSelected ? "" : "hidden"}>週数（${INTERVAL_MIN}〜${INTERVAL_MAX}）</label>
      <input type="number" id="customWeeks" min="${INTERVAL_MIN}" max="${INTERVAL_MAX}" value="${customSelected ? cur : ""}" placeholder="例: 18" ${customSelected ? "" : "hidden"} />
      <label class="block"><input type="checkbox" id="notifyEnabled" ${state.settings.notifyEnabled ? "checked" : ""} /> ブラウザ通知を使う（対応端末のみ）</label>
      <button type="button" class="btn secondary" id="saveSettings">保存</button>
    </div>
    <button type="button" class="btn danger" id="logoutBtn">ログアウト</button>
  `;
  const sel = root.querySelector("#intervalWeeks");
  const customInput = root.querySelector("#customWeeks");
  const customWrap = root.querySelector("#customWeeksWrap");
  sel.onchange = () => {
    const isCustom = sel.value === "custom";
    customWrap.hidden = !isCustom;
    customInput.hidden = !isCustom;
  };
  root.querySelector("#saveSettings").onclick = async () => {
    let weeks =
      sel.value === "custom" ? clampWeeks(customInput.value) : clampWeeks(sel.value);
    state.settings.intervalWeeks = weeks;
    state.settings.notifyEnabled = root.querySelector("#notifyEnabled").checked;
    saveState(state);
    if (state.settings.notifyEnabled && "Notification" in window) {
      await Notification.requestPermission();
    }
    alert("保存しました");
    render();
  };
  root.querySelector("#logoutBtn").onclick = async () => {
    await fetch("./auth/logout.php", { method: "POST", credentials: "same-origin" });
    localStorage.removeItem("barber-auth-login-id");
    localStorage.removeItem("barber-auth-password");
    window.location.href = "login.html";
  };
}

function compressImageFile(file) {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      const maxEdge = 1280;
      let w = img.naturalWidth;
      let h = img.naturalHeight;
      if (w > maxEdge || h > maxEdge) {
        const scale = maxEdge / Math.max(w, h);
        w = Math.round(w * scale);
        h = Math.round(h * scale);
      }
      const canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        reject(new Error("画像処理に失敗しました"));
        return;
      }
      ctx.drawImage(img, 0, 0, w, h);
      resolve(canvas.toDataURL("image/jpeg", 0.82));
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error("画像を読み込めませんでした"));
    };
    img.src = objectUrl;
  });
}

function bindPhotoPicker(root, key) {
  const draft = { uri: "" };
  const preview = root.querySelector(`#${key}Preview`);
  const assign = async (file) => {
    if (!file) return;
    try {
      draft.uri = await compressImageFile(file);
      preview.src = draft.uri;
      preview.hidden = false;
    } catch {
      alert("写真を表示できませんでした。別の画像をお試しください。");
    }
  };
  root.querySelector(`#${key}CameraBtn`).onclick = () => root.querySelector(`#${key}Camera`).click();
  root.querySelector(`#${key}GalleryBtn`).onclick = () => root.querySelector(`#${key}Gallery`).click();
  root.querySelector(`#${key}Camera`).addEventListener("change", (e) => {
    assign(e.target.files?.[0]);
    e.target.value = "";
  });
  root.querySelector(`#${key}Gallery`).addEventListener("change", (e) => {
    assign(e.target.files?.[0]);
    e.target.value = "";
  });
  return draft;
}

function photoBlockHtml(key, title) {
  return `
    <label class="block">${title}</label>
    <div class="row2">
      <button type="button" class="btn secondary" id="${key}CameraBtn">カメラで撮る</button>
      <button type="button" class="btn secondary" id="${key}GalleryBtn">写真を選ぶ</button>
    </div>
    <input type="file" id="${key}Camera" accept="image/*" capture="environment" hidden />
    <input type="file" id="${key}Gallery" accept="image/*" hidden />
    <img id="${key}Preview" class="photo-preview" alt="プレビュー" hidden />
    <p class="muted photo-hint" id="${key}Hint">撮影または選択すると、下にプレビューが表示されます。</p>
  `;
}

function renderRecord(root) {
  root.innerHTML = `
    <h1>散髪を記録</h1>
    <div class="card">
      <label class="block">散髪した日</label>
      <input type="date" id="cutDate" value="${todayIso()}" />
      ${photoBlockHtml("ideal", "理想の状態（散髪直後）— 履歴に載ります")}
      <p class="muted">伸びだけ記録する場合はホームの「いまの髪型を撮る」を使ってください。</p>
      <label class="block">メモ</label>
      <textarea id="memo" placeholder="店名・スタイルなど"></textarea>
      <button type="button" class="btn" id="saveRecord">保存する</button>
      <button type="button" class="btn secondary" id="cancelRecord">キャンセル</button>
    </div>
  `;
  const idealDraft = bindPhotoPicker(root, "ideal");
  const hideHint = (key) => {
    const el = root.querySelector(`#${key}Hint`);
    if (el) el.hidden = true;
  };
  root.querySelector("#idealCamera").addEventListener("change", () => hideHint("ideal"));
  root.querySelector("#idealGallery").addEventListener("change", () => hideHint("ideal"));

  root.querySelector("#cancelRecord").onclick = () => showPanel("home");
  root.querySelector("#saveRecord").onclick = async () => {
    const date = root.querySelector("#cutDate").value;
    if (!date) return alert("日付を選んでください");
    if (!idealDraft.uri) {
      return alert("散髪直後の写真を登録してください。伸びだけ記録する場合はホームの「いまの髪型を撮る」を使ってください。");
    }
    const rec = { id: uid(), date, memo: root.querySelector("#memo").value.trim(), idealPhotoUri: idealDraft.uri };
    state.settings.idealPhotoUri = idealDraft.uri;
    state.records.push(rec);
    saveState(state);
    maybeNotify();
    showPanel("home");
    render();
  };
}

function renderCurrentPhoto(root) {
  root.innerHTML = `
    <h1>いまの髪型</h1>
    <p class="muted">伸びの確認用です。履歴には載りません。</p>
    <div class="card">
      ${photoBlockHtml("grow", "いまの髪型")}
      <button type="button" class="btn" id="saveCurrent">保存する</button>
      <button type="button" class="btn secondary" id="cancelCurrent">キャンセル</button>
    </div>
  `;
  const draft = bindPhotoPicker(root, "grow");
  root.querySelector("#cancelCurrent").onclick = () => showPanel("home");
  root.querySelector("#saveCurrent").onclick = () => {
    if (!draft.uri) return alert("写真を選ぶか撮影してください。");
    state.settings.currentPhotoUri = draft.uri;
    saveState(state);
    showPanel("home");
    render();
  };
}

function renderCompare(root) {
  const ideal = state.settings.idealPhotoUri || lastRecord()?.idealPhotoUri || "";
  const current = state.settings.currentPhotoUri || lastRecord()?.currentPhotoUri || "";
  root.innerHTML = `
    <h1>写真を比較</h1>
    <p class="muted">理想と現在を並べて、伸び具合の目安にしてください。</p>
    <div class="compare">
      <div>${ideal ? `<img src="${ideal}" alt="理想" />` : `<div class="ph">理想</div>`}<p class="muted">理想</p></div>
      <div>${current ? `<img src="${current}" alt="現在" />` : `<div class="ph">いま</div>`}<p class="muted">いま</p></div>
    </div>
    <button type="button" class="btn secondary" id="backHome">ホームへ</button>
  `;
  root.querySelector("#backHome").onclick = () => showPanel("home");
}

const panels = {
  home: renderHome,
  history: renderHistory,
  settings: renderSettings,
  record: renderRecord,
  currentPhoto: renderCurrentPhoto,
  compare: renderCompare,
};
let activeTab = "home";

function showPanel(name) {
  if (name === "record" || name === "compare" || name === "currentPhoto") {
    activeTab = "home";
    document.querySelectorAll(".tab").forEach((t) => t.classList.toggle("active", t.dataset.tab === "home"));
  }
  const root = document.getElementById("app");
  panels[name](root);
  root.dataset.panel = name;
}

function render() {
  const panel = document.getElementById("app").dataset.panel;
  if (panel === "record" || panel === "compare" || panel === "currentPhoto") {
    panels[panel](document.getElementById("app"));
    return;
  }
  panels[activeTab](document.getElementById("app"));
}

document.querySelectorAll(".tab").forEach((btn) => {
  btn.addEventListener("click", () => {
    activeTab = btn.dataset.tab;
    document.querySelectorAll(".tab").forEach((t) => t.classList.toggle("active", t === btn));
    document.getElementById("app").dataset.panel = activeTab;
    render();
  });
});

function maybeNotify() {
  const st = computeStatus();
  if (!state.settings.notifyEnabled || st.kind === "empty") return;
  if (typeof Notification === "undefined" || Notification.permission !== "granted") return;
  if (st.kind === "over" || st.kind === "soon") {
    new Notification("散髪サポート", { body: st.message });
  }
}

render();
if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("./service-worker.js", { scope: "./" }).catch(() => {});
}