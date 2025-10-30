/* app.js
   - Tab sliding logic
   - Eco Quest Tier: progress bar anim + follow quest (mock reward)
   - Toast notifications
   - Mock ledger + wallet stored in localStorage (key: karbonara_demo_v3)
*/

// -------------------- STATE + STORAGE --------------------
const STORAGE_KEY = 'karbonara_demo_v3';
const DEFAULT_STATE = {
  wallet: { balance: 24 },
  ledger: [],
  clan: '',
  klans: { 'Klan Hijau Nusantara':12400, 'Klan Samudera':9850, 'Klan Urban':7200 }
};

function loadState(){ try{ const r=localStorage.getItem(STORAGE_KEY); return r?JSON.parse(r):JSON.parse(JSON.stringify(DEFAULT_STATE)); }catch(e){ return JSON.parse(JSON.stringify(DEFAULT_STATE)); } }
function saveState(s){ localStorage.setItem(STORAGE_KEY, JSON.stringify(s)); }

let state = loadState();



// -------------------- DOM Helpers --------------------
const toastWrap = document.getElementById('toastWrap');
function toast(msg, time=2800){
  const t = document.createElement('div');
  t.className = 'toast';
  t.textContent = msg;
  toastWrap.appendChild(t);
  setTimeout(()=> t.style.opacity = '0', time-300);
  setTimeout(()=> t.remove(), time);
}


// ledger push
function pushTx(type, amount, meta={}){
  const tx = { id:'tx_'+Date.now(), type, amount, time:Date.now(), meta };
  state.ledger.push(tx);
  saveState(state);
  renderLedger();
  renderWallet();
}

function animateProgress(el) {
  let width = 0;
  const timer = setInterval(()=>{
    width += 5;
    el.style.width = width + '%';
    if(width >= 100) clearInterval(timer);
  },100);
}


// ===========================================
// KALKULATOR K-TOKEN (versi fix 100% bekerja)
// ===========================================

document.addEventListener("DOMContentLoaded", () => {
  const calcBtn = document.getElementById("calcBtn");
  const saveCalc = document.getElementById("saveCalc");
  const calcResultEl = document.getElementById("calcResult");
  const walletBalanceEl = document.getElementById("walletBalance");
  const navBalanceEl = document.getElementById("navBalance");
  const toastWrap = document.getElementById("toastWrap");

  // Pastikan semua elemen ada di halaman
  if (!calcBtn || !walletBalanceEl) {
    console.warn("Kalkulator: elemen belum tersedia di halaman");
    return;
  }

  // Load saldo awal dari localStorage
 let walletBalance = parseInt(localStorage.getItem("walletBalance")) || 0;


  // Fungsi untuk update saldo di UI
  function updateWalletDisplay() {
    walletBalanceEl.textContent = `${walletBalance} K-Token`;
    navBalanceEl.textContent = walletBalance;
  }

  // Fungsi untuk menampilkan notifikasi kecil
  function showToast(message) {
    if (!toastWrap) return;
    const toast = document.createElement("div");
    toast.className = "toast";
    toast.textContent = message;
    toastWrap.appendChild(toast);
    setTimeout(() => (toast.style.opacity = "0"), 2500);
    setTimeout(() => toast.remove(), 3000);
  }

  // Fungsi kalkulasi utama
  calcBtn.addEventListener("click", () => {
    const walk = parseFloat(document.getElementById("walk").value) || 0;
    const mrt = parseFloat(document.getElementById("mrt").value) || 0;
    const bike = parseFloat(document.getElementById("bike").value) || 0;

    // Rumus sesuai deskripsi kamu
    const total = Math.round(walk * 5 + mrt * 2 + bike * 3);
    calcResultEl.textContent = `${total} K-Token`;

    showToast(`💡 Total perhitungan: ${total} K-Token`);
  });

  // Tombol simpan hasil ke wallet
  saveCalc.addEventListener("click", () => {
    const result = calcResultEl.textContent.match(/\d+/);
    if (!result) {
      showToast("⚠️ Hitung dulu sebelum menyimpan!");
      return;
    }

    const value = parseInt(result[0]);
    walletBalance += value;
    localStorage.setItem("walletBalance", walletBalance);

    updateWalletDisplay();
    showToast(`✅ ${value} K-Token ditambahkan ke dompet!`);
  });

  // Render saldo saat pertama kali dibuka
  updateWalletDisplay();
});

