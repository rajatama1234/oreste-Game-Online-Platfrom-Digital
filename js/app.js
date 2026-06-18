// Client app dengan optional backend API. Fallback ke localStorage jika server tidak available.
const DEFAULT_DATA = [
  {nama:'Andi',umur:22,platform:'Mobile',game:'Play Store',frekuensi:'Harian',tanggal:'2024-01-05'},
  {nama:'Budi',umur:25,platform:'Mobile',game:'Mobile Legends',frekuensi:'Harian',tanggal:'2024-01-10'},
  {nama:'Citra',umur:20,platform:'Mobile',game:'PUBG Mobile',frekuensi:'Harian',tanggal:'2024-01-15'},
  {nama:'Dedi',umur:27,platform:'Mobile',game:'Call of Duty Mobile',frekuensi:'Harian',tanggal:'2024-01-20'},
  {nama:'Eka',umur:23,platform:'Mobile',game:'Genshin Impact',frekuensi:'Harian',tanggal:'2024-01-25'},
  {nama:'Farah',umur:21,platform:'Mobile',game:'Free Fire',frekuensi:'Harian',tanggal:'2024-02-01'},
  {nama:'Gita',umur:24,platform:'Mobile',game:'Mobile Legends',frekuensi:'Mingguan',tanggal:'2024-02-05'},
  {nama:'Hendra',umur:26,platform:'PC',game:'Dota 2',frekuensi:'Harian',tanggal:'2024-02-10'},
  {nama:'Indah',umur:19,platform:'PC',game:'Valorant',frekuensi:'Harian',tanggal:'2024-02-15'},
  {nama:'Joko',umur:28,platform:'PC',game:'Lost Ark',frekuensi:'Harian',tanggal:'2024-02-20'},
  {nama:'Kayla',umur:20,platform:'PC',game:'Counter Strike 2',frekuensi:'Harian',tanggal:'2024-02-25'},
  {nama:'Luki',umur:25,platform:'PC',game:'PUBG PC',frekuensi:'Mingguan',tanggal:'2024-03-01'},
  {nama:'Maya',umur:22,platform:'PC',game:'Arknights',frekuensi:'Harian',tanggal:'2024-03-05'},
  {nama:'Niko',umur:24,platform:'Console',game:'Zelda',frekuensi:'Harian',tanggal:'2024-03-10'},
  {nama:'Olivia',umur:21,platform:'Console',game:'Fortnite',frekuensi:'Harian',tanggal:'2024-03-15'},
  {nama:'Pandu',umur:26,platform:'Console',game:'Minecraft',frekuensi:'Mingguan',tanggal:'2024-03-20'},
  {nama:'Qara',umur:23,platform:'Console',game:'Persona 5 Royal',frekuensi:'Mingguan',tanggal:'2024-03-25'},
  {nama:'Rina',umur:20,platform:'Steam',game:'CS2',frekuensi:'Harian',tanggal:'2024-03-30'},
  {nama:'Sardi',umur:27,platform:'Steam',game:'GTA V Epic Games',frekuensi:'Harian',tanggal:'2024-04-05'},
  {nama:'Tara',umur:22,platform:'Steam',game:'Counter Strike 2',frekuensi:'Mingguan',tanggal:'2024-04-10'}
];

let useApi = false;
let entries = [];
let games = [];

// DOM refs
const cardsEl = document.getElementById('platform-cards');
const tbody = document.querySelector('#data-table tbody');
const modal = document.getElementById('modal');
const form = document.getElementById('entry-form');
const editIndexEl = document.getElementById('edit-index');
const gameSelect = document.getElementById('game-select');
const ratingResult = document.getElementById('rating-result');
const emptyState = document.getElementById('table-empty');