const observer = new IntersectionObserver(entries=>{
  entries.forEach(e=>{
    if(e.isIntersecting) e.target.classList.add('visible');
  });
},{ threshold: 0.1 });
document.querySelectorAll('section, .card').forEach(el=>observer.observe(el));





     document.getElementById('btnOpenWallet').addEventListener('click', ()=> {
        alert('Demo: fitur dompet akan hadir di versi produksi. Untuk saat ini, gunakan tombol "Kirim" pada side wallet atau marketplace.');
      });

      document.getElementById('walletSendBtn').addEventListener('click', ()=> {
        const amt = parseInt(prompt('Masukkan jumlah K-Token yang ingin dikirim:', '5'),10);
        if(!amt || amt<=0) { toast('Jumlah tidak valid'); return; }
        if(amt > state.wallet.balance) { toast('Saldo tidak cukup'); return; }
        state.wallet.balance -= amt;
        pushTx('Kirim', -amt, { to: 'Demo Recipient' });
        save(state);
        toast('Kirim berhasil: ' + amt + 'K');
      });

      document.getElementById('walletRedeemBtn').addEventListener('click', ()=> {
        alert('Buka bagian Marketplace untuk menukarkan K-Token.');
      });

      // E-waste analyzer (mock)
      const ewasteFile = document.getElementById('ewasteFile');
      const analyzeBtn = document.getElementById('analyzeBtn');
      const ewastePreview = document.getElementById('ewastePreview');
      const ewasteResult = document.getElementById('ewasteResult');

      ewasteFile.addEventListener('change', ()=>{
        const f = ewasteFile.files[0];
        if(!f) { ewastePreview.textContent = 'Belum ada foto'; return; }
        ewastePreview.textContent = f.name;
      });

      analyzeBtn.addEventListener('click', ()=>{
        const f = ewasteFile.files[0];
        if(!f){ toast('Pilih foto perangkat terlebih dahulu'); return; }
        ewasteResult.textContent = 'Menganalisis gambar...';
        // simulate async analysis
        setTimeout(()=>{
          // mock inference
          const carbon = (Math.random()*20 + 5).toFixed(1); // kg CO2e
          const recyclable = ['Battery','Glass','Plastic Frame'].sort(()=>0.5-Math.random()).slice(0,3);
          const estToken = Math.round((10 + parseFloat(carbon)) * 2);
          ewasteResult.innerHTML = `
            <strong>Hasil Analisis</strong><br>
            Jejak Karbon: <strong>${carbon} kg CO₂e</strong><br>
            Komponen yang dapat didaur ulang: ${recyclable.join(', ')}<br>
            Estimasi K-Token saat setor: <strong>${estToken} K</strong>
            <div style="margin-top:8px"><button id="depositEwaste" class="btn small">Setor & Klaim ${estToken}K</button></div>
          `;
          // attach handler for deposit button
          document.getElementById('depositEwaste').addEventListener('click', ()=>{
            state.wallet.balance += estToken;
            pushTx('E-Waste Deposit', estToken, { carbon: carbon });
            save(state);
            toast('E-Waste disetor, Anda mendapat ' + estToken + 'K');
          });
        }, 900);
      });

      // =====================================================
// SISTEM KLAN (Join Clan Fix + Persisten di LocalStorage)
// =====================================================

// Ambil elemen
const clanSelect = document.getElementById("clanSelect");
const joinClanBtn = document.getElementById("joinClanBtn");
const clanBadge = document.getElementById("communityBadge");

// Ambil data klan tersimpan (kalau ada)
let currentClan = localStorage.getItem("selectedClan") || "";

// Fungsi untuk update tampilan badge
function updateClanBadge() {
  if (!clanBadge) return;
  clanBadge.textContent = currentClan ? `Klan: ${currentClan}` : "Klan: —";
}

// Klik tombol “Gabung”
if (joinClanBtn && clanSelect) {
  joinClanBtn.addEventListener("click", () => {
    const selected = clanSelect.value;
    if (!selected) {
      showToast("⚠️ Pilih klan terlebih dahulu!");
      return;
    }

    currentClan = selected;
    localStorage.setItem("selectedClan", currentClan);
    updateClanBadge();
    showToast(`✅ Berhasil bergabung dengan ${currentClan}!`);
  });
}

// Saat halaman dimuat, tampilkan klan yang sudah tersimpan
document.addEventListener("DOMContentLoaded", updateClanBadge);


// -------------------- RENDER FUNCTIONS --------------------
function renderWallet(){
  const wb = document.getElementById('walletBalance');
  const nb = document.getElementById('navBalance');
  if(wb) wb.textContent = state.wallet.balance + ' K-Token';
  if(nb) nb.textContent = state.wallet.balance;
}
function renderLedger(){
  const txList = document.getElementById('txList');
  if(!txList) return;
  if(state.ledger.length===0) txList.textContent = 'Belum ada transaksi.';
  else{
    txList.innerHTML = '';
    const last = state.ledger.slice().reverse().slice(0,8);
    last.forEach(tx=>{
      const d = document.createElement('div');
      d.style.padding='6px 0';
      d.innerHTML = `<strong>${tx.type}</strong> • ${tx.amount>0? '+'+tx.amount : tx.amount} K <div class="muted-sm">${new Date(tx.time).toLocaleString()}</div>`;
      txList.appendChild(d);
    });
  }
}
function renderLeaderboards(){
  const el = document.getElementById('leaderboardList');
  const elAlt = document.getElementById('leaderboardListAlt');
  const entries = Object.entries(state.klans).sort((a,b)=> b[1]-a[1]);
  if(el) { el.innerHTML=''; entries.forEach((e,i)=>{ const li=document.createElement('div'); li.className='leaderboard-item'; li.innerHTML=`<div style="display:flex;gap:8px;align-items:center"><span class="rank-badge">${i+1}</span><strong>${e[0]}</strong></div><div>${e[1].toLocaleString()} K</div>`; el.appendChild(li); }); }
  if(elAlt){ elAlt.innerHTML=''; entries.forEach((e,i)=>{ const li=document.createElement('div'); li.className='leaderboard-item'; li.innerHTML=`<div style="display:flex;gap:8px;align-items:center"><span class="rank-badge">${i+1}</span><strong>${e[0]}</strong></div><div>${e[1].toLocaleString()} K</div>`; elAlt.appendChild(li); }); }
}
function renderQuestsList(){
  const qList = document.getElementById('questsList');
  if(!qList) return;
  // sample existing quests (kept)
  const quests = [
    { id:'q1', title:'Quest Samudera', desc:'Bersihkan pantai & kumpulkan e-waste', reward:100, clan:'Klan Samudera' },
    { id:'q2', title:'Quest Hutan', desc:'Penanaman pohon & rehabilitasi', reward:150, clan:'Klan Hijau Nusantara' },
    { id:'q3', title:'Quest Kota', desc:'Edukasi pengelolaan limbah kota', reward:80, clan:'Klan Urban' }
  ];
  qList.innerHTML='';
  quests.forEach(q=>{
    const el = document.createElement('div');
    el.className='quest';
    el.innerHTML = `<div><strong>${q.title}</strong><div class="muted-sm">${q.desc}</div></div><div style="text-align:right"><div class="muted-sm">Reward: <strong>${q.reward} K</strong></div><div style="margin-top:8px"><button class="btn small" data-questid="${q.id}" data-reward="${q.reward}">Ikuti</button></div></div>`;
    qList.appendChild(el);
  });
}

// initial render
renderWallet();
renderLedger();
renderLeaderboards();
renderQuestsList();

// -------------------- TAB LOGIC (smooth slide) --------------------
document.querySelectorAll('.tab-btn').forEach(btn=>{
  btn.addEventListener('click', ()=>{
    document.querySelectorAll('.tab-btn').forEach(b=>b.classList.remove('active'));
    btn.classList.add('active');
    const id = btn.dataset.tab;
    document.querySelectorAll('.tab-panel').forEach(p=>{
      if(p.id === id){ p.classList.add('active'); } else { p.classList.remove('active'); }
    });
  });
});