function escapeHtml(s){return String(s).replace(/[&<>\\\"]/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','\\':'\\\\','"':'&quot;'}[c]));}

function renderCards(){
  const counts = {Mobile:0,PC:0,Console:0,Steam:0};
  const icons = {Mobile:'📱',PC:'💻',Console:'🎮',Steam:'🖥️'};
  entries.forEach(e=>{ if(counts[e.platform]!==undefined) counts[e.platform]++ });
  cardsEl.innerHTML = `
    <div class="card mobile"><div class="icon">${icons.Mobile}</div><div class="label">Mobile</div><div class="value">${counts.Mobile}</div></div>
    <div class="card pc"><div class="icon">${icons.PC}</div><div class="label">PC</div><div class="value">${counts.PC}</div></div>
    <div class="card console"><div class="icon">${icons.Console}</div><div class="label">Console</div><div class="value">${counts.Console}</div></div>
    <div class="card steam"><div class="icon">${icons.Steam}</div><div class="label">Steam</div><div class="value">${counts.Steam}</div></div>
  `;
}

function renderTable(){
  const q = (document.getElementById('search')?.value||'').toLowerCase();
  const pf = document.getElementById('platform-filter')?.value || '';
  const ff = document.getElementById('freq-filter')?.value || '';
  tbody.innerHTML = '';
  let visibleCount = 0;
  entries.forEach((e,i)=>{
    if(pf && e.platform !== pf) return;
    if(ff && e.frekuensi !== ff) return;
    if(q && !(e.nama.toLowerCase().includes(q) || e.game.toLowerCase().includes(q))) return;
    visibleCount++;
    const badgeClass = `badge-${e.platform.toLowerCase()}`;
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${e.id?e.id:i+1}</td>
      <td>${escapeHtml(e.nama)}</td>
      <td>${e.umur}</td>
      <td><span class="platform-badge ${badgeClass}">${e.platform}</span></td>
      <td>${escapeHtml(e.game)}</td>
      <td>${e.frekuensi}</td>
      <td>${e.tanggal}</td>
      <td>
        <button class="action-btn edit" data-edit="${i}"><i class="fas fa-edit"></i> Edit</button>
        <button class="action-btn delete" data-del="${i}"><i class="fas fa-trash"></i> Hapus</button>
      </td>
    `;
    tbody.appendChild(tr);
  });
  emptyState.classList.toggle('hidden', visibleCount > 0);
  document.getElementById('entry-count').textContent = `${visibleCount} data`;
}

function openModal(editIndex){
  modal.classList.remove('hidden');
  if(editIndex!=null){
    const e = entries[editIndex];
    editIndexEl.value = editIndex;
    form.nama.value = e.nama; form.umur.value = e.umur; form.platform.value = e.platform; form.game.value = e.game; form.frekuensi.value = e.frekuensi; form.tanggal.value = e.tanggal;
  } else {
    editIndexEl.value = '';
    form.reset();
  }
}
function closeModal(){ modal.classList.add('hidden'); }

form.addEventListener('submit', async (e)=>{
  e.preventDefault();
  const idx = editIndexEl.value;
  const obj = {
    nama: form.nama.value.trim(),
    umur: Number(form.umur.value),
    platform: form.platform.value,
    game: form.game.value.trim(),
    frekuensi: form.frekuensi.value,
    tanggal: form.tanggal.value
  };
  if(useApi){
    if(idx===''){
      const res = await fetch('/api/entries',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(obj)});
      const created = await res.json();
      entries.push(created);
    } else {
      const id = entries[idx].id;
      const res = await fetch(`/api/entries/${id}`,{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify(obj)});
      const updated = await res.json();
      entries[idx] = updated;
    }
  } else {
    if(idx==='') entries.push(obj); else entries[Number(idx)] = obj;
    localStorage.setItem('entries',JSON.stringify(entries));
  }
  saveAndRender(); closeModal();
});

document.getElementById('btn-add').addEventListener('click', ()=>openModal(null));
document.getElementById('btn-cancel').addEventListener('click', closeModal);

tbody.addEventListener('click', async (e)=>{
  const edit = e.target.getAttribute('data-edit');
  const del = e.target.getAttribute('data-del');
  if(edit!=null) openModal(Number(edit));
  if(del!=null){
    if(!confirm('Hapus data ini?')) return;
    const idx = Number(del);
    if(useApi){
      const id = entries[idx].id;
      await fetch(`/api/entries/${id}`,{method:'DELETE'});
      entries.splice(idx,1);
    } else {
      entries.splice(idx,1); localStorage.setItem('entries',JSON.stringify(entries));
    }
    saveAndRender();
  }
});

function saveAndRender(){ renderCards(); renderTable(); updateStats(); }

// CSV import
const csvInput = document.getElementById('csv-file');
csvInput.addEventListener('change', async (ev)=>{
  const f = ev.target.files[0]; if(!f) return;
  const txt = await f.text();
  const parsed = parseCSV(txt);
  const created = [];
  for(const row of parsed){
    const obj = {nama:row[0], umur:Number(row[1])||18, platform:row[2]||'Mobile', game:row[3]||'', frekuensi:row[4]||'Harian', tanggal:row[5]||new Date().toISOString().slice(0,10)};
    if(useApi){
      const res = await fetch('/api/entries',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(obj)});
      const c = await res.json(); created.push(c);
    } else { entries.push(obj); }
  }
  if(useApi) entries = entries.concat(created);
  if(!useApi) localStorage.setItem('entries',JSON.stringify(entries));
  saveAndRender(); csvInput.value = '';
});

function parseCSV(text){
  const lines = text.split(/\r?\n/).filter(Boolean);
  const rows = lines.map(line=>line.split(',').map(c=>c.replace(/^\s+|\s+$/g,'')));
  const header = rows[0].map(h=>h.toLowerCase());
  if(header.includes('nama') && header.includes('umur')) rows.shift();
  return rows;
}

async function loadGames(){
  try{
    const res = await fetch('/api/games');
    if(res.ok) {
      games = await res.json();
    } else throw new Error('games api not ok');
  }catch(err){
    try{
      const res2 = await fetch('data/games.json');
      if(res2.ok) games = await res2.json(); else throw new Error('fallback failed');
    }catch(e){
      games = [];
    }
  }
  populateGameSelect();
}

function populateGameSelect(){
  gameSelect.innerHTML = '';
  games.forEach(g=>{ const opt = document.createElement('option'); opt.value=g.name; opt.textContent=g.name; gameSelect.appendChild(opt); });
}

document.getElementById('btn-rating').addEventListener('click', ()=>{
  const name = gameSelect.value;
  const g = games.find(x=>x.name===name);
  if(g) ratingResult.textContent = `Rating ${g.name}: ${g.rating.toFixed(1)} / 5`;
  else ratingResult.textContent = 'Data rating tidak ditemukan';
});

// init: detect API
async function detectApiAndLoad(){
  try{
    const res = await fetch('/api/ping');
    if(res.ok) useApi = true;
  }catch(e){ useApi = false; }

  if(useApi){
    const res = await fetch('/api/entries');
    entries = await res.json();
  } else {
    entries = JSON.parse(localStorage.getItem('entries')||'null') || DEFAULT_DATA.slice();
  }
  await loadGames();
  saveAndRender();
}

detectApiAndLoad();

// allow clicking outside modal to close
modal.addEventListener('click', (ev)=>{ if(ev.target===modal) closeModal(); });

// search & filter handlers
const searchEl = document.getElementById('search');
const platformFilter = document.getElementById('platform-filter');
const freqFilter = document.getElementById('freq-filter');
if(searchEl) searchEl.addEventListener('input', ()=>renderTable());
if(platformFilter) platformFilter.addEventListener('change', ()=>renderTable());
if(freqFilter) freqFilter.addEventListener('change', ()=>renderTable());

// update statistics
function updateStats(){
  const total = entries.length;
  const avgAge = total > 0 ? Math.round(entries.reduce((sum,e)=>sum+e.umur,0)/total) : 0;
  const freqCounts = {Harian:0,Mingguan:0,Bulanan:0};
  const gameCounts = {};
  entries.forEach(e=>{
    if(freqCounts[e.frekuensi]!==undefined) freqCounts[e.frekuensi]++;
    gameCounts[e.game] = (gameCounts[e.game]||0) + 1;
  });
  const mostFreq = Object.entries(freqCounts).sort((a,b)=>b[1]-a[1])[0]?.[0] || '-';
  const mostGame = Object.entries(gameCounts).sort((a,b)=>b[1]-a[1])[0]?.[0] || '-';
  document.getElementById('stat-total').textContent = total;
  document.getElementById('stat-freq').textContent = mostFreq;
  document.getElementById('stat-game').textContent = mostGame;
  document.getElementById('stat-age').textContent = avgAge;
}

// export CSV (filtered)
document.getElementById('btn-export')?.addEventListener('click', ()=>{
  const rows = [['nama','umur','platform','game','frekuensi','tanggal']];
  tbody.querySelectorAll('tr').forEach(tr=>{
    const cells = Array.from(tr.querySelectorAll('td')).slice(1,7).map(c=>c.textContent.trim());
    rows.push(cells);
  });
  const csv = rows.map(r=>r.map(c=>`"${String(c).replace(/"/g,'""')}"`).join(',')).join('\n');
  const blob = new Blob([csv],{type:'text/csv'});
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a'); a.href = url; a.download = 'peminat_game.csv'; document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
});