// -------------------- QUEST TIER: Progress animation + follow action --------------------
function animateProgress(barEl, targetPercent){
  const fill = barEl.querySelector('.progress-fill');
  // animate in steps
  let current = 0;
  const step = Math.max(1, Math.round(targetPercent / 40));
  const iv = setInterval(()=>{
    current = Math.min(targetPercent, current + step);
    fill.style.width = current + '%';
    if(current >= targetPercent) clearInterval(iv);
  }, 22);
}

// initialize progress bars to random small % (visual)
document.querySelectorAll('.progress-bar').forEach(pb=>{
  const rand = Math.floor(Math.random()*30); // start 0-30%
  const fill = pb.querySelector('.progress-fill');
  fill.style.width = rand + '%';
});

// follow-quest interaction
document.querySelectorAll('.follow-quest').forEach(btn=>{
  btn.addEventListener('click', ()=>{
    const type = btn.dataset.type;
    const min = parseInt(btn.dataset.min,10) || 5;
    const max = parseInt(btn.dataset.max,10) || (min*2);
    // simulate reward random between min-max
    const reward = Math.round(Math.random()*(max-min)+min);
    // animate progress to completion 100% for visual feedback
    const panel = btn.closest('.quest-card');
    const progressBar = panel.querySelector('.progress-bar');
    animateProgress(progressBar, 100);
    // update wallet & ledger after short delay
    setTimeout(()=>{
      state.wallet.balance += reward;
      pushTx(type + ' Quest Joined', reward, { tier:type });
      // add to a clan if joined
      if(state.clan) state.klans[state.clan] = (state.klans[state.clan]||0) + reward;
      saveState(state);
      renderWallet();
      renderLeaderboards();
      toast(`✅ Anda berhasil mengikuti ${type.charAt(0).toUpperCase()+type.slice(1)} Quest. +${reward} K-Token!`);
      // reset progress bar to random low after a while (visual)
      setTimeout(()=> animateProgress(progressBar, Math.floor(Math.random()*30)), 1800);
    }, 900);
  });
});

// -------------------- MARKETPLACE BUTTONS --------------------
// =======================================================
// FIX: Sinkronisasi Wallet Balance ke Marketplace & Quest
// =======================================================

// Helper ambil saldo
function getWalletBalance() {
  return parseInt(localStorage.getItem("walletBalance")) || 0;
}

// Helper set saldo dan update UI
function setWalletBalance(value) {
  localStorage.setItem("walletBalance", value);
  const walletDisplay = document.getElementById("walletBalance");
  const navDisplay = document.getElementById("navBalance");
  if (walletDisplay) walletDisplay.textContent = `${value} K-Token`;
  if (navDisplay) navDisplay.textContent = value;
}

// Fungsi toast global (kalau belum ada)
function showToast(message) {
  const toastWrap = document.getElementById("toastWrap");
  if (!toastWrap) return;
  const toast = document.createElement("div");
  toast.className = "toast";
  toast.textContent = message;
  toastWrap.appendChild(toast);
  setTimeout(() => (toast.style.opacity = "0"), 2500);
  setTimeout(() => toast.remove(), 3000);
}

// ==========================================
// MARKETPLACE ACTIONS
// ==========================================
document.querySelectorAll("[data-action]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const action = btn.getAttribute("data-action");
    const cost = parseInt(btn.getAttribute("data-cost"), 10) || 0;
    let balance = getWalletBalance();

    if (balance < cost) {
      showToast("⚠️ Saldo tidak cukup untuk transaksi ini!");
      return;
    }

    balance -= cost;
    setWalletBalance(balance);

    // Notifikasi sesuai aksi
    if (action === "redeem") {
      showToast(`🎟️ Voucher berhasil ditukar! -${cost} K`);
    } else if (action === "buy") {
      showToast(`🌱 Saham simbolis dibeli! -${cost} K`);
    } else if (action === "donate") {
      showToast(`💚 Donasi berhasil dikirim! -${cost} K`);
    }
  });
});

// ==========================================
// QUEST R

// =======================================================
// NUSANTARA GREEN QUEST — FIXED & TERINTEGRASI DOMPET
// =======================================================

// Elemen-elemen terkait quest
const questsList = document.getElementById("questsList");
const leaderboardList = document.getElementById("leaderboardList");

// Struktur data quest dasar
const questData = [
  {
    id: "q1",
    title: "Quest Samudera",
    desc: "Bersihkan pantai & kumpulkan e-waste",
    reward: 100,
    clan: "Klan Samudera",
    done: false
  },
  {
    id: "q2",
    title: "Quest Hutan",
    desc: "Penanaman pohon & rehabilitasi kawasan hijau",
    reward: 150,
    clan: "Klan Hijau Nusantara",
    done: false
  },
  {
    id: "q3",
    title: "Quest Kota",
    desc: "Edukasi pengelolaan limbah kota",
    reward: 80,
    clan: "Klan Urban",
    done: false
  }
];

// Ambil quest progress dari localStorage
let questProgress = JSON.parse(localStorage.getItem("questProgress")) || {};
let clanScores = JSON.parse(localStorage.getItem("clanScores")) || {
  "Klan Hijau Nusantara": 12400,
  "Klan Samudera": 9850,
  "Klan Urban": 7200
};

// Fungsi render daftar quest
function renderQuestList() {
  if (!questsList) return;
  questsList.innerHTML = "";

  questData.forEach((q) => {
    const done = questProgress[q.id] === true;
    const questEl = document.createElement("div");
    questEl.className = "quest";
    questEl.innerHTML = `
      <div>
        <strong>${q.title}</strong>
        <div class="muted-sm">${q.desc}</div>
      </div>
      <div style="text-align:right">
        <div class="muted-sm">Reward: <strong>${q.reward} K</strong></div>
        <div style="margin-top:8px">
          <button class="btn small quest-btn" data-id="${q.id}" ${done ? "disabled" : ""}>
            ${done ? "Selesai ✅" : "Ikuti"}
          </button>
        </div>
      </div>
    `;
    questsList.appendChild(questEl);
  });
}

// 🌙 Dark Mode Toggle
const themeToggle = document.getElementById('themeToggle');
const currentTheme = localStorage.getItem('karbonara_theme') || 'light';

// Set awal sesuai preferensi user sebelumnya
if (currentTheme === 'dark') {
  document.body.classList.add('dark');
  themeToggle.textContent = '☀️';
}

// Saat tombol diklik
themeToggle.addEventListener('click', () => {
  document.body.classList.toggle('dark');
  const newTheme = document.body.classList.contains('dark') ? 'dark' : 'light';
  localStorage.setItem('karbonara_theme', newTheme);
  themeToggle.textContent = newTheme === 'dark' ? '☀️' : '🌙';
});


function flashBalance(){
  const el = document.querySelector('#walletBalance');
  el.style.transition='0.3s';
  el.style.transform='scale(1.2)';
  setTimeout(()=>el.style.transform='scale(1)',300);
}


// Fungsi render leaderboard
function renderLeaderboard() {
  if (!leaderboardList) return;
  leaderboardList.innerHTML = "";
  const sorted = Object.entries(clanScores).sort((a, b) => b[1] - a[1]);
  sorted.forEach(([clan, score], i) => {
    const li = document.createElement("li");
    li.className = "leaderboard-item";
    li.innerHTML = `
      <span><span class="rank-badge">${i + 1}</span> ${clan}</span>
      <span>${score.toLocaleString()} K</span>
    `;
    leaderboardList.appendChild(li);
  });
}

// =========================================================
// TOMBOL RESET DEMO — CLEAR SEMUA DATA & REFRESH UI
// =========================================================
const resetBtn = document.getElementById("clearData");

if (resetBtn) {
  resetBtn.addEventListener("click", () => {
    const confirmReset = confirm("⚠️ Apakah kamu yakin ingin mereset semua data demo?");
    if (!confirmReset) return;

    // Hapus semua data localStorage
    localStorage.removeItem("walletBalance");
    localStorage.removeItem("selectedClan");
    localStorage.removeItem("questProgress");
    localStorage.removeItem("clanScores");
    localStorage.removeItem("karbonara_demo_v1");
    localStorage.clear(); // pastikan semua bersih

    // Reset variabel lokal
    if (typeof state !== "undefined") state = {};

    // Update UI jadi default
    const walletBalanceEl = document.getElementById("walletBalance");
    const navBalanceEl = document.getElementById("navBalance");
    const clanBadge = document.getElementById("communityBadge");
    const questsList = document.getElementById("questsList");
    const leaderboardList = document.getElementById("leaderboardList");
    const calcResult = document.getElementById("calcResult");

    if (walletBalanceEl) walletBalanceEl.textContent = "0 K-Token";
    if (navBalanceEl) navBalanceEl.textContent = "0";
    if (clanBadge) clanBadge.textContent = "Klan: —";
    if (calcResult) calcResult.textContent = "—";
    if (questsList) questsList.innerHTML = "";
    if (leaderboardList) leaderboardList.innerHTML = "";

    showToast("🔄 Semua data demo berhasil direset!");

    // Tunggu sedikit lalu reload halaman
    setTimeout(() => {
      window.location.reload();
    }, 1000);
  });
}


// Fungsi update skor klan & wallet
function completeQuest(id) {
  const quest = questData.find((q) => q.id === id);
  if (!quest || questProgress[id]) return;

  const confirmQuest = confirm(`Selesaikan "${quest.title}"? Anda akan mendapat ${quest.reward} K-Token.`);
  if (!confirmQuest) return;

  // Tandai selesai
  questProgress[id] = true;
  localStorage.setItem("questProgress", JSON.stringify(questProgress));

  // Tambah saldo dompet (sinkron dengan walletBalance)
  const balance = parseInt(localStorage.getItem("walletBalance")) || 0;
  const newBalance = balance + quest.reward;
  localStorage.setItem("walletBalance", newBalance);
  setWalletBalance(newBalance); // fungsi dari dompet

  // Tambah skor klan
  const clan = localStorage.getItem("selectedClan");
  if (clan && clanScores[clan] !== undefined) {
    clanScores[clan] += quest.reward;
    localStorage.setItem("clanScores", JSON.stringify(clanScores));
  }

  // Update UI & notifikasi
  renderQuestList();
  renderLeaderboard();
  showToast(`🎉 ${quest.title} selesai! +${quest.reward} K-Token`);
}

// Event listener tombol quest
if (questsList) {
  questsList.addEventListener("click", (e) => {
    const btn = e.target.closest(".quest-btn");
    if (!btn) return;
    const id = btn.getAttribute("data-id");
    completeQuest(id);
  });
}

// Jalankan render awal
renderQuestList();
renderLeaderboard();


// -------------------- TRANSPORT SIM --------------------
document.getElementById('btnTransport')?.addEventListener('click', ()=>{
  const mode = prompt('Pilih mode: walk,mrt,bike (contoh: mrt,5)\nFormat: mode,distanceKm','mrt,5');
  if(!mode) return;
  const parts = mode.split(',').map(s=>s.trim());
  const m = parts[0], d = parseFloat(parts[1]||1);
  let earned = 0;
  if(m==='walk') earned = Math.round(d*5);
  if(m==='mrt') earned = Math.round(d*2);
  if(m==='bike') earned = Math.round(d*3);
  state.wallet.balance += earned;
  pushTx('Transport', earned, { mode:m, distance:d });
  saveState(state);
  renderWallet();
  toast('Transport reward: +' + earned + 'K');
  renderLeaderboards();
});

// -------------------- WALLET SEND (simple) --------------------
document.getElementById('btnOpenWallet')?.addEventListener('click', ()=>{
  alert('Demo: fitur dompet lanjutan belum tersedia. Gunakan tombol dalam panel untuk kirim/tukar.');
});
document.getElementById('clearData')?.addEventListener('click', ()=>{
  if(!confirm('Reset data demo?')) return;
  localStorage.removeItem(STORAGE_KEY);
  state = loadState();
  renderWallet(); renderLedger(); renderLeaderboards();
  toast('Data demo direset.');
});

// -------------------- WATCH STORAGE CHANGES --------------------
let prev = JSON.stringify(state);
setInterval(()=>{
  const raw = localStorage.getItem(STORAGE_KEY);
  if(raw && raw !== prev){
    prev = raw;
    state = JSON.parse(raw);
    renderWallet(); renderLedger(); renderLeaderboards();
  }
}, 900);

// welcome
setTimeout(()=> toast('✨ Eco Quest Tier siap — pilih tab "Eco Quest Tier" untuk mencoba!'), 700);
