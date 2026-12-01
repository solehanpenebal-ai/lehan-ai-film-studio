const APP_FIREBASE_CONFIG={apiKey:"AIzaSyC2KxvCqPPXrwMTOi6M_1VYpF7Qi8Iy_nY",authDomain:"lehan-ai-film-studio.firebaseapp.com",projectId:"lehan-ai-film-studio",storageBucket:"lehan-ai-film-studio.firebasestorage.app",messagingSenderId:"442277514697",appId:"1:442277514697:web:813bbbb2ff101d348eac18"};
const APP_ALLOWED_EMAIL="solehanpenebal@gmail.com";
const FIREBASE_CONFIG_KEY="lpp-lehan-firebase-config-v1"; // legacy companion setting key
let appAuthReady=false,appAuthStarted=false;
function getFirebaseAuth(){try{if(!window.firebase)return null;if(!firebase.apps.length)firebase.initializeApp(APP_FIREBASE_CONFIG);return firebase.auth();}catch(error){console.error("Firebase initialization failed",error);return null;}}
const AI_WORKER_URL_KEY="lpp-lehan-ai-worker-url-v1";
const KEY='lpp-lehan-film-studio-v01';
const PUTRI_TUJUH_BIBLE={setting:'Negeri Seri Bunga Tanjung, kerajaan Melayu legendaris di kawasan pesisir Dumai, Riau, pada masa lampau. Jangan menetapkan abad atau tahun tertentu jika tidak disebutkan dalam Master Storyline.',visualStyle:'Historical cinematic realism; cinematic 16:9; muted earthy historical cinema dengan palet warna dan color grading konsisten; detail realistis, pencahayaan sinematik yang sesuai waktu dan lokasi adegan.',languageRules:'Narasi menggunakan Bahasa Indonesia baku dengan nuansa Melayu Riau dan direkam terpisah untuk CapCut; suara narator belum ditentukan dan dipilih produser saat rekaman. Episode 1 adalah arsip dan tidak diubah. Untuk Episode 2 dan episode berikutnya, Google Flow menghasilkan hanya dialog persis dari karakter yang ditetapkan beserta ambience, SFX, dan Foley adegan sesuai cue; gunakan voice preset resmi dan lip-sync hanya pada karakter yang sedang berbicara. Jangan menghasilkan narasi, voice-over narator, subtitle, dialog improvisasi, atau BGM terpisah per klip. Narasi dengan suara pilihan produser dan satu master BGM berkesinambungan ditambahkan di CapCut; CapCut menangani penggantian audio yang gagal QC dan mixing akhir. Gunakan hanya dialog yang telah disetujui dan hindari slang modern.',continuity:'Master Character Sheet Revisi 02 adalah acuan resmi wajah, busana, aksesori, dan identitas seluruh karakter. Master Storyline menjadi acuan urutan dan kesinambungan cerita. Jangan mengubah identitas wajah, kostum, aksesori, arsitektur, lingkungan, atau color grading tanpa persetujuan produksi. Tampilkan hanya karakter yang ditetapkan tampil dalam klip; karakter narator atau pengisi suara tidak divisualisasikan kecuali storyboard secara eksplisit memerintahkannya.'};
function normalizeBible(p){const b=p.masterBible||{},d=/putri tujuh/i.test(p?.name||'')?PUTRI_TUJUH_BIBLE:{setting:'Setting belum ditentukan dalam Master Bible proyek.',visualStyle:'Cinematic 16:9; ikuti gaya visual proyek yang telah disetujui.',languageRules:'Gunakan bahasa dan aturan dialog yang ditetapkan dalam proyek; jangan menambahkan dialog yang tidak ditentukan.',continuity:'Pertahankan kontinuitas visual dan naratif yang telah disetujui.'};p.masterBible={setting:b.setting?.trim()||d.setting,visualStyle:b.visualStyle?.trim()||d.visualStyle,languageRules:b.languageRules?.trim()||d.languageRules,continuity:b.continuity?.trim()||d.continuity};return p.masterBible}
const isNarrator=c=>/narator|narrator/i.test(c?.name||'')||c?.id==='narator';
const $=s=>document.querySelector(s);
const uid=()=>Math.random().toString(36).slice(2,10);
const starter={projects:[{id:'putri-tujuh',workspaceType:'lpp',generationMode:'hybrid',name:'PUTRI TUJUH',description:'Legenda dari Dumai, Riau — proyek uji produksi LPP.',genre:'Legenda Melayu · Cinematic',createdAt:new Date().toISOString(),characters:[{id:'ratu',name:'Ratu Cik Sima',visual:'Perempuan dewasa; sanggul hitam; mahkota tinggi berhias emas; busana kerajaan marun bermotif emas.',voice:'Gacrux',rules:'Wajah, mahkota, sanggul, warna busana marun dan motif emas harus konsisten.'},{id:'pangeran',name:'Pangeran Empang Kuala',visual:'Busana kerajaan Melayu merah marun tua bersulam emas; penutup kepala dan aksesori mengikuti gambar referensi resmi; rambut hitam sebahu; kumis dan janggut tipis.',voice:'Alnilam',rules:'Pertahankan wajah, rambut hitam sebahu, kumis dan janggut tipis, busana marun tua bersulam emas, serta penutup kepala dan aksesori persis mengikuti Master Character Sheet Revisi 02. Kostum khusus episode hanya boleh berbeda jika disetujui dalam Master Storyline dan memiliki referensi kostum.'},{id:'narator',name:'Narator',visual:'Tidak tampil di layar. Narasi direkam terpisah dan ditambahkan di CapCut.',voice:'Belum ditentukan',rules:'Suara narator belum dipilih. Produser menentukan suara yang tersedia pada tahap rekaman narasi terpisah.'}],clips:[]}],activeProjectId:'putri-tujuh'};
let state=load();let editingProject=null,editingCharacter=null,editingClip=null,editingEpisodeId=null,activeView='dashboard',pendingCharacterImage='',selectedFolderEpisodeNumber=null;

/* Safe, one-time-style local migration: align Prince Empang Kuala metadata and
   only conflicting visual descriptions. Storyline, faces, references and other
   characters are intentionally untouched. */
function repairPrinceEmpangKualaLocalData(data){const report={changed:0,details:[]},canonical='Busana kebesaran kerajaan Melayu merah marun tua/burgundy dengan sulaman dan motif songket emas yang rapat dan mewah. Penutup kepala kerajaan berwarna emas dengan permata hijau di bagian depan, serta ikat pinggang lebar emas berornamen.';const wrong=v=>{const t=String(v||''),patterns=[/(?:busana|pakaian|kostum|jubah)[^.;]{0,120}(?:hijau|kehijauan|green|greenish|teal|hitam kehijauan)/gi,/(?:permata biru|ikat kepala songket merah marun)/gi,/(?:ikat kepala|destar|songket)\\s+(?:hijau|green)/gi];return patterns.some(re=>[...t.matchAll(re)].some(m=>!/(dilarang|jangan|tidak boleh|bukan|never|not)[^.;]{0,24}$/i.test(t.slice(Math.max(0,m.index-42),m.index))));};(data?.projects||[]).forEach(p=>(p.characters||[]).forEach(c=>{if(!isPrinceEmpang(c))return;if(wrong(c.costume)||!String(c.costume||'').trim()){c.costume=canonical;report.changed++;}const ep={...(c.episodeCostumes||{})};let epChanged=false;['1','2'].forEach(k=>{if(!String(ep[k]||'').trim()||wrong(ep[k])){ep[k]=canonical+' Pertahankan desain yang sama kecuali ada perubahan yang secara eksplisit disetujui dalam Master Storyline dan didukung referensi kostum resmi.';epChanged=true;}});if(epChanged){c.episodeCostumes=ep;report.changed++;}const visual=String(c.visual||'');if(wrong(visual)||!/(marun|burgundy|merah tua)/i.test(visual)){c.visual='Pangeran dari Kerajaan Lubuk Sarang Umai. Laki-laki Melayu dewasa dengan rambut hitam sebahu tersisir ke belakang, kumis tipis, janggut tipis, dan postur tegap berwibawa. Mengenakan busana kebesaran kerajaan merah marun tua/burgundy dengan sulaman dan motif songket emas yang rapat dan mewah. Penutup kepala kerajaan berwarna emas dengan permata hijau di bagian depan, serta ikat pinggang lebar emas berornamen dengan permata hijau. Wajah dan seluruh ciri fisik wajib mengikuti potret marun resmi; jangan mengubah identitas wajah.';report.changed++;}const rules=String(c.rules||'');if(wrong(rules)||!/(marun|burgundy|merah tua)/i.test(rules)){c.rules='HARD IDENTITY LOCK: wajah, bentuk wajah, mata, hidung, rahang, usia tampak, rambut hitam sebahu, kumis tipis, dan janggut tipis harus konsisten dengan potret marun resmi. HARD COSTUME LOCK: busana kerajaan merah marun tua/burgundy bersulam emas. HARD HEADWEAR LOCK: penutup kepala kerajaan emas dengan permata hijau di bagian depan dan ikat pinggang emas berornamen sesuai potret marun resmi. Jangan mengganti penutup kepala menjadi destar marun atau permata biru. Dilarang mengubah busana menjadi hijau, hitam kehijauan, atau teal. Jangan menambah/menghilangkan aksesori yang tidak didukung referensi.';report.changed++;}const accessories=String(c.accessories||'');if(wrong(accessories)){c.accessories='Penutup kepala kerajaan emas dengan permata hijau di bagian depan, ikat pinggang lebar emas berornamen dengan permata hijau, dan ornamen emas sebagaimana tampak pada potret marun resmi. Tepak sirih atau kotak hantaran hanya properti adegan bila ditetapkan storyboard.';report.changed++;}if(c.princeMaroonReferenceApproved!==true)c.princeMaroonReferenceApproved=false;}));return report;}
function repairPutriTujuhWorkflowBibleLocalData(data){let changed=0;(data?.projects||[]).forEach(p=>{if(!/putri tujuh/i.test(p.name||''))return;p.masterBible=p.masterBible||{};const language=String(p.masterBible.languageRules||'');const stale=/visual senyap tanpa audio|seluruh dialog karakter.*diproduksi terpisah di CapCut|jangan membuat suara.*Google Flow/i.test(language);if(stale){p.masterBible.languageRules=PUTRI_TUJUH_BIBLE.languageRules;changed++;}});return {changed};}
function repairJinHuluSungaiUmaiLocalData(data){let changed=0;const canonical=characterRecoveryProfile({name:'Jin Hulu Sungai Umai',voice:'Algenib'});const wrong=v=>/(cokelat tanah|brown|serban pertapa|tengkuluk pertapa|tongkat kayu|tasbih kayu|bukan jubah kerajaan hijau|dilarang.*mahkota)/i.test(String(v||''));(data?.projects||[]).forEach(p=>(p.characters||[]).forEach(c=>{if(!/jin hulu sungai umai/i.test(c.name||'')&&String(c.voice||'').toLowerCase()!=='algenib')return;['costume','accessories','visual','rules'].forEach(field=>{const value=String(c[field]||'');const expected=field==='costume'?/(hijau|green)/i.test(value)&&/emas|gold/i.test(value):field==='accessories'?/(mahkota|crown)/i.test(value):field==='visual'?/(hijau|green)/i.test(value)&&/(emas|gold)/i.test(value):/(jubah hijau|mahkota emas|khusus milik jin)/i.test(value);if(!value.trim()||wrong(value)||!expected){c[field]=field==='visual'?canonical.identity+' '+canonical.costume+' '+canonical.accessories:canonical[field];changed++;}});const ep={...(c.episodeCostumes||{})};['1','2'].forEach(k=>{if(!String(ep[k]||'').trim()||wrong(ep[k])||!(/hijau|green/i.test(ep[k])&&/emas|gold/i.test(ep[k]))){ep[k]=canonical.costume;changed++;}});c.episodeCostumes=ep;}));return {changed};}
function repairUtusanPangeranLocalData(data){
 let changed=0;
 const maroon='Busana kerajaan Melayu merah marun tua dengan sulaman dan motif songket emas, serta destar marun bermotif emas, sesuai Master Character Sheet Revisi 02.';
 const green='Busana kerajaan Melayu berwarna hijau untuk Episode 2, sesuai keputusan produksi yang telah disetujui. Pertahankan potongan, bahan, motif, dan aksesori hanya sesuai referensi visual resmi Episode 2; identitas wajah, rambut, dan postur tetap sama.';
 const wrongBase=v=>/(?:busana|pakaian|kostum|jubah)[^.;]{0,120}(?:hijau|kehijauan|green|teal)|(?:tanjak|destar|songket) hijau/i.test(String(v||''));
 const hasGreenEpisode2=v=>{const t=String(v||'');return /(?:busana|pakaian|kostum|jubah)[^.;]{0,120}(?:hijau|green)/i.test(t)&&!/(?:jangan|dilarang|bukan|tidak boleh)[^.;]{0,50}(?:hijau|green)/i.test(t);};
 const hasMaroon=v=>/(marun|burgundy|merah tua)/i.test(String(v||''));
 (data?.projects||[]).forEach(p=>(p.characters||[]).forEach(c=>{
  if(!/utusan pangeran/i.test(c.name||'')&&String(c.voice||'').toLowerCase()!=='rasalgethi')return;
  if(wrongBase(c.costume)||!String(c.costume||'').trim()){c.costume=maroon;changed++;}
  const ep={...(c.episodeCostumes||{})};
  if(!hasMaroon(ep['1'])||wrongBase(ep['1'])){ep['1']=maroon+' Gunakan khusus untuk Episode 1; jangan menerapkan warna ini ke Episode 2.';changed++;}
  if(!hasGreenEpisode2(ep['2'])){ep['2']=green;changed++;}
  c.episodeCostumes=ep;
  if(!String(c.visual||'').trim()){
   c.visual='Laki-laki Melayu dewasa dengan wajah tegas, rambut hitam sebahu, kumis dan janggut tipis. Busana Episode 1 marun tua bersulam emas; busana Episode 2 hijau sesuai referensi visual episode. Wajah, rambut, dan postur wajib mengikuti potret resmi Utusan Pangeran pada Master Character Sheet Revisi 02.';
   changed++;
  }
  const rules='HARD IDENTITY LOCK: wajah, rambut, kumis, janggut, usia tampak, dan postur mengikuti potret resmi Utusan Pangeran. COSTUME BY EPISODE: Episode 1 menggunakan busana kerajaan Melayu merah marun tua bersulam emas; Episode 2 menggunakan busana kerajaan Melayu hijau sesuai keputusan produksi dan referensi visual Episode 2. Jangan menukar warna antar-episode. Detail aksesori dan destar mengikuti referensi resmi masing-masing episode.';
  if(String(c.rules||'')!==rules){c.rules=rules;changed++;}
  if(!String(c.accessories||'').trim()){
   c.accessories='Aksesori dan destar mengikuti referensi visual resmi Utusan Pangeran untuk episode yang sedang diproduksi. Tepak sirih atau kotak hantaran hanya properti adegan penyerahan pinangan sesuai storyboard.';
   changed++;
  }
 }));
 return {changed};
}

const princeLocalRepair={changed:false,details:[]};
function encodeWorkspaceStorage(raw){return raw;}
function decodeWorkspaceStorage(value){if(!String(value||'').startsWith('LPPZ1:'))return value;const bin=atob(value.slice(6)),bytes=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)bytes[i]=bin.charCodeAt(i);if(bytes.length%4)throw new Error('Compressed workspace payload is incomplete');const view=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength),codes=[];for(let i=0;i<bytes.length;i+=4)codes.push(view.getUint32(i,true));if(!codes.length)return '';const dict=new Map();for(let i=0;i<65536;i++)dict.set(i,String.fromCharCode(i));let next=65536,prev=dict.get(codes[0]);if(prev===undefined)throw new Error('Invalid compressed workspace header');let out=prev;for(let i=1;i<codes.length;i++){const code=codes[i];let entry=dict.get(code);if(entry===undefined){if(code!==next)throw new Error('Invalid compressed workspace sequence');entry=prev+prev[0];}out+=entry;if(next<0x1fffff)dict.set(next++,prev+entry[0]);prev=entry;}return out;}
function load(){let data;try{data=JSON.parse(decodeWorkspaceStorage(localStorage.getItem(KEY)))||structuredClone(starter);}catch{return structuredClone(starter);}try{data.projects=(data.projects||[]).map(p=>({...p,workspaceType:p.workspaceType||(/putri tujuh/i.test(p.name||'')?'lpp':'creator'),generationMode:p.generationMode||'hybrid',masterBible:{setting:'',visualStyle:'',languageRules:'',continuity:'',...(p.masterBible||{})},characters:p.characters||[],clips:(p.clips||[]).map(c=>({...c,characterIds:c.characterIds||[],voiceCharacterIds:c.voiceCharacterIds||[]}))}));const princeRepair=repairPrinceEmpangKualaLocalData(data),envoyRepair=repairUtusanPangeranLocalData(data),jinRepair=repairJinHuluSungaiUmaiLocalData(data),workflowRepair=repairPutriTujuhWorkflowBibleLocalData(data);if(princeRepair.changed||envoyRepair.changed||jinRepair.changed||workflowRepair.changed){try{localStorage.setItem(KEY,encodeWorkspaceStorage(JSON.stringify(data)));}catch(err){console.warn('Character metadata migration could not be persisted; original project remains loaded in memory.',err);}}return data;}catch(err){console.warn('Project normalization skipped; preserving parsed project data.',err);return data;}}
function compactWorkspaceForStorage(source){const data=structuredClone(source);const strip=value=>{if(Array.isArray(value))return value.map(strip);if(value&&typeof value==='object'){Object.keys(value).forEach(k=>{value[k]=strip(value[k]);});return value;}return typeof value==='string'&&/^(?:data:image\/(?:png|jpeg|webp);base64,|blob:)/i.test(value)?'':value;};return strip(data);}
function save(nextState=state){let previous=null,serialized='';try{const compact=compactWorkspaceForStorage(nextState);serialized=JSON.stringify(compact);const stored=encodeWorkspaceStorage(serialized);try{localStorage.setItem(KEY,stored);return true}catch(firstError){if(firstError?.name!=='QuotaExceededError'&&firstError?.code!==22)throw firstError;previous=localStorage.getItem(KEY);localStorage.removeItem(KEY);try{localStorage.setItem(KEY,stored);return true}catch(retryError){if(previous!==null){try{localStorage.setItem(KEY,previous)}catch(restoreError){console.error('Workspace restore after quota retry failed:',restoreError)}}throw retryError}}}catch(err){window.LPP_LAST_SAVE_ERROR={name:err?.name||'Error',message:err?.message||String(err),code:err?.code||null,serializedBytes:serialized?new Blob([serialized]).size:0};console.warn('Workspace save failed:',err,window.LPP_LAST_SAVE_ERROR);toast('Penyimpanan gagal: '+window.LPP_LAST_SAVE_ERROR.name+' — '+window.LPP_LAST_SAVE_ERROR.message);return false}}
function project(){const p=state.projects.find(p=>p.id===state.activeProjectId)||state.projects[0];if(p)normalizeBible(p);return p}
function esc(s=''){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function toast(msg){const t=$('#toast');t.textContent=msg;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),2200)}
function setView(v){activeView=v;document.querySelectorAll('.nav-item').forEach(b=>b.classList.toggle('active',b.dataset.view===v));$('#crumbTitle').textContent=({dashboard:'Dashboard',projects:'Proyek Film',story:'Pengembangan Cerita',characters:'Master Character',storyboard:'Storyboard & Prompt',filmFolders:'Folder Proyek Film',companion:'Astra Companion',engines:'AI Engine',narrator:'Narrator Studio',references:'Master Reference Library'})[v];render();$('#sidebar').classList.remove('open')}
document.querySelectorAll('.nav-item').forEach(b=>b.addEventListener('click',()=>setView(b.dataset.view)));
$('#menuBtn').onclick=()=>$('#sidebar').classList.toggle('open');
function head(kicker,title,desc,action=''){return `<div class="page-head"><div><div class="eyebrow">${kicker}</div><h1>${title}</h1><p>${desc}</p></div>${action}</div>`}
function render(){if(!appAuthReady)return;const p=project();let html='';if(activeView==='dashboard')html=dashboard(p);if(activeView==='projects')html=projects();if(activeView==='filmFolders')html=filmFolders(p);if(activeView==='story')html=storyStudio(p);if(activeView==='characters')html=characters(p);if(activeView==='storyboard')html=storyboard(p);if(activeView==='companion')html=companionStudio(p);if(activeView==='engines')html=engines();if(activeView==='narrator'){window.LPPNarratorProject=p;html=window.LPPNarratorStudio.page(p);}if(activeView==='references')html=window.LPPReferenceLibrary.page(p);$('#app').innerHTML=html;bindDynamic();if(activeView==='references')window.LPPReferenceLibrary.render(p)}
function storageHealth(){const imageCount=state.projects.reduce((n,p)=>n+p.characters.reduce((m,c)=>m+['referenceImage','referenceFront','referenceSide','referenceFullBody'].filter(k=>typeof c[k]==='string'&&c[k]).length,0),0);let size='Tidak tersedia';try{size=(new Blob([localStorage.getItem(KEY)||'']).size/1024/1024).toFixed(2)+' MB'}catch{}return '<div class="panel" style="margin-top:18px"><div class="section-head" style="margin-top:0"><h3>Data & Backup Health</h3><small>Ringkasan lokal perangkat</small></div><div class="stats"><div class="stat"><span>Ukuran data lokal</span><strong>'+size+'</strong></div><div class="stat"><span>Referensi gambar</span><strong>'+imageCount+'</strong></div><div class="stat"><span>Proyek tersimpan</span><strong>'+state.projects.length+'</strong></div></div><p class="small-note">Ukuran ini adalah perkiraan data aplikasi pada localStorage, bukan kapasitas total browser. Backup semua tetap disarankan sebelum impor besar atau perubahan perangkat.</p></div>'}
function dashboard(p){const clips=p?.clips||[],chars=p?.characters||[];return `${head('LPP · PRODUCTION WORKSPACE','Studio produksi sinematik','Ruang kerja terpusat untuk mengembangkan cerita, menjaga kontinuitas karakter, dan menyiapkan produksi film AI.')}<section class="hero"><div><div class="eyebrow">CURRENT PROJECT · ${esc(p?.genre||'FILM PROJECT')}</div><h2>${esc(p?.name||'Belum ada proyek')}</h2><p>${esc(p?.description||'Mulai dengan membuat proyek film pertama Anda.')}</p><button class="btn btn-primary" data-go="storyboard">Buka ruang produksi →</button></div><div class="hero-mark">L</div></section><div class="stats"><div class="stat"><span>Proyek film</span><strong>${state.projects.length}</strong></div><div class="stat"><span>Karakter aktif</span><strong>${chars.length}</strong></div><div class="stat"><span>Klip storyboard</span><strong>${clips.length}</strong></div></div>${storageHealth()}<div class="section-head"><h3>Alur kerja produksi</h3><small>Versi MVP 0.1</small></div><div class="panel"><h3>Master Bible → Storyboard → Prompt → Rendering</h3><p>Susun identitas visual dan aturan karakter terlebih dahulu. Setelah storyboard siap, prompt dapat disalin ke mesin video AI pilihan. Integrasi rendering otomatis akan diaktifkan setelah kredensial provider disiapkan.</p><div class="card-actions"><button class="btn btn-outline" data-go="characters">Kelola karakter</button><button class="btn btn-outline" data-go="engines">Lihat AI engine</button></div></div><div class="section-head"><h3>Proyek terbaru</h3><button class="btn btn-outline btn-small" data-go="projects">Semua proyek</button></div>${state.projects.slice(0,3).map(projectCard).join('')||empty('Belum ada proyek','Buat proyek film pertama untuk memulai.')}<div class="section-head"><h3>Area Penghapusan</h3><small>Terpisah dari ruang kerja produksi</small></div><section class="panel"><p class="small-note">Penghapusan hanya tersedia di sini untuk mengurangi risiko salah tekan saat mengedit storyboard atau prompt. Setiap tindakan meminta konfirmasi yang menyebut nama proyek/klip. Penghapusan tidak dapat dibatalkan; buat backup terlebih dahulu.</p>${state.projects.map(pr=>'<details class="delete-center-item"><summary><b>'+esc(pr.name)+'</b> · '+pr.clips.length+' klip · '+pr.characters.length+' karakter</summary><div class="card-actions">'+(state.projects.length>1?'<button class="btn btn-outline btn-small danger" data-dashboard-delete-project="'+pr.id+'">Hapus proyek ini</button>':'<span class="small-note">Proyek terakhir tidak dapat dihapus.</span>')+'</div>'+(pr.clips.length?'<label>Pilih klip yang akan dihapus<select data-delete-clip-select="'+pr.id+'"><option value="">Pilih klip…</option>'+pr.clips.map(cl=>'<option value="'+cl.id+'">Episode '+(cl.episodeNumber||1)+' · Klip '+String(cl.number).padStart(2,'0')+' — '+esc(cl.title)+'</option>').join('')+'</select></label><button class="btn btn-outline btn-small danger" data-dashboard-delete-clip="'+pr.id+'">Hapus klip terpilih</button>':'<p class="small-note">Belum ada klip dalam proyek ini.</p>')+'</details>').join('')}</section>`}
function projectCard(p){return `<article class="project-card"><div class="meta">${p.workspaceType==='lpp'?'LPP STUDIO':'CREATOR STUDIO'} · ${p.generationMode==='hybrid'?'MANUAL + API-READY':'MANUAL FLOW'}</div><h3>📁 ${esc(p.name)}</h3><div class="meta">${esc(p.genre||'FILM PROJECT')}</div><p>${esc(p.description||'Belum ada deskripsi.')}</p><div class="meta">${p.characters.length} KARAKTER · ${p.clips.length} KLIP</div><div class="card-actions"><button class="btn btn-primary btn-small" data-open-project="${p.id}">Buka proyek</button><button class="btn btn-outline btn-small" data-edit-project="${p.id}">Ubah</button></div></article>`}
function projects(){return `${head('WORKSPACE','Proyek film','Setiap film memiliki Master Bible, karakter, storyboard, dan arsip produksi.',`<button class="btn btn-primary" id="newProject">＋ Proyek baru</button>`)}<div class="project-grid">${state.projects.map(projectCard).join('')||empty('Belum ada proyek','Tekan Proyek baru untuk membuat ruang kerja.')}</div>`}
function filmFolders(p){
 if(!p)return empty('Pilih proyek','Buka salah satu folder proyek terlebih dahulu.');
 const episodes=getProjectEpisodes(p).slice().sort((a,b)=>Number(b.number)-Number(a.number));
 const statusLabels={planning:'Perencanaan',story_approved:'Cerita disetujui',in_production:'Dalam produksi',completed:'Selesai',archived:'Arsip'};
 const cards=episodes.map(ep=>{
  const clips=(p.clips||[]).filter(c=>(Number(c.episodeNumber)||1)===Number(ep.number)).length;
  return '<button class="folder-card" data-open-episode-folder="'+Number(ep.number)+'"><span class="folder-icon">📁</span><span class="folder-copy"><b>Episode '+String(ep.number).padStart(2,'0')+' — '+esc(ep.title||('Episode '+ep.number))+'</b><small>'+clips+' klip · '+(statusLabels[ep.status]||'Perencanaan')+'</small></span><span class="folder-chevron">›</span></button>';
 }).join('');
 return `${head('DASHBOARD / PROYEK FILM','📁 '+esc(p.name),'Buka folder episode untuk mengakses seluruh prompt dan materi produksinya.',`<button class="btn btn-outline" data-go="projects">Semua proyek</button>`)}
 <div class="folder-project-summary panel"><div class="eyebrow">FOLDER PROYEK FILM</div><h2>${esc(p.name)}</h2><p>${esc(p.description||'Ruang kerja film dan arsip produksinya.')}</p><div class="meta">${p.characters.length} KARAKTER · ${p.clips.length} KLIP · ${episodes.length} EPISODE</div><div class="card-actions"><button class="btn btn-outline btn-small" data-go="characters">Master Character</button><button class="btn btn-outline btn-small" data-go="references">Master Reference Library</button><button class="btn btn-outline btn-small" data-go="story">Master Storyline</button></div></div>
 <div class="section-head"><h3>Folder Episode</h3><small>Episode terbaru ditampilkan paling atas</small></div><div class="folder-list">${cards||empty('Belum ada episode','Tambahkan episode melalui Master Storyline.')}</div>`;
}
function getProjectEpisodes(p){
 if(!Array.isArray(p.episodes)){
  const d=p.storyDevelopment||{},byNumber=new Map();
  (p.clips||[]).forEach(c=>{const n=Math.max(1,Number(c.episodeNumber)||1);if(!byNumber.has(n))byNumber.set(n,{id:'episode-'+n,number:n,title:c.episodeTitle||('Episode '+n),synopsis:'',masterStoryline:'',outline:'',status:'planning',notes:''});});
  if(!byNumber.has(1))byNumber.set(1,{id:'episode-1',number:1,title:'Episode 1',synopsis:'',masterStoryline:'',outline:'',status:'planning',notes:''});
  const first=byNumber.get(1);
  if(d.episodeNumber&&d.episodeTitle&&d.episodeNumber!==1&&!byNumber.has(Number(d.episodeNumber)))byNumber.set(Number(d.episodeNumber),{id:'episode-'+d.episodeNumber,number:Number(d.episodeNumber),title:d.episodeTitle,synopsis:'',masterStoryline:'',outline:'',status:'planning',notes:''});
  const active=byNumber.get(Number(d.episodeNumber)||1)||first;
  active.outline=d.episodeOutline||'';
  active.masterStoryline=d.episodeMasterStoryline||'';
  active.synopsis=d.episodeSynopsis||'';
  active.notes=d.episodeNotes||'';
  p.episodes=[...byNumber.values()].sort((x,y)=>x.number-y.number);
  save();
 }
 return p.episodes;
}
function storyStudio(p){
 if(!p)return empty('Pilih proyek','Buat atau pilih proyek terlebih dahulu.');
 const d=p.storyDevelopment||{},episodes=getProjectEpisodes(p);
 if(!episodes.some(x=>x.id===editingEpisodeId))editingEpisodeId=episodes[0]?.id||null;
 const active=episodes.find(x=>x.id===editingEpisodeId)||episodes[0];
 const cards=episodes.map(ep=>{
  const count=(p.clips||[]).filter(c=>(Number(c.episodeNumber)||1)===ep.number).length;
  const statusLabels={planning:'Perencanaan',story_approved:'Cerita disetujui',in_production:'Dalam produksi',completed:'Selesai',archived:'Arsip'};
  return '<article class="episode-card"><div><div class="meta">EPISODE '+String(ep.number).padStart(2,'0')+' · '+(statusLabels[ep.status]||'Perencanaan')+'</div><h3>'+esc(ep.title||('Episode '+ep.number))+'</h3><p>'+esc(ep.synopsis||'Sinopsis episode belum diisi.')+'</p><small>'+count+' klip storyboard</small></div><button class="btn btn-outline btn-small" data-edit-episode="'+esc(ep.id)+'">Kelola episode</button></article>';
 }).join('');
 return `${head('STORY DEVELOPMENT','Master Storyline & Episode Manager · '+esc(p.name),'Kelola cerita induk dan setiap episode dalam satu proyek. Setiap episode mempunyai storyline, outline, status, dan klipnya sendiri.')}
 <div class="panel"><div class="section-head" style="margin-top:0"><h3>Master Storyline proyek</h3><small>Canon cerita lintas episode</small></div>
 <label>Logline<textarea id="storyLogline" rows="2" maxlength="600" placeholder="Inti cerita dalam satu atau dua kalimat.">${esc(d.logline||'')}</textarea></label>
 <label>Sinopsis utama<textarea id="storySynopsis" rows="4" maxlength="5000" placeholder="Gambaran cerita dari awal hingga akhir.">${esc(d.synopsis||'')}</textarea></label>
 <div class="form-grid"><label>Konflik utama<textarea id="storyConflict" rows="3" maxlength="2000">${esc(d.conflict||'')}</textarea></label><label>Tema dan pesan cerita<textarea id="storyThemes" rows="3" maxlength="2000">${esc(d.themes||'')}</textarea></label></div>
 <label>Catatan canon global<textarea id="storyNotes" rows="3" maxlength="3000" placeholder="Fakta dan keputusan cerita yang berlaku lintas episode.">${esc(d.notes||'')}</textarea></label>
 <button class="btn btn-primary" id="saveStoryDevelopment">Simpan Master Storyline</button></div>
 <div class="section-head"><div><h3>Daftar episode</h3><small>${episodes.length} episode · ${p.clips.length} klip pada proyek ini</small></div><button class="btn btn-primary" id="newEpisode">＋ Tambah episode</button></div>
 <div class="episode-list">${cards}</div>
 <div class="panel episode-editor"><div class="section-head" style="margin-top:0"><h3>Editor episode ${active?String(active.number).padStart(2,'0'):'—'}</h3><small>Perubahan disimpan pada proyek ini</small></div>
 ${active?`<div class="form-grid"><label>Nomor episode<input id="episodeNumber" type="number" min="1" max="999" value="${active.number}"></label><label>Judul episode<input id="episodeTitle" maxlength="120" value="${esc(active.title||'')}"></label></div>
 <label>Status episode<select id="episodeStatus"><option value="planning" ${active.status==='planning'?'selected':''}>Perencanaan</option><option value="story_approved" ${active.status==='story_approved'?'selected':''}>Cerita disetujui</option><option value="in_production" ${active.status==='in_production'?'selected':''}>Dalam produksi</option><option value="completed" ${active.status==='completed'?'selected':''}>Selesai</option><option value="archived" ${active.status==='archived'?'selected':''}>Arsip</option></select></label>
 <label>Sinopsis episode<textarea id="episodeSynopsis" rows="3" maxlength="4000">${esc(active.synopsis||'')}</textarea></label>
 <label>Master Storyline episode<textarea id="episodeMasterStoryline" rows="6" maxlength="12000" placeholder="Urutan cerita episode ini sesuai canon proyek.">${esc(active.masterStoryline||'')}</textarea></label>
 <label>Outline adegan — satu adegan per baris<textarea id="episodeOutline" rows="7" maxlength="12000" placeholder="KLIP 01 — JUDUL ADEGAN\nKLIP 02 — JUDUL ADEGAN">${esc(active.outline||'')}</textarea></label>
 <label>Catatan produksi episode<textarea id="episodeNotes" rows="3" maxlength="3000">${esc(active.notes||'')}</textarea></label>
 <div class="card-actions"><button class="btn btn-primary" id="saveEpisode">Simpan episode</button><button class="btn btn-outline" id="sendEpisodeOutline">Muat outline ke Storyboard Director →</button></div>`:'<p class="small-note">Belum ada episode untuk diedit.</p>'}
 <p class="small-note">Mengubah status menjadi Arsip tidak menghapus episode atau klip. Nomor episode yang sudah dipakai klip tidak dapat diubah agar relasi storyboard tidak terputus.</p></div>
 <p class="small-note">Modul ini mengelola canon dan struktur episode. AI penulis otomatis dan sinkronisasi video eksternal belum terhubung.</p>`;
}function continuityAudit(p){
 const clips=p.clips||[],chars=p.characters||[],issues=[];
 chars.forEach(c=>{
  const missing=[];
  const voiceOnly=/^narator$/i.test(String(c.name||'').trim())||/charon/i.test(String(c.voice||''));
  if(!c.identity)missing.push('identitas/peran');
  if(!c.rules)missing.push('aturan kontinuitas');
  if(!voiceOnly){
   if(!c.face)missing.push('ciri wajah');
   if(!c.hair)missing.push('rambut/penutup kepala');
   if(!c.body)missing.push('postur/tubuh');
   if(!c.costume)missing.push('busana');
   if(!c.accessories)missing.push('aksesori');
   if(!c.episodeCostumes?.['1'])missing.push('deskripsi kostum Episode 1');
   if(!c.episodeCostumes?.['2'])missing.push('deskripsi kostum Episode 2');
   if(!(c.referenceFront||c.referenceImage))missing.push('referensi depan');
  }
  // Referensi samping dan seluruh tubuh bersifat rekomendasi, bukan syarat kelulusan audit.
  if(missing.length)issues.push({level:'warning',title:c.name,detail:'Belum lengkap: '+missing.join(', ')});
 });
 const keys=new Map();
 clips.forEach(c=>{
  const key=(c.episodeNumber||1)+'-'+c.number;
  if(keys.has(key))issues.push({level:'danger',title:'Nomor klip ganda',detail:'Episode '+(c.episodeNumber||1)+' memiliki lebih dari satu klip bernomor '+c.number+'.'});
  else keys.set(key,c.id);
  const selected=(c.characterIds||[]).map(id=>chars.find(x=>x.id===id)).filter(Boolean);
  const visual=String(c.visual||'');
  if(!visual.trim())issues.push({level:'warning',title:'Deskripsi visual kosong',detail:'Episode '+(c.episodeNumber||1)+' · Klip '+c.number+' — '+(c.title||'Tanpa judul')});
  if(selected.some(isNarrator))issues.push({level:'warning',title:'Narator terpilih sebagai karakter visual',detail:'Master Bible menetapkan narator sebagai suara, bukan tokoh layar. Hapus Narator dari daftar karakter yang tampil; pertahankan hanya pada voice mapping.'});
  (c.characterIds||[]).filter(id=>!chars.some(x=>x.id===id)).forEach(()=>issues.push({level:'danger',title:'Referensi karakter terputus',detail:'Episode '+(c.episodeNumber||1)+' · Klip '+c.number+' memuat ID karakter yang tidak ditemukan.'}));
  if(!selected.length){
   const named=chars.filter(ch=>!(/^narator$/i.test(String(ch.name||'').trim())||/charon/i.test(String(ch.voice||'')))&&ch.name&&visual.toLowerCase().includes(String(ch.name).toLowerCase()));
   const groupMention=/ketujuh putri|tujuh putri|ketujuh saudari/i.test(visual);
   if(named.length||groupMention){
    const who=named.map(x=>x.name);
    if(groupMention)who.push('kelompok tujuh putri');
    issues.push({level:'warning',title:'Periksa karakter layar',detail:'Episode '+(c.episodeNumber||1)+' · Klip '+c.number+' menyebut '+who.join(', ')+', tetapi belum memilih karakter yang tampil.'});
   }
  }
 });
 const danger=issues.filter(x=>x.level==='danger').length,warning=issues.filter(x=>x.level==='warning').length;
 const rows=issues.length?issues.map(x=>'<div class="audit-row"><span class="audit-level '+x.level+'">'+(x.level==='danger'?'PERLU DIBENAHI':'PERLU DICEK')+'</span><div><b>'+esc(x.title)+'</b><p>'+esc(x.detail)+'</p></div></div>').join(''):'<div class="empty"><strong>Belum ditemukan masalah pada pemeriksaan dasar.</strong>Ini bukan jaminan bahwa seluruh detail cerita dan visual sudah konsisten. Tetap periksa hasil render secara manual.</div>';
 return '<section class="panel continuity-audit"><div class="section-head" style="margin-top:0"><h3>Continuity Intelligence · Pemeriksaan dasar</h3><small>'+chars.length+' karakter · '+clips.length+' klip diperiksa</small></div><div class="audit-summary"><div><strong>'+danger+'</strong><span>Masalah prioritas</span></div><div><strong>'+warning+'</strong><span>Peringatan</span></div><div><strong>'+issues.length+'</strong><span>Total temuan</span></div></div><p class="small-note">Audit memeriksa data wajib dan struktur. Referensi samping/seluruh tubuh bersifat opsional; Narator tidak dikunci ke preset; suara dipilih pada tahap rekaman terpisah. Audit tidak dapat memastikan kemiripan wajah atau kontinuitas render Google Flow.</p><div class="audit-list">'+rows+'</div></section>';
}
function characterRecoveryProfile(c){
 const n=[c.name,c.id,c.characterName,c.title].filter(Boolean).join(' ').normalize('NFKD').replace(/[\\u0300-\\u036f]/g,'').toLowerCase();
 const v=String(c.voice||'').trim().toLowerCase();
 if(n.includes('ratu cik sima')||v==='gacrux')return {identity:'Ratu dan penguasa Kerajaan Seri Bunga Tanjung.',face:'Wajah perempuan Melayu dewasa, tegas, anggun, matang, dan berwibawa.',hair:'Rambut hitam disanggul besar dan rapi.',body:'Postur perempuan dewasa yang anggun, tegap, dan berwibawa.',costume:'Busana kerajaan Melayu berwarna marun tua dengan sulaman dan motif tradisional emas.',accessories:'Mahkota kerajaan tinggi berornamen bunga emas, anting, kalung, dan aksesori/perhiasan kerajaan berwarna emas.',rules:'Wajah, bentuk tubuh, usia tampak, rambut hitam bersanggul, mahkota tinggi berornamen emas, busana kerajaan marun bermotif emas, serta seluruh perhiasan harus konsisten dengan Master Character Sheet Revisi 02.'};
 if(n.includes('pangeran empang kuala')||String(c.voice||'').toLowerCase()==='alnilam')return {identity:'Pangeran dari Kerajaan Lubuk Sarang Umai.',face:'Wajah laki-laki Melayu dewasa mengikuti potret resmi Pangeran Empang Kuala. Pertahankan bentuk wajah, mata, hidung, rahang, kumis tipis, janggut tipis, dan usia tampak persis seperti referensi; jangan melakukan redesign atau mengganti identitas wajah.',hair:'Rambut hitam sebahu, sedikit bergelombang dan tersisir ke belakang; pertahankan panjang, garis rambut, dan bentuk alami sesuai potret marun resmi.',body:'Postur laki-laki Melayu dewasa yang tegap, gagah, dan berwibawa; proporsi tubuh mengikuti foto referensi resmi.',costume:'Busana kebesaran kerajaan Melayu berwarna merah marun tua/burgundy dengan sulaman dan motif songket emas yang rapat dan mewah, sesuai Master Character Sheet Revisi 02. Bukan hitam kehijauan atau hijau.',accessories:'Penutup kepala kerajaan berwarna emas dengan permata hijau di bagian depan, ikat pinggang lebar emas berornamen dengan permata hijau, serta cincin/ornamen emas sebagaimana tampak pada potret marun resmi. Tepak sirih/kotak hantaran hanya properti adegan bila ditetapkan storyboard.',rules:'HARD IDENTITY LOCK: wajah, bentuk wajah, mata, hidung, rahang, usia tampak, rambut hitam sebahu, kumis tipis, dan janggut tipis harus konsisten dengan potret resmi. HARD COSTUME LOCK: busana kerajaan merah marun tua/burgundy bersulam emas. HARD HEADWEAR LOCK: penutup kepala kerajaan emas dengan permata hijau di bagian depan, sesuai potret marun resmi; jangan menggantinya dengan penutup kepala yang berbeda dari potret marun resmi. Dilarang mengubah busana menjadi hijau, hitam kehijauan, teal, atau warna lain. Jangan menambah/menghilangkan aksesori yang tidak didukung referensi. Perubahan hanya boleh dilakukan jika disetujui secara eksplisit dan didukung Master Storyline serta referensi resmi.'};
 if(n.includes('mayang')||String(c.voice||'').toLowerCase()==='zephyr')return {identity:'Putri bungsu Ratu Cik Sima; perempuan Melayu muda yang anggun dan berparas cantik.',face:'Wajah perempuan Melayu muda dengan raut lembut dan anggun; pertahankan wajah persis sesuai gambar referensi Master Character Sheet Revisi 02.',hair:'Rambut hitam panjang yang ditata menjadi sanggul tradisional Melayu.',body:'Postur perempuan Melayu muda yang anggun, ramping, dan bersahaja.',costume:'Busana kerajaan Melayu berwarna kuning emas dengan motif sulaman tradisional yang rumit, kain songket panjang, dan selendang kuning emas.',accessories:'Hiasan rambut berbentuk bunga keemasan, anting emas, bros emas berhiaskan mutiara di bagian dada, serta ikat pinggang emas bermotif bunga.',rules:'Pertahankan wajah, rambut hitam panjang bersanggul, busana kuning emas, motif sulaman, kain songket, selendang, dan seluruh perhiasan sesuai Master Character Sheet Revisi 02.'};
 if(n.includes('utusan pangeran')||String(c.voice||'').toLowerCase()==='rasalgethi')return {identity:'Utusan kerajaan Pangeran Empang Kuala; wakil kerajaan yang membawa maksud pinangan kepada Kerajaan Seri Bunga Tanjung.',face:'Wajah laki-laki Melayu dewasa mengikuti potret bersih resmi Utusan Pangeran. Pertahankan bentuk wajah, mata, hidung, kumis, janggut, dan usia tampak tanpa redesign.',hair:'Rambut hitam sebahu; bentuk dan tata rambut mengikuti potret resmi.',body:'Postur laki-laki Melayu dewasa yang tegap dan berwibawa; proporsi tubuh mengikuti foto referensi.',costume:'Busana dasar Episode 1: kerajaan Melayu merah marun tua dengan sulaman dan motif songket emas. Episode 2 memiliki pengecualian kostum yang disetujui: hijau tua bersulam emas sesuai referensi visual Episode 2.',accessories:'Destar, kain samping songket, dan alas kaki tradisional mengikuti referensi visual untuk episode yang sedang diproduksi; jangan memaksakan warna destar lintas episode. Tepak sirih atau kotak hantaran hanya properti adegan sesuai storyboard.',rules:'HARD IDENTITY LOCK: wajah, bentuk wajah, usia tampak, rambut hitam sebahu, kumis, janggut, dan postur harus konsisten dengan potret bersih resmi. COSTUME BY EPISODE: Episode 1 marun tua bersulam emas; Episode 2 hijau tua bersulam emas. Jangan menukar kostum antar-episode. Properti hantaran bukan aksesori permanen.'};
 if(n.includes('jin hulu sungai umai')||String(c.voice||'').toLowerCase()==='algenib')return {identity:'Jin Hulu Sungai Umai, tokoh gaib penjaga kawasan Hulu Sungai Umai. Sifat, peran, dan hubungan dengan tokoh lain mengikuti Master Storyline PUTRI TUJUH.',face:'Wajah, bentuk kepala, sorot mata, usia tampak, dan seluruh ciri identitas wajib mengikuti potret resmi Jin Hulu Sungai Umai pada Master Character Sheet Revisi 02. Jangan membuat wajah baru atau meniru wajah Pangeran Empang Kuala.',hair:'Rambut hitam panjang terurai dan tersisir ke belakang, mengikuti bentuk, volume, dan garis rambut pada potret resmi Jin Hulu Sungai Umai. Jangan menambahkan serban atau penutup kepala yang tidak tampak pada referensi.',body:'Postur dan proporsi tubuh mengikuti potret resmi Jin Hulu Sungai Umai; pertahankan siluet gaib dan wibawa karakter secara konsisten.',costume:'Jubah kerajaan gaib berwarna hijau tua/hijau zamrud gelap dengan sulaman dan ornamen emas yang jelas, sesuai Master Character Sheet Revisi 02. Hijau adalah warna busana Jin Hulu Sungai Umai, bukan Pangeran Empang Kuala.',accessories:'Mahkota atau hiasan kepala emas sebagaimana tampak pada potret resmi, ornamen kerajaan emas, serta aura kabut mistis biru kehijauan di sekeliling karakter. Jangan menambah tongkat, tasbih, serban, atau properti lain yang tidak tampak pada referensi.',rules:'HARD IDENTITY LOCK: pertahankan wajah dan seluruh ciri fisik Jin Hulu Sungai Umai persis sesuai potret resmi Master Character Sheet Revisi 02. HARD COSTUME LOCK: jubah hijau tua bersulam emas dan mahkota emas harus konsisten. AURA LOCK: pertahankan aura kabut mistis biru kehijauan sesuai acuan. WARNA HIJAU INI KHUSUS MILIK JIN HULU SUNGAI UMAI; jangan memindahkan busana hijau kepada Pangeran Empang Kuala. Jangan mengganti jubah dengan busana pertapa cokelat, serban, atau properti yang tidak didukung referensi.'};
 if(n.includes('putri pertama')||String(c.voice||'').toLowerCase()==='kore')return {identity:'Putri pertama Ratu Cik Sima; salah seorang dari tujuh putri Kerajaan Seri Bunga Tanjung.',face:'Wajah mengikuti potret Putri Pertama pada Master Character Sheet Revisi 02; jangan mengubah identitas wajah.',hair:'Rambut hitam panjang disanggul tinggi dengan hiasan bunga keemasan.',body:'Postur perempuan Melayu muda yang anggun dan tegap.',costume:'Busana kerajaan Melayu berwarna biru tua dengan motif songket dan sulaman emas.',accessories:'Hiasan bunga keemasan pada sanggul, pending emas, bros bunga keemasan, anting emas, serta kain songket panjang.',rules:'Wajah, usia tampak, sanggul berhias bunga emas, busana biru tua, motif songket, pending, bros, anting, dan kain songket harus konsisten pada setiap adegan.'};
 if(n.includes('putri kedua')||String(c.voice||'').toLowerCase()==='sulafat')return {identity:'Putri kedua Ratu Cik Sima; salah seorang dari tujuh putri Kerajaan Seri Bunga Tanjung.',face:'Wajah mengikuti potret Putri Kedua pada Master Character Sheet Revisi 02; jangan mengubah identitas wajah.',hair:'Rambut hitam panjang disanggul tinggi dengan hiasan bunga keemasan.',body:'Postur perempuan Melayu muda yang anggun dan tegap.',costume:'Busana kerajaan Melayu berwarna ungu tua dengan motif songket dan sulaman emas, sesuai potret Putri Kedua pada Master Character Sheet Revisi 02.',accessories:'Hiasan bunga keemasan pada sanggul, anting emas, bros emas di bagian dada, pending emas, dan kain songket panjang sebagaimana referensi.',rules:'Pertahankan wajah, sanggul berhias bunga emas, busana ungu tua, motif songket, pending, bros, anting, dan kain songket secara konsisten sesuai referensi resmi Putri Kedua.'};
 if(n.includes('putri ketiga')||String(c.voice||'').toLowerCase()==='erinome')return {identity:'Putri ketiga Ratu Cik Sima; salah seorang dari tujuh putri Kerajaan Seri Bunga Tanjung.',face:'Wajah mengikuti potret Putri Ketiga pada Master Character Sheet Revisi 02; jangan mengubah identitas wajah.',hair:'Rambut hitam panjang disanggul tinggi dengan hiasan bunga keemasan.',body:'Postur perempuan Melayu muda yang anggun dan tegap.',costume:'Busana kerajaan Melayu berwarna merah marun dengan motif songket dan sulaman emas, mengikuti referensi tampak depan resmi Putri Ketiga.',accessories:'Hiasan bunga keemasan pada sanggul, anting emas, bros bunga keemasan, pending, dan kain songket panjang.',rules:'Pertahankan wajah, sanggul berhias bunga emas, busana merah marun, motif songket, pending, bros, anting, dan kain songket secara konsisten sesuai referensi resmi Putri Ketiga.'};
 if(n.includes('putri keempat')||String(c.voice||'').toLowerCase()==='aoede')return {identity:'Putri keempat Ratu Cik Sima; salah seorang dari tujuh putri Kerajaan Seri Bunga Tanjung.',face:'Wajah mengikuti potret Putri Keempat pada Master Character Sheet Revisi 02; jangan mengubah identitas wajah.',hair:'Rambut hitam panjang disanggul tinggi dengan hiasan bunga keemasan.',body:'Postur perempuan Melayu muda yang anggun dan tegap.',costume:'Busana kerajaan Melayu berwarna merah muda dengan motif songket dan sulaman emas.',accessories:'Hiasan bunga keemasan pada sanggul, anting emas, bros bunga keemasan, pending, dan kain songket panjang.',rules:'Pertahankan wajah, sanggul berhias bunga emas, busana merah muda, motif songket, pending, bros, anting, dan kain songket secara konsisten.'};
 if(n.includes('putri kelima')||String(c.voice||'').toLowerCase()==='laomedeia')return {identity:'Putri kelima Ratu Cik Sima; salah seorang dari tujuh putri Kerajaan Seri Bunga Tanjung.',face:'Wajah mengikuti potret Putri Kelima pada Master Character Sheet Revisi 02; jangan mengubah identitas wajah.',hair:'Rambut hitam panjang disanggul tinggi dengan hiasan bunga keemasan.',body:'Postur perempuan Melayu muda yang anggun dan tegap.',costume:'Busana kerajaan Melayu berwarna ungu muda atau lavender dengan motif songket dan sulaman emas.',accessories:'Hiasan bunga keemasan pada sanggul, anting emas, bros bunga keemasan, pending, dan kain songket panjang.',rules:'Pertahankan wajah, sanggul berhias bunga emas, busana lavender, motif songket, pending, bros, anting, dan kain songket secara konsisten.'};
 if(n.includes('putri keenam')||String(c.voice||'').toLowerCase()==='leda')return {identity:'Putri keenam Ratu Cik Sima; salah seorang dari tujuh putri Kerajaan Seri Bunga Tanjung.',face:'Wajah mengikuti potret Putri Keenam pada Master Character Sheet Revisi 02; jangan mengubah identitas wajah.',hair:'Rambut hitam panjang disanggul tinggi dengan hiasan bunga keemasan.',body:'Postur perempuan Melayu muda yang anggun dan tegap.',costume:'Busana kerajaan Melayu bernuansa cokelat keemasan dengan motif songket dan sulaman emas.',accessories:'Hiasan bunga keemasan pada sanggul, anting emas, bros bunga keemasan, pending, dan kain songket panjang.',rules:'Pertahankan wajah, sanggul berhias bunga emas, busana cokelat keemasan, motif songket, pending, bros, anting, dan kain songket secara konsisten.'};
  const source=[c.visual||'',c.rules||''].join(' ').replace(/\s+/g,' ').trim();
 const pick=(patterns)=>{const parts=source.split(/(?<=[.;])\\s+/);const found=parts.filter(part=>patterns.some(re=>re.test(part)));return found.join(' ').trim();};
 const generic={identity:c.name?String(c.name)+'.':''};
 const face=pick([/wajah|muka|raut|mata|hidung|bibir|kulit/i]);if(face)generic.face=face;
 const hair=pick([/rambut|sanggul|janggut|kumis|jambang/i]);if(hair)generic.hair=hair;
 const body=pick([/postur|tubuh|badan|tinggi|perawakan/i]);if(body)generic.body=body;
 const costume=pick([/busana|pakaian|kostum|jubah|baju|songket|kain|selendang/i]);if(costume)generic.costume=costume;
 const accessories=pick([/aksesori|aksesoris|mahkota|destar|ikat kepala|perhiasan|anting|kalung|keris|pending|bros/i]);if(accessories)generic.accessories=accessories;
 return generic;
}
function officialCharacterReferenceAudit(p){
 const canon=[
  {name:'Ratu Cik Sima',voice:'Gacrux',role:'Penguasa Kerajaan Seri Bunga Tanjung',costume:['marun','emas'],features:['mahkota','sanggul']},
  {name:'Pangeran Empang Kuala',voice:'Alnilam',role:'Pangeran Kerajaan Lubuk Sarang Umai',costume:['marun','emas'],features:['songket','ikat kepala','destar']},
  {name:'Utusan Pangeran',voice:'Rasalgethi',role:'Wakil Kerajaan Empang Kuala',costume:['marun','emas'],features:['songket','destar']},
  {name:'Jin Hulu Sungai Umai',voice:'Algenib',role:'Penjaga gaib Lubuk Sarang Umai',costume:['hijau','emas'],features:['mahkota','rambut panjang']},
  {name:'Putri Pertama',voice:'Kore',role:'Putri sulung',costume:['biru','emas'],features:['bunga emas','sanggul']},
  {name:'Putri Kedua',voice:'Sulafat',role:'Putri kedua',costume:['ungu','emas'],features:['bunga emas','sanggul']},
  {name:'Putri Ketiga',voice:'Erinome',role:'Putri ketiga',costume:['merah','emas'],features:['bunga emas','sanggul']},
  {name:'Putri Keempat',voice:'Aoede',role:'Putri keempat',costume:['merah muda','pink','emas'],features:['bunga emas','sanggul']},
  {name:'Putri Kelima',voice:'Laomedeia',role:'Putri kelima',costume:['ungu','emas'],features:['bunga emas','sanggul']},
  {name:'Putri Keenam',voice:'Leda',role:'Putri keenam',costume:['cokelat','emas'],features:['bunga emas','sanggul']},
  {name:'Mayang Sari',voice:'Zephyr',role:'Putri bungsu',costume:['kuning','emas'],features:['bunga emas','sanggul']},
  {name:'Narator',voice:'Charon',role:'Narator utama',costume:[],features:[]}
 ];
 const norm=v=>String(v||'').normalize('NFKD').replace(/[\\u0300-\\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
 const chars=p.characters||[],byName=new Map(chars.map(c=>[norm(c.name),c]));
 const rows=canon.map(ref=>{
  const c=byName.get(norm(ref.name))||chars.find(x=>norm(x.name).includes(norm(ref.name))||norm(ref.name).includes(norm(x.name)));
  if(!c)return {ref,status:'missing',detail:'Karakter resmi tidak ditemukan pada daftar proyek.'};
  const problems=[];
  if(norm(c.voice)!==norm(ref.voice))problems.push('Voice proyek: '+(c.voice||'belum diisi')+'; acuan: '+ref.voice);
  if(!c.identity)problems.push('Identitas/peran belum diisi');
  if(!c.rules)problems.push('Aturan kontinuitas belum diisi');
  const voiceOnly=ref.name==='Narator';
  if(!voiceOnly){
   if(!c.face)problems.push('Deskripsi wajah belum diisi');
   if(!c.costume)problems.push('Deskripsi busana belum diisi');
   if(!(c.referenceFront||c.referenceImage))problems.push('Referensi gambar depan belum terpasang');
   const costume=norm(c.costume+' '+c.visual);
   const colors=ref.costume.filter(x=>costume.includes(norm(x)));
   if(ref.costume.length&&!colors.length)problems.push('Warna busana acuan ('+ref.costume.join('/ ')+') belum terkonfirmasi dari teks proyek');
   const featureText=Object.values(c).filter(v=>typeof v==='string').join(' '); const features=ref.features.filter(x=>norm(featureText).includes(norm(x)));
   if(ref.features.length&&!features.length)problems.push('Ciri aksesori/rambut khas belum terkonfirmasi dari teks proyek');
  }
  return {ref,c,status:problems.length?'review':'ok',detail:problems.join('; ')||'Voice mapping dan kolom wajib cocok secara tekstual dengan acuan.'};
 });
 const ok=rows.filter(x=>x.status==='ok').length,review=rows.filter(x=>x.status==='review').length,missing=rows.filter(x=>x.status==='missing').length;
 const tr=rows.map(x=>'<tr><td><b>'+esc(x.ref.name)+'</b><br><small>Master voice: '+esc(x.ref.voice)+'</small></td><td>'+ (x.status==='ok'?'<span class="tag">Sesuai teks</span>':x.status==='missing'?'<span class="tag tag-danger">Tidak ditemukan</span>':'<span class="tag tag-warning">Perlu ditinjau</span>')+'</td><td>'+esc(x.detail)+'</td></tr>').join('');
 return '<section class="panel"><div class="section-head"><div><h3>Official Character Reference Validator</h3><p class="small-note">Pembanding tekstual terhadap Master Character Sheet Revisi 02. Pemeriksaan gambar/wajah secara visual belum dilakukan.</p></div></div><div class="stats"><div class="stat"><span>Sesuai teks</span><strong>'+ok+'/12</strong></div><div class="stat"><span>Perlu ditinjau</span><strong>'+review+'</strong></div><div class="stat"><span>Tidak ditemukan</span><strong>'+missing+'</strong></div></div><div style="overflow-x:auto"><table class="data-table"><thead><tr><th>Karakter / voice resmi</th><th>Status</th><th>Temuan</th></tr></thead><tbody>'+tr+'</tbody></table></div><p class="small-note">Status “Sesuai teks” bukan verifikasi kemiripan wajah. Warna/ciri yang tidak tertulis jelas ditandai untuk ditinjau, bukan otomatis dianggap salah. Validator tidak mengubah data karakter.</p></section>';
}
function normalizeStructuredCharacterProfiles(p){
 const chars=p?.characters||[];let changed=0;
 const voiceByName={'ratu cik sima':'Gacrux','pangeran empang kuala':'Alnilam','utusan pangeran':'Rasalgethi','jin hulu sungai umai':'Algenib','putri pertama':'Kore','putri kedua':'Sulafat','putri ketiga':'Erinome','putri keempat':'Aoede','putri kelima':'Laomedeia','putri keenam':'Leda','narator':'Belum ditentukan'};
 const same=(a,b)=>a&&b&&typeof a==='object'&&typeof b==='object'?JSON.stringify(a)===JSON.stringify(b):String(a??'').trim()===String(b??'').trim();
 const malformed=v=>{const t=String(v||'').trim();return !t||(/^(perempuan melayu muda|putri sulung|putri bungsu|laki-laki melayu dewasa|identitas:)/i.test(t)&&t.length>240)||/^(?:wajah|rambut|postur|busana|kostum):/i.test(t)&&t.length>350;};
 chars.forEach(c=>{
  const name=String(c.name||'').trim(),key=name.toLowerCase().replace(/\\s+/g,' ');
  const narrator=/^narator$/i.test(name)||String(c.voice||'').toLowerCase()==='charon';
  if(narrator){
   const n={identity:'Narator utama PUTRI TUJUH; berfungsi sebagai suara narasi, bukan tokoh visual.',face:'Tidak berlaku — Narator Charon tidak divisualisasikan sebagai karakter.',hair:'Tidak berlaku — Narator Charon tidak divisualisasikan sebagai karakter.',body:'Tidak berlaku — Narator Charon tidak divisualisasikan sebagai karakter.',costume:'Tidak berlaku — Narator Charon adalah karakter suara, bukan tokoh layar.',accessories:'Tidak berlaku — Narator Charon tidak memiliki properti visual.',visual:'Narasi Bahasa Indonesia baku dengan nuansa Melayu Riau. Suara Charon direkam dan ditambahkan terpisah di CapCut; Google Flow hanya menghasilkan visual senyap.',rules:'VOICE LOCK: gunakan Charon secara konsisten. Narator tidak tampil di layar kecuali secara eksplisit ditetapkan storyboard. Jangan memasukkan narasi, dialog, musik, ambience, SFX, Foley, atau lip-sync ke render visual Google Flow.',episodeCostumes:{'1':'Tidak berlaku — narator hanya suara.','2':'Tidak berlaku — narator hanya suara.'}};
   Object.entries(n).forEach(([k,v])=>{if(!same(c[k],v)){c[k]=v;changed++;}});
   return;
  }
  const profile=characterRecoveryProfile(c)||{};
  if(!profile.identity||!profile.costume)return;
  const fields=['identity','face','hair','body','costume','accessories'];
  const fieldValues={...profile};
  // Repair copied full-paragraph text only; preserve concise, already structured user-authored fields.
  const group=['face','hair','body','costume'];
  const vals=group.map(k=>String(c[k]||'').trim());
  const duplicate=vals.filter(Boolean).length>=3&&new Set(vals.filter(Boolean)).size<=2;
  fields.forEach(k=>{
   const current=String(c[k]||'').trim(),target=String(fieldValues[k]||'').trim();
   if(target&&(malformed(current)||duplicate&&group.includes(k)||(!current&&target))&&!same(current,target)){c[k]=target;changed++;}
  });
  const rules='HARD IDENTITY LOCK: wajah, bentuk wajah, usia tampak, rambut, dan proporsi tubuh wajib mengikuti potret resmi karakter pada Master Character Sheet Revisi 02. Jangan mengganti identitas wajah, membuat wajah baru, atau menyeragamkan wajah antarkarakter. HARD COSTUME LOCK: warna, potongan, bahan, lapisan, motif, dan aksesori mengikuti referensi resmi karakter; jangan menukar warna atau menambah/menghilangkan aksesori. Perubahan khusus episode hanya berlaku jika dinyatakan dalam Master Storyline yang disetujui dan didukung referensi kostum episode.';
  const currentRules=String(c.rules||'').trim();
  if(malformed(currentRules)||currentRules.length<90||/Episode 1 hijau|kostum Episode 1 hijau|busana hijau tua/i.test(currentRules)&&!/jin hulu sungai umai/i.test(name)){c.rules=profile.rules+' '+rules;changed++;}
  const visual=[c.identity,c.face,c.hair,c.body,c.costume,c.accessories].filter(Boolean).join(' ');
  if(malformed(c.visual)||String(c.visual||'').length<100||/laki-laki melayu dewasa/i.test(String(c.visual||''))&&/utusan pangeran/i.test(name)&&!/(kotak hantaran|destar)/i.test(c.visual)){c.visual=visual;changed++;}
  const ep={...(c.episodeCostumes||{})};
  ['1','2'].forEach(k=>{
   const t=String(ep[k]||'').trim();
   const colorConflict=/putri pertama/i.test(name)?/(ungu|merah muda|kuning)/i.test(t):
    /putri kedua/i.test(name)?/(biru tua|merah muda|kuning)/i.test(t):
    /putri ketiga/i.test(name)?/(hijau|biru tua|kuning)/i.test(t):
    /putri keempat/i.test(name)?/(ungu tua|biru tua|kuning)/i.test(t):
    /putri kelima/i.test(name)?/(biru tua|merah muda|kuning)/i.test(t):
    /putri keenam/i.test(name)?/(biru tua|merah muda|kuning)/i.test(t):
    /mayang/i.test(name)?/(biru tua|ungu tua|merah muda)/i.test(t):
    /pangeran empang kuala/i.test(name)?/(hijau tua|hitam kehijauan|teal)/i.test(t):
    /utusan pangeran/i.test(name)?(k==='1'?/(hijau|green|teal)/i.test(t):/(marun|burgundy|merah tua)/i.test(t)):
    /jin hulu sungai umai/i.test(name)?/(marun|burgundy|merah tua)/i.test(t):false;
   const duplicated= t.length>500 || /^(perempuan melayu muda|laki-laki melayu dewasa|sosok laki-laki gaib)/i.test(t);
   if(!t||colorConflict||duplicated){const episodeCostume=/utusan pangeran/i.test(name)&&k==='2'?'Busana kerajaan Melayu berwarna hijau untuk Episode 2, sesuai keputusan produksi dan referensi visual resmi episode.':profile.costume;ep[k]=episodeCostume+' Pertahankan desain dan detail sesuai referensi resmi untuk episode ini; jangan menukar warna antar-episode.';changed++;}
  });
  c.episodeCostumes=ep;
  if(!c.referenceFront&&c.referenceImage){c.referenceFront=c.referenceImage;changed++;}
  if(!c.referenceImage&&c.referenceFront){c.referenceImage=c.referenceFront;changed++;}
 });
 return changed;
}
function repairAllPutriTujuhCharacters(options={}){
 const silent=options===true||options.silent===true,force=options.force===true;
 const p=options.project||project();
 if(!p||!/putri tujuh/i.test(p.name||'')){if(!silent)toast('Pilih proyek PUTRI TUJUH terlebih dahulu.');return {changed:0,checked:0};}
 const chars=p.characters||[];
 if(!chars.length){if(!silent)toast('Belum ada data karakter untuk diperiksa.');return {changed:0,checked:0};}
 const voiceByName={'ratu cik sima':'Gacrux','pangeran empang kuala':'Alnilam','utusan pangeran':'Rasalgethi','jin hulu sungai umai':'Algenib','putri pertama':'Kore','putri kedua':'Sulafat','putri ketiga':'Erinome','putri keempat':'Aoede','putri kelima':'Laomedeia','putri keenam':'Leda','mayang sari':'Zephyr','narator':'Charon'};
 const expectedColorByName={
  'ratu cik sima':/(marun|burgundy|merah tua)/i,
  'pangeran empang kuala':/(marun|burgundy|merah tua)/i,
  'utusan pangeran':/(marun|burgundy|merah tua)/i,
  'jin hulu sungai umai':/(hijau|zamrud)/i,
  'putri pertama':/biru/i,
  'putri kedua':/ungu/i,
  'putri ketiga':/merah/i,
  'putri keempat':/(merah muda|pink)/i,
  'putri kelima':/(lavender|ungu muda|ungu)/i,
  'putri keenam':/(cokelat|keemasan)/i,
  'mayang sari':/(kuning|emas)/i
 };
 const same=(a,b)=>String(a??'').trim()===String(b??'').trim();
 const duplicateText=v=>{
  const t=String(v||'').trim();
  if(!t)return true;
  const labels=(t.match(/(?:Identitas|Wajah|Rambut|Postur|Busana|Aksesori)\s*:/gi)||[]).length;
  return labels>1||t.length>700;
 };
 const snapshot=structuredClone(p);
 let changed=0,checked=0,imagesPreserved=0,skipped=[];
 const set=(obj,key,value)=>{if(value!=null&&!same(obj[key],value)){obj[key]=value;changed++;}};
 chars.forEach(c=>{
  checked++;
  const storedName=String(c.name||c.characterName||c.title||'').trim();
  const voiceStored=String(c.voice||'').trim();
  const reverseVoice=Object.entries(voiceByName).find(([,v])=>v.toLowerCase()===voiceStored.toLowerCase())?.[0]||'';
  const name=storedName||reverseVoice.replace(/\b\w/g,ch=>ch.toUpperCase());
  const key=(storedName+' '+reverseVoice).toLowerCase().replace(/\s+/g,' ').trim();
  const voice=voiceByName[storedName.toLowerCase()]||voiceByName[reverseVoice];
  if(voice)set(c,'voice',voice);
  const narrator=/\\bnarator\\b/i.test(key)||voiceStored.toLowerCase()==='charon';
  if(narrator){
   const fields={
    identity:'Narator utama PUTRI TUJUH; berfungsi sebagai suara narasi, bukan tokoh visual.',
    face:'Tidak berlaku — Narator Charon tidak divisualisasikan sebagai karakter.',
    hair:'Tidak berlaku — Narator Charon tidak divisualisasikan sebagai karakter.',
    body:'Tidak berlaku — Narator Charon bukan tokoh layar.',
    costume:'Tidak berlaku — Narator Charon adalah karakter suara.',
    accessories:'Tidak berlaku — Narator Charon tidak memiliki properti visual.',
    visual:'Narasi Bahasa Indonesia baku dengan nuansa Melayu Riau. Suara Charon direkam terpisah dan ditambahkan di CapCut; Google Flow hanya menghasilkan visual senyap.',
    rules:'VOICE LOCK: gunakan Charon secara konsisten. Narator tidak ditampilkan kecuali ditentukan storyboard. Google Flow menghasilkan visual senyap tanpa narasi, dialog, musik, ambience, SFX, Foley, atau lip-sync.',
    episodeCostumes:{'1':'Tidak berlaku — narator hanya suara.','2':'Tidak berlaku — narator hanya suara.'}
   };
   Object.entries(fields).forEach(([k,v])=>set(c,k,v));
   return;
  }
  const profile=characterRecoveryProfile({...c,name:storedName||name,characterName:storedName||name,voice:voiceStored||voice})||{};
  const required=['identity','face','hair','body','costume','accessories','rules'];
  const missing=required.filter(k=>!String(profile[k]||'').trim());
  if(missing.length){
   skipped.push((name||'(nama kosong)')+' ['+missing.join(', ')+']');
   return;
  }
  // The named Master Character Sheet profile is authoritative for the six structured fields.
  // Replacing each field, rather than appending to it, removes cross-field paragraph duplication.
  ['identity','face','hair','body','costume','accessories'].forEach(k=>set(c,k,profile[k]));
  const visual=[
   'Identitas: '+profile.identity,
   'Wajah: '+profile.face,
   'Rambut: '+profile.hair,
   'Postur: '+profile.body,
   'Busana: '+profile.costume,
   'Aksesori: '+profile.accessories
  ].join(' ');
  set(c,'visual',visual);
  const rules=[
   profile.rules,
   'HARD IDENTITY LOCK: pertahankan wajah, usia tampak, rambut, dan proporsi tubuh sesuai potret resmi karakter. Jangan membuat wajah baru, menukar identitas, atau melakukan redesign.',
   'HARD COSTUME LOCK: pertahankan warna, potongan, bahan, lapisan, motif, dan aksesori sesuai referensi resmi karakter. Jangan menukar warna atau menambah/menghilangkan detail. Perubahan khusus episode hanya berlaku jika ditetapkan dalam Master Storyline yang disetujui dan didukung referensi kostum yang disetujui.'
  ].join(' ');
  set(c,'rules',rules);
  const ep={...(c.episodeCostumes||{})};
  const expectedForEpisode=k=>/utusan pangeran/i.test(key)?(k==='1'?/(marun|burgundy|merah tua)/i:/(hijau|green)/i):(Object.entries(expectedColorByName).find(([officialName])=>key.includes(officialName))?.[1]||/.*/);
  ['1','2'].forEach(k=>{
   const currentText=String(ep[k]||'').trim();
   const hasExpectedColor=expectedForEpisode(k).test(currentText);
   if(duplicateText(currentText)||!hasExpectedColor||(/pangeran empang kuala/i.test(key)&&/(permata biru|ikat kepala songket merah marun)/i.test(currentText))){
    const episodeCostume=/utusan pangeran/i.test(key)&&k==='2'?'Busana kerajaan Melayu berwarna hijau untuk Episode 2, sesuai keputusan produksi dan referensi visual resmi episode.':profile.costume;ep[k]=episodeCostume+' Pertahankan warna, potongan, motif, dan aksesori sesuai referensi resmi Episode '+k+'. Jangan menukar warna antar-episode.';
    changed++;
   }
  });
  if(!same(JSON.stringify(c.episodeCostumes||{}),JSON.stringify(ep))){c.episodeCostumes=ep;changed++;}
  // Reference image payloads and IDs are deliberately never rewritten or deleted.
  if(!c.referenceFront&&c.referenceImage){c.referenceFront=c.referenceImage;changed++;}
  if(!c.referenceImage&&c.referenceFront){c.referenceImage=c.referenceFront;changed++;}
  if(c.referenceFront||c.referenceImage)imagesPreserved++;
 });
 p.characterProfileStandardVersion=5;
 if(options.persist!==false&&!save()){
  Object.assign(p,snapshot);
  if(!silent){const e=window.LPP_LAST_SAVE_ERROR;toast(e?'Gagal menyimpan: '+e.name+' — '+e.message:'Gagal menyimpan perubahan. Data sebelumnya dipulihkan.');}
  return {changed:0,checked,imagesPreserved,skipped};
 }
 if(!silent){render();toast('Perbaikan selesai: '+checked+' profil diperiksa; '+changed+' perubahan struktur. Gambar referensi, ID karakter, voice mapping resmi, dan storyboard dipertahankan.'+(skipped.length?' Profil yang belum memiliki acuan: '+skipped.join(', '):''));}
 return {changed,checked,imagesPreserved,skipped};
}

// Character profile repair is user-triggered from Master Character; never rewrite profiles automatically during startup.
function characters(p){if(!p)return empty('Pilih proyek','Buat atau pilih proyek terlebih dahulu.');return `${head('PRODUCTION BIBLE',`Master Character · ${esc(p.name)}`,'Catat identitas visual, voice mapping, dan aturan kontinuitas untuk setiap karakter.',`<button class="btn btn-primary" id="newCharacter">＋ Tambah karakter</button>`)}<section class="panel" style="border:1px solid var(--accent);"><h3>Perapian seluruh karakter</h3><p>Seragamkan struktur identitas, wajah, rambut, postur, busana, aksesori, deskripsi visual, dan aturan kontinuitas seluruh karakter berdasarkan profil resmi Master Character Sheet Revisi 02. Perapian memperbaiki pengulangan dan uraian yang salah format; gambar serta referensi tersimpan dipertahankan. Kostum episode hanya dikoreksi bila kosong, berulang, terlalu panjang, atau bertentangan dengan warna acuan.</p><div class="card-actions"><button class="btn btn-outline" id="relinkCharacterReferences">Hubungkan ulang gambar dari pustaka</button><button class="btn btn-primary" id="repairAllCharacters">Rapikan struktur & perbaiki semua karakter</button></div></section><div class="panel"><h3>Aturan kontinuitas</h3><p>Gunakan deskripsi dan referensi yang sama pada setiap klip. Catat perubahan kostum atau kondisi karakter sebagai pengecualian yang disengaja, bukan perubahan tidak sengaja.</p></div>${continuityAudit(p)}${officialCharacterReferenceAudit(p)}${(()=>{const chars=p.characters||[],clips=p.clips||[];const rows=chars.filter(ch=>!isNarrator(ch)).map(ch=>{const hits=clips.filter(cl=>(cl.characterIds||[]).includes(ch.id)||(cl.voiceCharacterIds||[]).includes(ch.id)||new RegExp((ch.name||'').replace(/[.*+?^${}()|[\\]\\\\]/g,'\\\\$&'),'i').test([cl.title,cl.visual,cl.dialogue].join(' ')));const ep2=!!(ch.episodeCostumes?.['2']);const front=!!(ch.referenceFront||ch.referenceImage);return '<tr><td>'+esc(ch.name)+'</td><td>'+hits.length+'</td><td>'+(front?'Tersedia':'Belum ada')+'</td><td>'+(ep2?'Terisi':'Belum diisi')+'</td></tr>';}).join('');const total=chars.filter(ch=>!isNarrator(ch)).length;const linked=chars.filter(ch=>!isNarrator(ch)&&clips.some(cl=>(cl.characterIds||[]).includes(ch.id)||(cl.voiceCharacterIds||[]).includes(ch.id)||[cl.title,cl.visual,cl.dialogue].join(' ').toLowerCase().includes((ch.name||'').toLowerCase()))).length;return '<section class="panel"><h3>Audit Klip & Referensi — Semua Karakter</h3><p class="small-note">Pemeriksaan pemetaan karakter pada seluruh episode. Audit ini membaca penetapan karakter, voice mapping, dan penyebutan nama dalam judul/deskripsi klip; tidak mengubah data maupun menilai gambar hasil render.</p><div class="stats"><div class="stat"><span>Karakter visual</span><strong>'+total+'</strong></div><div class="stat"><span>Karakter terhubung ke klip</span><strong>'+linked+'</strong></div><div class="stat"><span>Total klip proyek</span><strong>'+clips.length+'</strong></div></div><div style="overflow-x:auto"><table class="data-table"><thead><tr><th>Karakter</th><th>Klip terkait</th><th>Referensi depan</th><th>Kostum Episode 2</th></tr></thead><tbody>'+rows+'</tbody></table></div><p class="small-note">Jumlah klip terkait dihitung dari karakter yang dipilih, voice mapping, atau penyebutan nama. Pastikan setiap kostum Episode 2 mengikuti Master Storyline dan referensi resmi; warna busana tidak boleh diganti otomatis.</p></section>';})()}<div class="character-grid">${p.characters.map(c=>`<article class="character-card">${(c.referenceImage||c.referenceFront)?`<img class="character-reference-image" src="${c.referenceImage||c.referenceFront}" alt="Referensi ${esc(c.name)}" loading="lazy" decoding="async">`:`<div class="character-reference-placeholder">NO REFERENCE IMAGE</div>`}<div class="meta">CHARACTER REFERENCE</div><h3>${esc(c.name)}</h3><p><b>Identitas:</b> ${esc(c.identity||'Belum diisi')}<br><b>Wajah:</b> ${esc(c.face||'Belum diisi')}<br><b>Rambut:</b> ${esc(c.hair||'Belum diisi')}<br><b>Postur:</b> ${esc(c.body||'Belum diisi')}<br><b>Busana:</b> ${esc(c.costume||'Belum diisi')}<br><b>Kostum Episode 1:</b> ${esc(c.episodeCostumes?.['1']||'Belum diisi')}<br><b>Kostum Episode 2:</b> ${esc(c.episodeCostumes?.['2']||'Belum diisi')}<br><b>Aksesori:</b> ${esc(c.accessories||'Belum diisi')}</p><div class="tag">VOICE · ${esc(c.voice||'Belum ditentukan')} · REFERENCES ${(c.referenceFront||c.referenceImage?1:0)+(c.referenceSide?1:0)+(c.referenceFullBody?1:0)}/3</div><p><b>Referensi visual:</b> Depan ${c.referenceFront||c.referenceImage?'tersedia':'belum ada'} · Samping ${c.referenceSide?'tersedia':'belum ada'} · Seluruh tubuh ${c.referenceFullBody?'tersedia':'belum ada'}.</p><p><b>Referensi kostum:</b> Episode 1 ${c.episodeCostumeReferences?.['1']?'tersedia':'belum ada'} · Episode 2 ${c.episodeCostumeReferences?.['2']?'tersedia':'belum ada'}.</p><details class="character-extra"><summary>Deskripsi visual lengkap</summary><p>${esc(c.visual||'Belum ada deskripsi visual.')}</p></details><details class="character-extra"><summary>Aturan kontinuitas</summary><p>${esc(c.rules||'Belum ditentukan')}</p></details><div class="card-actions">${c.referenceImage?`<button class="btn btn-outline btn-small" data-download-character="${c.id}">Unduh depan</button>`:""}${c.referenceSide?`<button class="btn btn-outline btn-small" data-download-character-side="${c.id}">Unduh samping</button>`:""}${c.referenceFullBody?`<button class="btn btn-outline btn-small" data-download-character-full="${c.id}">Unduh seluruh tubuh</button>`:""}${`<button class="btn btn-outline btn-small" data-recover-character="${c.id}">Pulihkan kolom</button>`}<button class="btn btn-outline btn-small" data-edit-character="${c.id}">Ubah</button><button class="btn btn-outline btn-small danger" data-delete-character="${c.id}">Hapus</button></div></article>`).join('')||empty('Belum ada karakter','Tambahkan karakter utama beserta deskripsi visual dan suaranya.')}</div>`}
function promptQualityAudit(c,p){
 const chars=p.characters||[],issues=[],selected=(c.characterIds||[]).map(id=>chars.find(x=>x.id===id)).filter(Boolean),voices=(c.voiceCharacterIds||[]).map(id=>chars.find(x=>x.id===id)).filter(Boolean);
 const label='Episode '+(c.episodeNumber||1)+' · Klip '+c.number+' — '+(c.title||'Tanpa judul');
 const expectedVoice={'ratu cik sima':'Gacrux','pangeran empang kuala':'Alnilam','utusan pangeran':'Rasalgethi'};
 voices.forEach(v=>{const expected=expectedVoice[String(v.name||'').trim().toLowerCase()];if(expected&&String(v.voice||'').trim().toLowerCase()!==expected.toLowerCase())issues.push({level:'danger',title:'Voice preset tidak sesuai untuk '+v.name,detail:'Master Voice Mapping menetapkan '+expected+', tetapi Master Character saat ini berisi '+(v.voice||'belum ditentukan')+'.'});});
 if((c.dialogue||'').trim()&&voices.length!==1)issues.push({level:'danger',title:'Jumlah pembicara tidak valid',detail:'Setiap klip dialog Episode 2 harus memiliki tepat satu pembicara dan satu voice preset.'});
 if(!(c.narration||'').trim())issues.push({level:'warning',title:'Narasi terpisah belum tersedia',detail:'Isi narasi klip belum ada. Narasi dibuat terpisah dari Google Flow; jangan mengisi voice preset narator pada tahap ini.'});
 if(String(c.narrationVoice||'').trim())issues.push({level:'danger',title:'Voice narator sudah dikunci terlalu dini',detail:'Suara narator harus tetap belum ditentukan sampai produser memilihnya saat rekaman CapCut.'});
 const requirements=Array.isArray(c.referenceRequirements)?c.referenceRequirements:[];
 if(!requirements.length)issues.push({level:'danger',title:'Pemetaan referensi visual klip kosong',detail:'Tambahkan referenceRequirements untuk setiap karakter, lokasi, properti, dan lingkungan penting yang terlihat.'});
 const unverified=requirements.filter(r=>r.status!=='approved'&&r.status!=='Disetujui sebagai acuan');
 if(unverified.length)issues.push({level:'warning',title:'Referensi visual belum diverifikasi ('+unverified.length+')',detail:unverified.map(r=>r.title).join('; ')+'. Periksa gambar aktual di Master Reference Library dan setujui hanya setelah identitas serta isi gambar cocok.'});
 if((c.dialogue||'').trim()&&!voices.length)issues.push({level:'warning',title:'Dialog belum memiliki voice mapping',detail:'Dialog sudah diisi, tetapi belum ada karakter/suara yang dipilih pada voice mapping.'});
 const nonNarratorVoices=voices.filter(x=>!isNarrator(x));
 if(!(c.dialogue||'').trim()&&nonNarratorVoices.length)issues.push({level:'warning',title:'Voice mapping karakter tanpa dialog tertulis',detail:'Voice mapping memuat '+nonNarratorVoices.map(x=>x.name).join(', ')+', tetapi kolom dialog masih kosong. Jika karakter memang harus berbicara, masukkan dialognya; jika tidak, hapus karakter tersebut dari voice mapping.'});
 (c.voiceCharacterIds||[]).filter(id=>!chars.some(x=>x.id===id)).forEach(()=>issues.push({level:'danger',title:'Voice mapping terputus',detail:'Ada ID suara yang tidak lagi cocok dengan Master Character.'}));
 selected.filter(x=>!isNarrator(x)).forEach(x=>{const missing=[];if(!x.face)missing.push('ciri wajah');if(!x.costume)missing.push('busana');if(!(x.referenceFront||x.referenceImage))missing.push('referensi depan');if(missing.length)issues.push({level:'warning',title:'Referensi '+x.name+' belum lengkap',detail:'Belum tersedia: '+missing.join(', ')+'. Referensi samping dan seluruh tubuh bersifat opsional.'});});
 const textToCheck=[c.visual,c.lighting,c.shot,c.motion].filter(Boolean).join(' ').toLowerCase();
 const has=(re)=>re.test(textToCheck);
 if(/\b(asphalt|aspal|trotoar|sidewalk|tiang listrik|kabel listrik|lampu jalan|pagar besi|beton|concrete|kendaraan|mobil|motor|marka jalan|jembatan modern|perahu motor)\b/i.test(textToCheck))issues.push({level:'danger',title:'Indikasi unsur lingkungan modern',detail:'Storyboard menyebut unsur yang berpotensi tidak sesuai latar Melayu masa lampau. Pastikan unsur tersebut memang disengaja; prompt menolak infrastruktur modern kecuali secara eksplisit menjadi bagian cerita.'});
 if(/sungai|lubuk|perairan/i.test(textToCheck)&&!/tepi|tepian|vegetasi|pepohonan|hutan|jalur tanah|tanah alami|aliran|air/i.test(textToCheck))issues.push({level:'warning',title:'Detail lingkungan perairan belum cukup',detail:'Tambahkan ciri visual yang benar-benar ditetapkan untuk lokasi: bentuk tepian, vegetasi, jalur akses atau karakter aliran. Jangan mengarang detail geografis spesifik.'});
 const prince=selected.find(x=>String(x.name||'').toLowerCase().includes('pangeran empang kuala')||String(x.voice||'').toLowerCase()==='alnilam');
 const episode=Number(c.episodeNumber)||1;
 if(prince){
  if(!episodeCostumeFor(prince,episode))issues.push({level:'warning',title:'Kostum episode belum ditetapkan',detail:'Tetapkan kostum Pangeran berdasarkan Master Storyline dan referensi yang disetujui. Warna tidak boleh diasumsikan otomatis.'});
  if(/dilarang\s+(?:menggunakan|memakai)[^.!?]{0,180}(?:busana|pakaian|kostum)[^.!?]*(?:marun|merah tua|hijau|green|burgundy)/i.test(String(c.visual||'')))issues.push({level:'danger',title:'Kalimat larangan kostum lama masih ada di storyboard',detail:'Prompt hasil salinan membersihkan frasa larangan yang kontradiktif. Tinjau storyboard sumber manual agar catatan produksi juga rapi.'});
 }
 const colorWords=t=>[...String(t||'').toLowerCase().matchAll(/marun|merah|hijau|biru|ungu|kuning|cokelat|emas|pink|merah muda|lavender/g)].map(m=>m[0]);
 selected.filter(x=>!isNarrator(x)).forEach(character=>{
  const epText=episodeCostumeFor(character,episode),baseText=String(character.costume||'').trim();
  const baseColors=colorWords(baseText),episodeColors=colorWords(epText);
  const hasDistinctCostume=!!epText&&episodeColors.some(color=>!baseColors.includes(color));
  if(hasDistinctCostume&&!isApprovedEpisodeCostumeOverride(character,episode)&&!episodeCostumeReferenceFor(character,episode))issues.push({level:'warning',title:'Referensi kostum khusus '+character.name+' · Episode '+episode+' belum tersimpan',detail:'Deskripsi episode berbeda warna dari busana dasar Master Character. Jika perubahan ini disetujui, unggah gambar kostum episode; jika tidak, samakan deskripsi dengan referensi dasar.'});
 });
 if(has(/\b(siang|pagi|fajar|matahari|daylight|sunlit)\b/)&&has(/\b(malam|tengah malam|nighttime|moonlit|gelap gulita)\b/))issues.push({level:'warning',title:'Kemungkinan konflik waktu',detail:'Arahan memuat petunjuk siang/pagi sekaligus malam. Pastikan ini memang transisi yang disengaja.'});
 if(has(/\b(dalam ruangan|interior|di dalam|indoor)\b/)&&has(/\b(luar ruangan|eksterior|di luar|outdoor)\b/))issues.push({level:'warning',title:'Kemungkinan konflik lokasi',detail:'Arahan memuat interior sekaligus eksterior. Perjelas apakah adegan berpindah lokasi atau hanya satu ruang.'});
 const rows=issues.length?issues.map(x=>'<div class="audit-row"><span class="audit-level '+x.level+'">'+(x.level==='danger'?'PRIORITAS':'PERIKSA')+'</span><div><b>'+esc(x.title)+'</b><p>'+esc(x.detail)+'</p></div></div>').join(''):'<div class="empty"><strong>Tidak ditemukan konflik dasar.</strong> Tetap tinjau prompt dan hasil render secara manual.</div>';
 return '<section class="panel continuity-audit"><div class="section-head" style="margin-top:0"><h3>Prompt Quality Control · '+esc(label)+'</h3><small>'+issues.length+' temuan</small></div><p class="small-note">Pemeriksaan konservatif sebelum prompt disalin. Referensi depan menjadi syarat; referensi samping dan seluruh tubuh bersifat pendukung opsional. Audit teks ini tidak membuktikan gambar benar-benar cocok atau sudah dilampirkan ke Google Flow. Status referensi yang belum disetujui berarti HOLD — jangan render. Pemeriksaan akhir wajah, kostum, properti, dan audio tetap wajib dilakukan manusia.</p><div class="audit-list">'+rows+'</div></section>';
}
function episodeProductionAudit(p,episodeNumber){
 const clips=(p.clips||[]).filter(c=>(Number(c.episodeNumber)||1)===episodeNumber).sort((a,b)=>(Number(a.number)||0)-(Number(b.number)||0));
 const issues=[],expected=20,numbers=clips.map(c=>Number(c.number)||0),duplicates=numbers.filter((n,i)=>numbers.indexOf(n)!==i);
 const episode=(p.episodes||[]).find(e=>Number(e.number)===episodeNumber),d=p.storyDevelopment||{};
 const storyline=String(episode?.masterStoryline||episode?.outline||episode?.synopsis||(Number(d.episodeNumber)===episodeNumber?(d.episodeMasterStoryline||d.episodeOutline||d.episodeSynopsis):'')||'').trim();
 if(!storyline)issues.push('Master Storyline episode ini belum tersimpan pada Episode Manager.');
 if(clips.length!==expected)issues.push('Jumlah klip '+clips.length+'/'+expected+'; standar PUTRI TUJUH adalah tepat 20 klip.');
 if(duplicates.length)issues.push('Nomor klip ganda: '+[...new Set(duplicates)].join(', ')+'.');
 const missingNumbers=Array.from({length:expected},(_,i)=>i+1).filter(n=>!numbers.includes(n));
 if(clips.length===expected&&missingNumbers.length)issues.push('Nomor klip belum lengkap: '+missingNumbers.map(n=>String(n).padStart(2,'0')).join(', ')+'.');
 const badDuration=clips.filter(c=>Number(c.duration)!==10);
 if(badDuration.length)issues.push(badDuration.length+' klip belum berdurasi tepat 10 detik: '+badDuration.map(c=>'Klip '+c.number).join(', ')+'.');
 const missingDetails=clips.filter(c=>!String(c.visual||'').trim()||!String(c.shot||'').trim()||!String(c.motion||'').trim()||!String(c.lighting||'').trim());
 if(missingDetails.length)issues.push(missingDetails.length+' klip belum lengkap pada visual, shot, gerakan kamera, atau pencahayaan.');
 const characters=p.characters||[];let missingRefs=0,narratorVisual=0,brokenCharacterLinks=0,dialogueWithoutVoice=0,princeCostumeErrors=0,jinCostumeErrors=0;
 clips.forEach(c=>{
  const selected=(c.characterIds||[]).map(id=>characters.find(ch=>ch.id===id));
  if(selected.some(ch=>!ch))brokenCharacterLinks++;
  if(selected.some(ch=>ch&&isNarrator(ch)))narratorVisual++;
  selected.filter(ch=>ch&&!isNarrator(ch)).forEach(ch=>{
   if(!(ch.referenceFront||ch.referenceImage))missingRefs++;
   if(isPrinceEmpang(ch)){const costume=String(episodeCostumeFor(ch,episodeNumber)||'');if(!/(marun|burgundy|merah tua)/i.test(costume)||/(?:busana|pakaian|kostum|jubah)[^.;]{0,100}(?:hijau|teal|green)/i.test(costume))princeCostumeErrors++;}if(/jin hulu sungai umai/i.test(ch.name||'')||String(ch.voice||'').toLowerCase()==='algenib'){const costume=String(episodeCostumeFor(ch,episodeNumber)||'');if(!/(hijau|green)/i.test(costume)||!/(emas|gold)/i.test(costume)||!/(mahkota|crown)/i.test(ch.accessories||''))jinCostumeErrors++;}
  });
  if(String(c.dialogue||'').trim()&&!(c.voiceCharacterIds||[]).length)dialogueWithoutVoice++;
 });
 if(missingRefs)issues.push(missingRefs+' penempatan karakter belum memiliki referensi wajah resmi yang terhubung.');
 if(narratorVisual)issues.push('Narator Charon tercantum sebagai tokoh visual pada '+narratorVisual+' klip; pindahkan ke voice mapping saja.');
 if(brokenCharacterLinks)issues.push(brokenCharacterLinks+' klip memiliki tautan karakter yang tidak cocok dengan Master Character.');
 if(dialogueWithoutVoice)issues.push(dialogueWithoutVoice+' klip memiliki dialog tetapi belum memilih voice mapping.');
 if(princeCostumeErrors)issues.push('Kostum Pangeran Empang Kuala belum terkunci merah marun pada '+princeCostumeErrors+' penempatan karakter.');if(jinCostumeErrors)issues.push('Kostum Jin Hulu Sungai Umai belum terkunci hijau tua bersulam emas dan mahkota emas pada '+jinCostumeErrors+' penempatan karakter.');
 return {clips,issues,ready:issues.length===0};
}
function productionReadinessPanel(p){
 if(!/putri tujuh/i.test(p?.name||''))return '';
 const episodes=[{number:1,title:'Kerajaan Seri Bunga Tanjung'},{number:2,title:'Pinangan dari Negeri Seberang'}];
 return '<section class="panel" style="margin-top:16px"><div class="section-head" style="margin-top:0"><h3>Production Readiness Gate · PUTRI TUJUH</h3><small>Audit sebelum render Google Flow</small></div><p class="small-note">Pemeriksaan otomatis ini membaca data proyek tanpa mengubah storyline, karakter, gambar, atau klip. Setiap episode harus memiliki 20 klip berdurasi 10 detik dan referensi yang benar.</p><div class="project-grid">'+episodes.map(ep=>{const a=episodeProductionAudit(p,ep.number);return '<article class="panel" style="margin:0"><div class="section-head" style="margin-top:0"><h3>Episode '+String(ep.number).padStart(2,'0')+'</h3><span class="reference-status">'+(a.ready?'Lulus audit dasar':'Belum siap')+'</span></div><div class="stats"><div class="stat"><span>Klip</span><strong>'+a.clips.length+'/20</strong></div><div class="stat"><span>Durasi</span><strong>10 dtk</strong></div><div class="stat"><span>Temuan</span><strong>'+a.issues.length+'</strong></div></div>'+(a.issues.length?'<ul class="small-note">'+a.issues.slice(0,8).map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>':'<p class="small-note">Struktur dasar lengkap. Tetap lakukan pemeriksaan visual hasil render sebelum persetujuan akhir.</p>')+'</article>';}).join('')+'</div></section>';
}
function storyboard(p){if(!p)return empty('Pilih proyek','Buat atau pilih proyek terlebih dahulu.');const visibleClips=selectedFolderEpisodeNumber===null?p.clips:p.clips.filter(c=>(Number(c.episodeNumber)||1)===Number(selectedFolderEpisodeNumber));const selectedEpisode=getProjectEpisodes(p).find(e=>Number(e.number)===Number(selectedFolderEpisodeNumber));return `${head('FOLDER PROYEK / '+(selectedEpisode?'EPISODE '+String(selectedEpisode.number).padStart(2,'0'):'SEMUA KLIP'),`Storyboard · ${esc(p.name)}${selectedEpisode?' · '+esc(selectedEpisode.title):''}`,'Buat dan kelola klip dalam folder episode yang dipilih. Prompt, narasi, audio, referensi, dan QC tetap terhubung ke data klip yang sama.',`<div class="card-actions"><button class="btn btn-outline" data-go="filmFolders">← Kembali ke folder episode</button><button class="btn btn-primary" id="newClip">＋ Tambah klip</button></div>`)}${productionReadinessPanel(p)}<div class="panel storyboard-director"><div class="section-head" style="margin-top:0"><h3>AI Storyboard Director · Draft Builder</h3><small>Ubah daftar adegan Master Storyline menjadi draft klip</small></div><p class="small-note">Masukkan satu adegan per baris. Sistem membuat draft yang dapat diperiksa dan disunting; tidak mengarang dialog, karakter, atau detail cerita yang belum diberikan.</p><div class="form-grid"><label>Nomor episode<input id="directorEpisodeNumber" type="number" min="1" value="${selectedEpisode?Number(selectedEpisode.number):Math.max(1,...getProjectEpisodes(p).map(e=>Number(e.number)||1))}" ${selectedEpisode?'readonly aria-readonly="true" title="Mengikuti folder episode yang sedang dibuka"':''}></label><label>Judul episode<input id="directorEpisodeTitle" maxlength="100" value="${esc(selectedEpisode?.title||getProjectEpisodes(p).find(e=>Number(e.number)===Math.max(1,...getProjectEpisodes(p).map(x=>Number(x.number)||1)))?.title||'')}" placeholder="Judul episode" ${selectedEpisode?'readonly aria-readonly="true" title="Mengikuti folder episode yang sedang dibuka"':''}></label></div><label>Durasi setiap klip (detik)<input id="directorDuration" type="number" min="1" max="120" value="10"></label><label>Daftar adegan — satu adegan per baris<textarea id="directorScenes" rows="7" placeholder="KLIP 01 — NEGERI SERI BUNGA TANJUNG&#10;KLIP 02 — ISTANA KERAJAAN MELAYU&#10;KLIP 03 — KEHIDUPAN KERAJAAN"></textarea></label><button class="btn btn-primary" id="generateStoryboard">＋ Buat draft klip</button><div id="directorStatus" class="small-note" aria-live="polite">Draft baru ditambahkan tanpa menghapus klip yang sudah ada.</div></div><div class="panel"><div class="section-head" style="margin-top:0"><h3>Prompt Generator</h3><small>${new Set(visibleClips.map(x=>x.episodeNumber||1)).size} episode · ${visibleClips.length} klip pada tampilan</small></div><label>Pilih klip untuk menyusun prompt<select id="promptClip"><option value="">Pilih klip storyboard...</option>${[...visibleClips].sort((a,b)=>a.number-b.number).map(c=>`<option value="${c.id}">Episode ${c.episodeNumber||1} — ${esc(c.episodeTitle||("Episode "+(c.episodeNumber||1)))} · Klip ${String(c.number).padStart(2,'0')} — ${esc(c.title)}</option>`).join('')}</select></label><div id="promptQualityOutput" class="prompt-quality-output"><p class="small-note">Pilih klip untuk menjalankan pemeriksaan prompt.</p></div><div id="clipReferenceGuide" class="panel" style="margin:12px 0;padding:14px"><b>Reference Image Guide · Google Flow</b><p class="small-note">Pilih klip untuk melihat gambar referensi karakter dan aset adegan yang perlu dilampirkan.</p></div><div class="section-head"><h3>Visual Production Prompt</h3></div><div id="promptOutput" class="prompt-box">Pilih salah satu klip untuk menghasilkan prompt visual dan audio adegan.</div><div class="section-head"><h3>Narasi Narator · Terpisah dari Google Flow</h3><small>Suara narator ditentukan saat rekaman terpisah</small></div><div id="narrationOutput" class="prompt-box">Narasi per klip akan tampil di sini, jika tersedia.</div><div class="prompt-tools"><button class="btn btn-primary btn-small" id="copyNarration" disabled>Salin narasi</button><button class="btn btn-outline btn-small" id="downloadNarration" disabled>Unduh narasi .txt</button></div><div class="prompt-tools"><button class="btn btn-primary btn-small" id="copyPrompt" disabled>Salin prompt visual</button><button class="btn btn-outline btn-small" id="downloadPrompt" disabled>Unduh visual .txt</button></div><div class="section-head"><h3>CapCut Audio Cue Sheet</h3></div><div id="audioPromptOutput" class="prompt-box">Cue sheet terpisah untuk narasi, dialog, musik, ambience, SFX, Foley, dan mixing CapCut akan tampil setelah klip dipilih.</div><div class="prompt-tools"><button class="btn btn-primary btn-small" id="copyAudioPrompt" disabled>Salin cue sheet CapCut</button><button class="btn btn-outline btn-small" id="downloadAudioPrompt" disabled>Unduh cue sheet .txt</button></div></div><div class="section-head"><h3>Daftar klip</h3><small>Urut berdasarkan nomor klip</small></div><div class="clip-list">${[...visibleClips].sort((a,b)=>a.number-b.number).map(c=>`<article class="clip-card"><div class="clip-number">${String(c.number).padStart(2,'0')}</div><div><h3>${esc(c.title)}</h3><p><b>Episode ${c.episodeNumber||1} — ${esc(c.episodeTitle||('Episode '+(c.episodeNumber||1)))}</b> · Klip ${String(c.number).padStart(2,'0')} · ${c.duration}s</p><p>${esc(c.visual||'Belum ada deskripsi visual.')}</p></div><div class="clip-actions"><button class="btn btn-outline btn-small" data-edit-clip="${c.id}">Ubah</button><button class="btn btn-outline btn-small" data-use-clip="${c.id}">Prompt</button></div></article>`).join('')||empty('Storyboard masih kosong','Tambahkan klip pertama untuk mulai menyusun adegan.')}</div>`}
function companionStudio(p){
 if(!p)return empty('Pilih proyek','Buat atau pilih proyek terlebih dahulu.');
 const episodes=getProjectEpisodes(p);
 const chars=(p.characters||[]).map(c=>({id:c.id,name:c.name,identity:c.identity||'',face:c.face||'',hair:c.hair||'',body:c.body||'',costume:c.costume||'',episodeCostumes:c.episodeCostumes||{},episodeCostumeReferences:c.episodeCostumeReferences||{},accessories:c.accessories||'',visual:c.visual||'',voice:c.voice||'',rules:c.rules||'',hasFrontReference:!!(c.referenceFront||c.referenceImage),hasSideReference:!!c.referenceSide,hasFullBodyReference:!!c.referenceFullBody}));
 const clips=(p.clips||[]).map(c=>({id:c.id,episodeNumber:c.episodeNumber||1,episodeTitle:c.episodeTitle||'',number:c.number,duration:c.duration,title:c.title,visual:c.visual||'',shot:c.shot||'',lighting:c.lighting||'',motion:c.motion||'',dialogue:c.dialogue||'',narration:c.narration||'',sfx:c.sfx||'',music:c.music||'',bgm:c.bgm||'',ambience:c.ambience||'',sfxCues:c.sfxCues||'',foley:c.foley||'',mix:c.mix||'',transition:c.transition||'',characterIds:c.characterIds||[],voiceCharacterIds:c.voiceCharacterIds||[]}));
 const packet={schema:'lehan-ai-film-studio/astra-context-v2',createdAt:new Date().toISOString(),project:{id:p.id,name:p.name,description:p.description||'',genre:p.genre||'',workspaceType:p.workspaceType||'',masterBible:p.masterBible||{},storyDevelopment:p.storyDevelopment||{},episodes:episodes.map(ep=>({...ep,clips:clips.filter(c=>c.episodeNumber===Number(ep.number))})),characters:chars,clips}};
 const json=JSON.stringify(packet,null,2);
 const current=getFirebaseAuth()?.currentUser;
 const workerUrl=localStorage.getItem(AI_WORKER_URL_KEY)||'';
 return `${head('AI COMPANION','Astra AI · Lehan Film Studio','Asisten AI berbasis API untuk membantu proyek aktif. Login Firebase diperlukan; sesi ini terpisah dari percakapan ChatGPT pribadi.') }
 <div class="panel"><h3>1. Konfigurasi Firebase</h3><p class="small-note">Tempel konfigurasi aplikasi web Firebase milik Anda dari Firebase Console → Project settings → Your apps. Konfigurasi web bukan API key OpenAI. Jangan tempel password atau private key.</p><textarea id="astraFirebaseConfig" rows="5" placeholder='{"apiKey":"...","authDomain":"...","projectId":"...","appId":"..."}'></textarea><button class="btn btn-primary" id="saveAstraFirebaseConfig">Simpan konfigurasi Firebase</button><div id="astraFirebaseConfigStatus" class="small-note">Firebase belum dikonfigurasi.</div></div>\n <div class="panel"><h3>2. Alamat Worker</h3><label>URL Worker Cloudflare<input id="astraWorkerUrl" type="url" placeholder="https://lehan-ai-film-studio-ai.nama-akun.workers.dev" value="${esc(workerUrl)}"></label><p class="small-note">Isi setelah Worker selesai dideploy. URL disimpan hanya di browser perangkat ini. Jangan memasukkan API key OpenAI di sini.</p><button class="btn btn-outline btn-small" id="saveAstraWorkerUrl">Simpan URL Worker</button></div>
 <div class="panel"><h3>3. Login Firebase</h3><div id="astraAuthStatus" class="small-note">${current?'Memeriksa akun: '+esc(current.email||'akun aktif'):'Belum login.'}</div><label>Email<input id="astraAuthEmail" type="email" autocomplete="username" placeholder="Email akun Firebase"></label><label>Password<input id="astraAuthPassword" type="password" autocomplete="current-password" placeholder="Password akun Firebase"></label><div class="card-actions"><button class="btn btn-primary" id="astraSignIn">Login</button><button class="btn btn-outline" id="astraRegister">Daftar akun</button><button class="btn btn-outline" id="astraSignOut">Logout</button><button class="btn btn-outline btn-small" id="astraVerifyEmail">Kirim verifikasi email</button></div><p class="small-note">Gunakan email yang sama dengan nilai FIREBASE_ALLOWED_EMAIL di Worker. Untuk menggunakan AI, akun wajib memverifikasi email. Pendaftaran akun belum otomatis memberi akses jika email tidak diizinkan pada Worker.</p></div>
 <div class="panel"><h3>4. Chat Astra AI</h3><label>Jenis konteks yang dikirim<select id="astraContextScope"><option value="summary">Ringkasan proyek</option><option value="episode">Detail satu episode</option><option value="characters">Master Character Sheet</option><option value="storyboard">Detail storyboard semua klip</option></select></label><label id="astraEpisodePickerWrap" style="display:none">Episode yang dianalisis<select id="astraContextEpisode">${episodes.map(ep=>'<option value="'+Number(ep.number)+'">Episode '+Number(ep.number)+' — '+esc(ep.title||'Tanpa judul')+'</option>').join('')}</select></label><p class="small-note">Pilih konteks sesuai pertanyaan. Detail episode, karakter, dan storyboard dikirim terarah agar informasi penting tidak terpotong.</p><label>Pesan untuk Astra<textarea id="astraAiMessage" rows="4" maxlength="6000" placeholder="Contoh: Tinjau storyline episode aktif dan tunjukkan konflik kontinuitas."></textarea></label><div class="card-actions"><button class="btn btn-primary" id="astraAiSend">Kirim ke Astra AI</button><button class="btn btn-outline" id="astraAiClear">Bersihkan hasil</button></div><div id="astraAiStatus" class="small-note">AI belum diuji. Penggunaan API OpenAI dikenakan biaya terpisah dari ChatGPT.</div><div id="astraAiReply" class="panel" style="white-space:pre-wrap;min-height:80px;margin-top:12px">Jawaban AI akan tampil di sini. Tidak ada data proyek yang diubah otomatis.</div></div>
 <div class="panel"><h3>5. Paket konteks proyek aktif</h3><small>${esc(p.name)} · ${chars.length} karakter · ${(p.clips||[]).length} klip</small><textarea id="astraContextPacket" rows="10" readonly>${esc(json)}</textarea><div class="card-actions"><button class="btn btn-outline" id="copyAstraContext">Salin paket konteks</button><button class="btn btn-outline" id="downloadAstraContext">Unduh JSON</button></div></div>
 <p class="small-note">Firebase ID Token dikirim melalui HTTPS ke Worker. API key OpenAI tetap berada di sisi server. Jangan mengirim kata sandi atau token kepada siapa pun.</p>`;
}
function engines(){return `${head('AI CONNECTIVITY','AI Engine','Pilih alur kerja manual sekarang; koneksi otomatis hanya diaktifkan setelah API resmi, izin, keamanan, dan biaya diverifikasi.')}<div class="panel"><h3>Google Drive · Backup cloud</h3><p>Simpan salinan seluruh proyek, Master Character, storyboard, dan referensi yang tertanam dalam data aplikasi ke Google Drive. Gunakan akun Google yang memiliki penyimpanan 400 GB. File backup dibuat oleh aplikasi ini dan dapat dipulihkan pada browser/perangkat lain.</p><label>Google OAuth Client ID<input id="driveClientId" type="text" autocomplete="off" placeholder="...apps.googleusercontent.com"></label><div class="card-actions"><button class="btn btn-outline" id="driveSaveClient">Simpan Client ID</button><button class="btn btn-primary" id="driveConnect">Hubungkan Google Drive</button></div><div class="card-actions"><button class="btn btn-primary" id="driveBackup">Backup sekarang</button><button class="btn btn-outline" id="driveRestore">Pulihkan dari Drive</button></div><div id="driveStatus" class="small-note" role="status">Belum terhubung. Masukkan Client ID OAuth Web dari Google Cloud Console. Client Secret tidak digunakan di browser.</div><p class="small-note">Keamanan: aplikasi meminta scope drive.file saja. Token akses hanya disimpan sementara di memori halaman dan tidak dimasukkan ke localStorage atau backup. Backup cloud tidak menghapus data lokal.</p></div><div class="panel"><h3>Google Flow · Mode manual aktif</h3><p>Lehan AI Film Studio menyiapkan prompt, daftar referensi karakter, arahan kamera, kontinuitas, ambience dan SFX. Salin prompt, unduh gambar karakter, lalu lampirkan secara manual di Google Flow untuk rendering.</p><div class="tag">READY FOR MANUAL WORKFLOW</div></div><div class="panel"><h3>Mode hybrid · API-ready, belum terhubung</h3><p>Struktur proyek mendukung rencana integrasi provider melalui API resmi. Tidak ada rendering otomatis yang berjalan saat ini. API key tidak boleh disimpan di browser atau di dalam file JavaScript aplikasi.</p><div class="tag">AUTOMATION NOT CONNECTED</div></div><div class="engine-grid">${[['Runway','Video generation API','docs.dev.runwayml.com'],['Luma','Video and image generation API','docs.agents.lumalabs.ai'],['Kling AI','Periksa akses API resmi dan ketentuan akun','kling.ai'],['Voice provider','Narasi dan dialog karakter','']].map((e,i)=>`<article class="engine-card"><div class="engine-icon">${['▶','✧','◉','♫'][i]}</div><div><h3>${e[0]}</h3><p>${e[1]}</p><div class="status">● BELUM TERHUBUNG</div>${e[2]?`<p><a href="https://${e[2]}" target="_blank" rel="noreferrer" style="color:var(--gold2)">Situs / dokumentasi ↗</a></p>`:''}</div></article>`).join('')}</div><p class="small-note">Status “belum terhubung” berarti aplikasi belum mengirim permintaan rendering ke provider. Ketersediaan API, model, wilayah, biaya, dan izin harus diverifikasi sebelum integrasi.</p>`}
function empty(title,desc){return `<div class="empty"><strong>${title}</strong>${desc}</div>`}
function isPrinceEmpang(x){return /pangeran empang kuala/i.test(String(x?.name||''))||String(x?.voice||'').toLowerCase()==='alnilam';}
function isUtusanPangeran(x){return /utusan pangeran/i.test(String(x?.name||''))||String(x?.voice||'').toLowerCase()==='rasalgethi';}
function isApprovedEpisodeCostumeOverride(x,episode){return Number(episode)===2&&isUtusanPangeran(x);}
function episodeCostumeFor(x,episode){
 if(isPrinceEmpang(x))return 'WAJIB: busana kerajaan Melayu MERAH MARUN TUA / BURGUNDY dengan sulaman emas mewah, sesuai potret marun resmi. Tidak ada variasi warna kostum Pangeran antar episode. Penutup kepala kerajaan berwarna emas dengan permata hijau di bagian depan, serta ikat pinggang emas berornamen sesuai potret marun resmi.';
 if(isApprovedEpisodeCostumeOverride(x,episode))return 'WAJIB KHUSUS EPISODE 2: Utusan Pangeran memakai busana kerajaan Melayu HIJAU TUA dengan sulaman emas. Perubahan warna ini disetujui khusus untuk Episode 2; jangan gunakan busana merah marun pada Utusan di episode ini. Pertahankan wajah, rambut, postur, identitas, aksesori dasar, dan voice mapping Rasalgethi sesuai Master Character Sheet Revisi 02. Perubahan ini tidak mengubah Master Character Sheet dan tidak berlaku untuk episode lain.';
 const key=String(Number(episode)||1),custom=x?.episodeCostumes?.[key];
 if(custom&&String(custom).trim())return String(custom).trim();
 return String(x?.costume||'Kostum mengikuti referensi resmi karakter.');
}
function episodeCostumeReferenceFor(x,episode){if(isPrinceEmpang(x))return '';return x?.episodeCostumeReferences?.[String(Number(episode)||1)]||'';}
function compactCharacterProfile(x){
 const fields=['face','hair','body','costume','accessories'].map(k=>String(x?.[k]||'').trim()).filter(Boolean);
 const repeated=fields.length>=3&&fields.filter(v=>v===fields[0]&&v.length>250).length>=3;
 return repeated?{consolidated:String(x.visual||x.face||fields[0]),face:'Gunakan profil terpadu dan referensi depan resmi.',hair:'Ikuti profil terpadu dan referensi resmi.',body:'Ikuti proporsi pada referensi resmi.',costume:x.costume||'Ikuti kostum resmi.',accessories:'Ikuti profil terpadu dan referensi resmi.'}:{face:x.face||'Ikuti referensi depan resmi.',hair:x.hair||'Ikuti referensi resmi.',body:x.body||'Ikuti proporsi referensi resmi.',costume:x.costume||'Ikuti kostum resmi.',accessories:x.accessories||'Ikuti aksesori referensi resmi.'};
}
function cleanSceneTextForPrompt(value){
 // Preserve user-authored visual constraints; only normalize repeated horizontal whitespace.
 return String(value||'').replace(/[ \\t]{2,}/g,' ').trim();
}
async function renderClipReferenceGuide(c,p){
 const host=$('#clipReferenceGuide');if(!host)return;
 if(!c){host.innerHTML='<b>Reference Image Guide · Google Flow</b><p class="small-note">Pilih klip untuk melihat semua gambar referensi yang wajib dilampirkan.</p>';return;}
 host.innerHTML='<b>Reference Image Guide · Google Flow</b><p class="small-note">Memeriksa Master Reference Library…</p>';
 const normalize=v=>String(v||'').normalize('NFKD').replace(/[\\u0300-\\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
 const byIds=(c.characterIds||[]).map(id=>(p.characters||[]).find(x=>x.id===id)).filter(x=>x&&!isNarrator(x));
 const byNames=(c.characterNames||[]).map(name=>(p.characters||[]).find(x=>String(x.name||'').trim().toLocaleLowerCase('id')===String(name||'').trim().toLocaleLowerCase('id'))).filter(x=>x&&!isNarrator(x));
 const selected=[...new Map([...byIds,...byNames].map(x=>[x.id||x.name,x])).values()];
 const names=selected.map(x=>x.name);
 let assets=[];
 try{assets=await window.LPPReferenceLibrary?.getClipReferenceAssets?.(p.id,c.episodeNumber||1,c.number,names)||[];}catch(error){console.warn('Reference guide lookup failed:',error);}
 let requirements=Array.isArray(c.referenceRequirements)?c.referenceRequirements:[];
 // Local workspaces may still contain older clip records. Recover only explicit, unmistakable prop needs from that clip's own title/visual; never invent people or locations.
 if(!requirements.length){const sceneText=normalize((c.title||'')+' '+(c.visual||''));if(sceneText.includes('tepak sirih'))requirements=[{kind:'prop',title:/tujuh|combol/i.test(sceneText)?'Tepak Sirih dan tujuh combol — sesuai tahap adegan':'Tepak Sirih Kerajaan — tampilan sesuai tahap adegan',matchTerms:['Tepak Sirih Kerajaan','tepak sirih'],reason:'Kebutuhan properti dikenali dari judul/deskripsi klip lokal. Pastikan gambar cocok dengan tahap adegan; jangan membuka tepak sebelum klip pengungkapan.',status:'pending_library_verification'}];}
 const charAssets=assets.filter(x=>x.category==='Karakter');
 const costumeAssets=assets.filter(x=>x.category==='Kostum dan tekstil');
 const sceneAssets=assets.filter(x=>x.category!=='Karakter'&&x.category!=='Kostum dan tekstil');
 const card=(title,subtitle,image,status,extra='')=>'<article style="display:flex;gap:10px;align-items:flex-start;padding:10px;border:1px solid var(--border,#333);border-radius:10px;margin:8px 0">'+(image?'<img src="'+esc(image)+'" alt="'+esc(title)+'" style="width:88px;height:96px;object-fit:cover;border-radius:7px">':'<div style="width:88px;height:96px;display:grid;place-items:center;border:1px dashed var(--border,#555);border-radius:7px;font-size:11px;text-align:center">Gambar belum ditemukan</div>')+'<div style="min-width:0;flex:1"><b>'+esc(title)+'</b><p class="small-note" style="margin:4px 0">'+esc(subtitle)+'</p><p class="small-note" style="margin:4px 0">'+esc(status)+'</p>'+extra+'</div></article>';
 const charResults=selected.map(ch=>{
  const charName=normalize(ch.name);
  const isUtusan=/utusan pangeran/i.test(ch.name);
  const episode=String(c.episodeNumber||1);const matches=charAssets.filter(x=>x.status!=='Arsip'&&[x.title,x.characters].some(v=>{const value=normalize(v);return value&&charName&&value.includes(charName);})&&(!isUtusan||(/wajah|portrait|face|headshot|referensi depan|acuan visual bersih/i.test(x.title||'')&&(episode!=='2'||(!/marun|poster/i.test(x.title||'')&&(String(x.episode||'all')==='2'||String(x.episode||'all')==='all'))))));
  const approvedMatches=matches.filter(x=>x.approved).sort((a,b)=>(String(b.episode)===episode?1:0)-(String(a.episode)===episode?1:0));
  const approved=approvedMatches.length===1?approvedMatches[0]:null;
  const profileImage=ch.referenceFront||ch.referenceImage||'';
  // Never display an unverified legacy full-body Utusan image as the Episode 2 look. Face identity and episode wardrobe are separate references.
  const image=approved?.url||(!isUtusan&&approvedMatches.length===0&&matches.length===1?matches[0].url:(!isUtusan?profileImage:''))||'';
  const status=approved?'Disetujui sebagai acuan':isUtusan?(approvedMatches.length>1?'AMBIGU — beberapa acuan wajah disetujui':matches.length>1?'AMBIGU — beberapa potret wajah cocok':matches.length?(matches[0].status||'Potret wajah belum disetujui'):'BELUM ADA ACUAN WAJAH TERPISAH DI LIBRARY'):approvedMatches.length>1?'AMBIGU — beberapa acuan karakter disetujui':matches.length>1?'AMBIGU — beberapa gambar karakter cocok':profileImage?'Gambar profil tersedia, tetapi belum terbukti disetujui di Library':matches.length?(matches[0].status||'Status belum diketahui'):'BELUM ADA GAMBAR KARAKTER DI LIBRARY';
  const costume=/utusan pangeran/i.test(ch.name)?'Episode 2: HIJAU TUA bersulam emas. Gambar marun adalah arsip Episode 1 dan dilarang menjadi acuan kostum Episode 2.':/pangeran empang kuala/i.test(ch.name)?'Episode 2: marun tua/burgundy bersulam emas.':'Ikuti Master Character Sheet Revisi 02.';
  const extra='<p class="small-note">'+esc(costume)+'</p><p class="small-note">'+(approved?'Lampirkan acuan wajah ini dan referensi kostum episode yang relevan ke Google Flow.':'HOLD: verifikasi dan setujui acuan wajah serta kostum yang benar sebelum render.')+'</p>';
  return {card:card(ch.name,'Acuan identitas wajah dan karakter',image,status,extra),approved:!!approved,name:ch.name};
 });
 const reqResults=requirements.map(r=>{
  const terms=(r.matchTerms||[r.title]).map(normalize).filter(t=>t.length>=4);
  const kind=String(r.kind||'').toLowerCase();
  const pool=kind==='costume'?costumeAssets:(kind==='character'?charAssets:sceneAssets);
  const scoreAsset=x=>{
   const title=normalize(x.title),characters=normalize(x.characters);
   let score=0;
   for(const term of terms){
    if(title===term)score=Math.max(score,120+term.length);
    else if(title.includes(term))score=Math.max(score,90+term.length);
    else if(characters===term||characters.includes(term))score=Math.max(score,75+term.length);
   }
   const assetEpisode=String(x.episode||'all'),assetClips=String(x.clips||'').trim();
   if(assetEpisode===String(c.episodeNumber||1))score+=20;
   if(assetClips&&!/^(all|semua klip)$/i.test(assetClips))score+=25;
   return score;
  };
  const ranked=pool.map(x=>({asset:x,score:scoreAsset(x)})).filter(x=>x.score>=75).sort((a,b)=>b.score-a.score);
  const bestScore=ranked[0]?.score||0;
  const best=ranked.filter(x=>x.score===bestScore);
  const uniqueBest=best.length===1?best[0].asset:null;
  const approvedMatches=ranked.filter(x=>x.asset.approved);
  const approvedTop=approvedMatches.filter(x=>x.score===bestScore);
  const approved=approvedTop.length===1?approvedTop[0].asset:null;
  const chosen=approved||uniqueBest;
  const ambiguous=best.length>1;
  const status=approved?'Disetujui sebagai acuan':ambiguous?'AMBIGU — lebih dari satu gambar cocok':chosen?(chosen.status||'Belum diverifikasi'):'TIDAK ADA KECocokan yang cukup spesifik';
  const extra='<p class="small-note">'+esc(r.reason||'Lampirkan aset ini bila terlihat dalam klip.')+'</p><p class="small-note">'+(approved?'Lampirkan gambar yang disetujui ini ke Google Flow.':ambiguous?'HOLD: ditemukan beberapa kandidat dengan tingkat kecocokan sama. Periksa tag episode/klip dan metadata; jangan pilih otomatis.':chosen?'HOLD: kandidat paling cocok belum disetujui. Periksa isi gambar, episode, klip, dan identitasnya.':'HOLD: tidak ada gambar dengan nama/metadata yang cukup spesifik. Unggah gambar yang tepat, beri tag episode dan klip, lalu verifikasi.')+'</p>';
  return {card:card(r.title,r.kind+' · Episode '+String(c.episodeNumber||1)+' · Klip '+String(c.number).padStart(2,'0'),chosen?.url||'',status,extra),approved:!!approved,title:r.title,kind:r.kind,found:!!chosen,ambiguous};
 });
 const blockedCharacters=charResults.filter(x=>!x.approved).map(x=>x.name);
 const blockedRequirements=reqResults.filter(x=>!x.approved).map(x=>x.title);
 const blocked=[...blockedCharacters,...blockedRequirements];
 const list=[...charResults.map(x=>'KARAKTER: '+x.name+' — '+(x.approved?'ACUAN DISETUJUI':'HOLD: acuan belum disetujui')), ...reqResults.map(x=>String(x.kind).toUpperCase()+': '+x.title+' — '+(x.approved?'ACUAN DISETUJUI':'HOLD: gambar belum disetujui'))];
 const warning=blocked.length?'<p class="small-note" style="color:#e6b85c"><b>HOLD — JANGAN RENDER:</b> '+blocked.map(esc).join('; ')+'. Setiap karakter, lokasi, lingkungan, dan properti yang diwajibkan harus memiliki gambar Library yang benar dan berstatus Disetujui sebagai acuan. Gambar tetap harus dilampirkan manual ke Google Flow.</p>':'<p class="small-note" style="color:#65c18c"><b>REFERENSI LIBRARY LOLOS PEMERIKSAAN STATUS.</b> Tetap lampirkan semua gambar secara manual ke Google Flow dan lakukan QC visual sebelum render produksi.</p>';
 host.innerHTML='<b>Reference Image Guide · Google Flow</b><p class="small-note">Episode '+esc(c.episodeNumber||1)+' · Klip '+String(c.number).padStart(2,'0')+' — '+esc(c.title)+'. Daftar ini mencakup karakter yang tampil dan semua kebutuhan lokasi, properti, serta lingkungan dari mapping klip. Aplikasi tidak mengunggah gambar ke Google Flow secara otomatis.</p>'+(charResults.length?'<h4>A. Karakter yang wajib dilampirkan</h4>'+charResults.map(x=>x.card).join(''):'<p class="small-note">Tidak ada karakter pada adegan ini; jangan menambah tokoh.</p>')+(reqResults.length?'<h4>B. Lokasi, properti, dan lingkungan yang wajib diperiksa</h4>'+reqResults.map(x=>x.card).join(''):'<p class="small-note">HOLD: klip belum memiliki pemetaan aset khusus. Lengkapi referenceRequirements sebelum render.</p>')+warning+'<div class="prompt-tools"><button class="btn btn-outline btn-small" id="copyClipReferenceList">Salin daftar referensi klip</button></div>';
 const copy=$('#copyClipReferenceList');if(copy)copy.onclick=async()=>{try{await navigator.clipboard.writeText(list.join('\\n'));toast('Daftar referensi klip berhasil disalin.');}catch{toast('Clipboard tidak tersedia pada browser ini.');}};
}
function buildPrompt(c,p){
 const episodeNumber=Number(c.episodeNumber)||1;
 const episodeTwoPlusAudio=episodeNumber>=2&&/putri tujuh/i.test(p.name||'');
 const b=normalizeBible(p),chars=p.characters||[];
 const byIds=(c.characterIds||[]).map(id=>chars.find(x=>x.id===id)).filter(Boolean);
 const byNames=(c.characterNames||[]).map(name=>chars.find(x=>String(x.name||'').trim().toLocaleLowerCase('id')===String(name||'').trim().toLocaleLowerCase('id'))).filter(Boolean);
 const selected=[...new Map([...byIds,...byNames].map(x=>[x.id||x.name,x])).values()];
 const visualChars=selected.filter(x=>!isNarrator(x));
 const speakingByIds=(c.voiceCharacterIds||[]).map(id=>chars.find(x=>x.id===id)).filter(Boolean);
 const speakingByNames=(c.voiceCharacterNames||[]).map(name=>chars.find(x=>String(x.name||'').trim().toLocaleLowerCase('id')===String(name||'').trim().toLocaleLowerCase('id'))).filter(Boolean);
 const speakingChars=[...new Map([...speakingByIds,...speakingByNames].filter(x=>x&&!isNarrator(x)).map(x=>[x.id||x.name,x])).values()];
 const characterSection=visualChars.length?visualChars.map(x=>{
  const prince=isPrinceEmpang(x),profile=compactCharacterProfile(x),episode=Number(c.episodeNumber)||1,costume=episodeCostumeFor(x,episode),costumeRef=episodeCostumeReferenceFor(x,episode);
  return [
   'ON-SCREEN CHARACTER — '+x.name,
   'Identity / role: '+(x.identity||'Use the approved Master Character Sheet.'),
   'FACE IDENTITY LOCK: '+(x.face||'Use the official front reference as the identity anchor. Preserve exact facial structure and apparent age; never age, rejuvenate, beautify or redesign.'),
   ...(profile.consolidated?['CONSOLIDATED MASTER PROFILE: '+profile.consolidated]:[]),
   'Hair / headwear: '+(profile.hair||x.hair||'Rambut dan penutup kepala mengikuti gambar referensi resmi Master Character Sheet Revisi 02.'),
   'Body / posture: '+profile.body,
   'EPISODE '+episode+' COSTUME LOCK: '+costume,
   'Accessories: '+profile.accessories,
   'Visual description: '+(isApprovedEpisodeCostumeOverride(x,episode)?'EPISODE 2 VISUAL OVERRIDE: Utusan Pangeran memakai busana kerajaan Melayu HIJAU TUA dengan sulaman emas. Deskripsi kostum dasar/arsip Episode 1 tidak berlaku untuk adegan ini. Wajah, rambut, postur, dan identitas tetap mengikuti referensi wajah resmi Master Character Sheet Revisi 02.':(profile.consolidated||x.visual||'Follow official character reference.')) ,
   'Continuity rules: '+(x.rules||'Pertahankan identitas wajah, usia tampak, rambut, postur, busana dasar, dan aksesori sesuai Master Character Sheet Revisi 02. Terapkan perubahan kostum hanya jika ditetapkan pada kolom kostum episode dan referensi yang disetujui.'),
   ...(prince?['MASTER CHARACTER SHEET REVISI 02 — HARD COSTUME LOCK: Pangeran Empang Kuala wajib memakai busana merah marun tua/burgundy bersulam emas mewah. Penutup kepala kerajaan emas dengan permata hijau di bagian depan dan ikat pinggang emas berornamen sesuai potret marun resmi. Pertahankan wajah, rambut hitam sebahu, kumis dan janggut tipis persis sesuai acuan.','NEGATIVE COSTUME LOCK: jangan gunakan busana hijau, hijau kehitaman, teal, biru, atau warna lain pada pakaian Pangeran. Warna hijau hanya milik Jin Hulu Sungai Umai pada sheet karakter; bukan Pangeran.'] : []),
   'Reference priority: front reference controls face identity; Episode '+episode+' costume reference controls clothing only. Costume reference must never replace or alter the face.',
   'Episode costume image status: '+(costumeRef?'saved in app; manually attach before render':isApprovedEpisodeCostumeOverride(x,episode)?'approved Episode 2 dark-green and gold costume text lock recorded; attach its image reference in Google Flow if available':'not yet uploaded; manually attach the approved episode costume image before render')+'.'
  ].join('\n');
 }).join('\n\n'):'NO SELECTED ON-SCREEN CHARACTERS. Show only people explicitly required by the scene description; do not invent, duplicate, or import characters from another scene.';
 const characterHandoff=visualChars.length?visualChars.map(x=>{
  const ep=Number(c.episodeNumber)||1,isPrince=isPrinceEmpang(x),approvedOverride=isApprovedEpisodeCostumeOverride(x,ep),views=[x.referenceFront||x.referenceImage,x.referenceSide,x.referenceFullBody].filter(Boolean).length,epRef=episodeCostumeReferenceFor(x,ep),epText=isPrince?'merah marun tua bersulam emas':episodeCostumeFor(x,ep).toLowerCase(),baseText=isPrince?'merah marun tua bersulam emas':String(x.costume||'').toLowerCase(),colors=t=>[...t.matchAll(/marun|merah|hijau|biru|ungu|kuning|cokelat|emas|pink|merah muda|lavender/g)].map(m=>m[0]),needsCostumeRef=!isPrince&&!approvedOverride&&!!epText&&colors(epText).some(color=>!colors(baseText).includes(color));
  return '- '+x.name+': official face reference '+(x.referenceFront||x.referenceImage?'saved':'MISSING')+'; '+views+'/3 character views saved; Episode '+ep+' costume reference '+(approvedOverride?'approved text costume lock recorded; image attachment optional but recommended if available':needsCostumeRef?(epRef?'saved':'REQUIRED for approved costume change'):'not separately required; use approved Master Character costume')+'. '+(isPrince?'IMPORTANT: do NOT attach any old green/black-green Pangeran image. Use the approved maroon Pangeran portrait linked from Master Reference Library as the face-and-costume anchor. Never attach an old green or black-green Pangeran image.':approvedOverride?'EPISODE 2 COSTUME OVERRIDE: use dark green with gold embroidery for Utusan Pangeran; this does not alter the Master Character Sheet. Preserve the official face reference.':'Attach face reference first. Attach a separate costume image only for an approved episode-specific costume change.')+' App does not upload images to Google Flow automatically.';
 }).join('\n'):'No on-screen character reference attachment is selected for this clip.';
 const assetHandoff=(Array.isArray(c.referenceRequirements)?c.referenceRequirements:[]).map(r=>'- '+String(r.kind||'asset').toUpperCase()+': '+r.title+'; MATCH TERMS: '+(r.matchTerms||[]).join(' / ')+'. Attach the matching approved Library image. If absent or unapproved, BLOCK this clip render and import/verify the correct asset first.').join('\\n')||'No clip-specific location/prop/environment mapping exists; do not invent missing references.';
 const referenceHandoff=characterHandoff+'\\n\\nCLIP-SPECIFIC LOCATION / PROP / ENVIRONMENT REFERENCES:\\n'+assetHandoff;
 return [
 'PROMPT ENGINE 2.4 — GOOGLE FLOW VISUAL + SCENE AUDIO BRIEF',
 'PROJECT: '+p.name,
 'WORKSPACE: '+(p.workspaceType==='lpp'?'LPP STUDIO — obey this project’s approved LPP Master Bible and character canon only.':'CREATOR STUDIO — obey only this project’s own approved creative bible; do not import LPP story, characters, dialect, or visual canon.'),
 episodeTwoPlusAudio
 ? 'WORKFLOW LOCK — EPISODE 2 ONWARD: Google Flow generates scene visuals with only the exact assigned character dialogue, scene ambience, action SFX and Foley. DO NOT generate BGM or narration in Google Flow. Add one continuous master BGM and separately recorded narration using a producer-selected voice in CapCut. Never generate narrator voice-over or narrator lip-sync.'
 : 'WORKFLOW LOCK — EPISODE 1 ONLY: render visual-only silent footage. Do not generate speech, dialogue, narration, voice-over, music, ambience, SFX, Foley or any audio. Do not animate lip-sync for spoken content. Keep all audio in the separately approved workflow.',
 '', 'A. APPROVED PROJECT CANON',
 'Setting: '+(b.setting||'Not specified.'),
 'Visual style / format: '+(b.visualStyle||'Not specified.'),
 'Language and dialogue canon: '+(episodeTwoPlusAudio ? 'EPISODE 2 OVERRIDE: assigned character dialogue, when explicitly supplied in this clip, must use Bahasa Melayu Pesisir and the official Master Character Sheet Revisi 02 voice mapping. Narration is excluded from Google Flow and recorded separately with a producer-selected voice in CapCut. This Episode 2 rule overrides any legacy silent-visual wording in the default Master Bible; it does not change Episode 1.' : 'For this episode, use the approved episode-specific workflow. Do not infer or import Episode 2 dialogue/audio rules.'),
 'Global continuity rules: '+(b.continuity||'Not specified.'),
 '', 'B. SCENE IDENTIFICATION',
 'Episode '+(c.episodeNumber||1)+': '+(c.episodeTitle||'Episode '+(c.episodeNumber||1)),
 'Scene '+String(c.number).padStart(2,'0')+': '+(c.title||'Untitled scene'),
 'Duration: '+(c.duration||'Not specified')+' seconds',
 'Frame: 16:9 cinematic composition.',
 '', 'C. SCENE CONTENT — SOURCE OF TRUTH',
 cleanSceneTextForPrompt(c.visual)||'Scene visual description has not been supplied. Do not invent plot events or character actions.',
 '', 'D. CINEMATOGRAPHY',
 'Shot size / composition: '+(c.shot||'Choose a clear cinematic composition that serves only the described scene.'),
 'Camera movement / on-screen action: '+(c.motion||'Use restrained, motivated camera movement. Do not add actions not stated in the scene.'),
 'Lighting / color grade: '+(c.lighting||b.visualStyle||'Maintain natural, coherent lighting and the approved project color language.'),
 'End frame / transition: '+(c.transition||'End on a stable, coherent frame; do not introduce a new event.'),
 '', 'E. ON-SCREEN CHARACTER LOCK',characterSection,
 '', 'F. REFERENCE IMAGE HANDOFF — MANUAL',referenceHandoff,
 'This workspace does not transmit images to Google Flow. Attach the approved reference files yourself before rendering. Never claim a reference is attached when it is not.',
 '', ...(episodeTwoPlusAudio ? [
 'G. GOOGLE FLOW SCENE AUDIO — EPISODE 2 ONWARD; NARRATOR EXCLUDED',
 'CHARACTER DIALOGUE: '+((c.dialogue||'').trim()||'No dialogue is assigned to this clip. Do not invent speech, vocalizations, laughter, or extra speakers.')+' Use only selected on-screen speaking characters and official voice mapping. Dialogue language: Bahasa Melayu Pesisir. Preserve exact wording; do not paraphrase. Natural mouth movement/lip-sync only for assigned speaking characters.',
 'CHARACTER VOICE MAPPING: '+(speakingChars.map(x=>x.name+' — voice preset '+(x.voice||'NOT CONFIGURED; BLOCK DIALOGUE RENDER')).join('; ')||'NO SPEAKER ASSIGNED. Do not generate any voice or lip-sync.'),
 'BACKGROUND MUSIC / BGM: DO NOT GENERATE IN GOOGLE FLOW. The clip-level BGM field is a draft CapCut cue only and requires producer approval: '+((c.bgm||c.music||'').trim()||'No approved cue yet; do not invent musical details.'),
 'ENVIRONMENTAL AMBIENCE: '+((c.ambience||'').trim()||deriveSceneAudio(c).ambience),
 'ACTION SFX: '+((c.sfxCues||c.sfx||'').trim()||deriveSceneAudio(c).sfx),
 'FOLEY: '+((c.foley||'').trim()||deriveSceneAudio(c).foley),
 'SOUND DESIGN / MIXING: '+((c.mix||c.audio||'').trim()||'Keep dialogue intelligible; ambience behind dialogue; synchronize Foley and SFX to visible action; preserve spatial perspective and safe headroom.'),
 'AUDIO TRANSITION: Preserve only the natural ambience, SFX and Foley decay at the clip boundary. Do not generate BGM. The continuous music bridge is handled by the single master track in CapCut.',
 'NARRATOR EXCLUSION: Do NOT generate, speak, subtitle, visualize, or lip-sync narrator Charon. Narration is authored in the separate Narration column and added later in Narrator Studio/CapCut.'
 ] : [
 'G. SILENT VISUAL RENDER LOCK — EPISODE 1 ONLY',
 'Render a completely silent visual clip. No spoken words, character dialogue, narration, voice-over, singing, humming, music, ambience, SFX, Foley, or generated audio of any kind. Do not animate mouth movement or lip-sync. All audio belongs to the separately approved audio workflow.'
 ]),
 '', 'H. NON-NEGOTIABLE VISUAL CONTINUITY / NEGATIVE CONSTRAINTS',
 'IDENTITY LOCK: preserve exact approved face identity, facial proportions, apparent age, hairstyle, facial hair, body proportions and character identity. Never age, rejuvenate, beautify, morph or replace a face. COSTUME LOCK: follow the explicit episode-specific costume for each character; never mix episode colors or accessories. HISTORICAL ENVIRONMENT LOCK: depict a pre-modern Malay coastal/riverine world only as described by the storyboard; use natural riverbanks, earth paths, tropical lowland vegetation and historically plausible traditional surroundings where specified. Exclude asphalt, concrete embankments, sidewalks, electric poles/wires, streetlights, metal guardrails, modern bridges, vehicles, road markings, modern boats/engines, plastic objects and contemporary buildings. Do not invent a specific century or exact historical architecture not established by the Master Storyline. No duplicate people, extra characters, unsupported weather/animals/props, flicker, warped anatomy, text, subtitles, logos or watermarks. Preserve established environment, lighting logic and color grade across adjacent clips.',
 '', 'I. SOURCE DISCIPLINE',
 'Use only facts and actions explicitly present in this scene and approved project canon. If a detail is missing, keep it neutral or omit it. Do not invent plot, props, locations, character relationships, or camera-visible actions. A prompt is an instruction only; it does not mean a render has already been generated.'
 ].join('\n');
}
function deriveSceneAudio(c){
 const source=[c.title,c.visual,c.shot,c.motion].filter(Boolean).join(' ').toLowerCase();
 const hasWater=/lubuk|sungai|perairan|air|mandi|pesisir|tepi\\s+air/.test(source);
 const hasPalace=/interior istana|di dalam istana|ruang istana|balairung|aula kerajaan|ruang tahta|ruang singgasana/.test(source);
 const hasVegetation=/pepohonan|vegetasi|hutan|pepohonan|alam|tropis|jalur alam/.test(source);
 const hasWalk=/berjalan|melintas|perjalanan|meninggalkan|langkah|keberangkatan|berangkat/.test(source);
 const hasBath=/mandi|berendam|mencuci/.test(source);
 const ambience=[];
 if(hasWater) ambience.push('Suara dasar perairan yang lembut: riak dan gerakan air alami dengan intensitas rendah, sesuai jarak kamera; jangan menambahkan perahu, dayung, hujan, atau aktivitas air lain yang tidak disebutkan.');
 if(hasVegetation) ambience.push('Angin ringan melewati vegetasi tropis dan suasana alam terbuka yang tenang; jangan menambahkan suara satwa tertentu atau cuaca yang tidak disebutkan.');
 if(hasPalace) ambience.push('Room tone ruang istana/balai yang tenang dengan pantulan akustik interior kayu secara halus; jangan menambahkan keramaian, percakapan latar, musik tradisional tambahan, atau bunyi benda yang tidak disebutkan.');
 if(!ambience.length) ambience.push('Gunakan ambience netral yang sangat halus sesuai ruang dan lokasi yang benar-benar tampak; bila lokasi tidak dapat dipastikan dari storyboard, jangan menambahkan ambience spesifik.');
 const sfx=[];
 if(hasWalk) sfx.push('Langkah kaki lembut dan sinkron dengan gerakan berjalan/melintas yang terlihat; gunakan tekstur permukaan jalur alam hanya bila sesuai gambar, tanpa derap berlebihan.');
 if(hasBath) sfx.push('Percikan dan gerakan air kecil yang alami dan sopan, hanya saat aksi mandi/gerakan di air benar-benar terlihat; tanpa cipratan dramatis.');
 if(/bersenda gurau|bercengkerama|berinteraksi|berkumpul/.test(source)) sfx.push('Gerakan kain dan perhiasan yang sangat halus mengikuti gerak tubuh; jangan menambahkan tawa atau percakapan yang tidak tertulis sebagai dialog.');
 if(/memerintahkan|menyiapkan|tepak sirih|membawa/.test(source)) sfx.push('Bunyi penanganan benda yang lembut hanya jika tindakan dan bendanya tampak jelas di gambar; jangan mengarang bunyi atribut atau benda lain.');
 if(!sfx.length) sfx.push('Tidak ada aksi spesifik yang memerlukan SFX tambahan. Pertahankan suara alami adegan dan jangan menciptakan bunyi aksi.');
 const foley=[];
 if(hasWalk) foley.push('Foley langkah kaki mengikuti jumlah dan gerak tokoh yang benar-benar terlihat, dengan level rendah dan sinkron.');
 if(hasBath) foley.push('Foley gerakan air kecil hanya ketika gerak tubuh menyentuh air terlihat.');
 if(/berjalan|melintas|bergerak|mengarah|berkumpul|berinteraksi|memandang|menoleh/.test(source)) foley.push('Gesekan kain kostum dan aksesori sangat halus hanya saat gerakan tubuh terlihat; jangan menonjolkan bunyi logam/perhiasan yang tidak didukung gambar.');
 if(!foley.length) foley.push('Foley minimal; jangan menambahkan bunyi langkah, kain, aksesori, atau kontak benda kecuali gerak tersebut terlihat.');
 return {ambience:ambience.join(' '),sfx:sfx.join(' '),foley:foley.join(' '),basis:'Cue ambience, SFX, dan Foley diturunkan secara konservatif dari lokasi serta aksi yang tertulis pada storyboard klip ini. Jika cue tidak didukung gambar, hilangkan saat render.'};
}
function buildAudioPrompt(c,p){
 const chars=p.characters||[],b=normalizeBible(p);
 const episodeNumber=Number(c.episodeNumber)||1;
 const episodeTwoPlusAudio=episodeNumber>=2&&/putri tujuh/i.test(p.name||'');
 const selectedVoice=(c.voiceCharacterIds||[]).map(id=>chars.find(x=>x.id===id)).filter(Boolean);
 const selectedVisual=(c.characterIds||[]).map(id=>chars.find(x=>x.id===id)).filter(Boolean);
 const voiceChars=[...new Map(selectedVoice.filter(x=>!isNarrator(x)).map(x=>[x.id,x])).values()];
 const voiceMap=voiceChars.length?voiceChars.map(x=>'- '+x.name+' — '+(selectedVisual.some(v=>v.id===x.id)?'voice of selected on-screen character':'OFF-SCREEN CHARACTER VOICE; do not visualize speaker')+'; approved voice preset: '+(x.voice||'not specified')+'; performance/continuity: '+(x.rules||'follow approved voice identity without substitution')).join('\n'):'No character voice mapping selected. Do not invent a character voice.';
 const dialogue=(c.dialogue||'').trim()||'Tidak ada dialog tertulis pada kolom dialog. Jangan menciptakan kalimat, gumaman, tawa, atau lip-sync.';
 const inferred=deriveSceneAudio(c);
 const ambience=(c.ambience||'').trim()||inferred.ambience;
 const sfx=(c.sfxCues||c.sfx||'').trim()||inferred.sfx;
 const isLpp=p.workspaceType==='lpp'||/putri tujuh/i.test(p.name||'');
 const music=(c.bgm||c.music||'').trim()||(episodeTwoPlusAudio?'Belum ada cue BGM yang disetujui produser. Jangan menciptakan motif, tempo, pusat tonal, instrumen, atau aransemen. Tunggu persetujuan Master Audio Bible sebelum membuat satu trek master berkesinambungan di CapCut.':isLpp?'Ikuti musik dan audio CapCut yang telah disetujui untuk episode ini. Jangan mengimpor tema kontinuitas khusus Episode 2 ke Episode 1.':'Gunakan tema musik proyek ini hanya jika sudah disetujui dalam Master Bible; jika belum, jangan menciptakan identitas musik permanen tanpa persetujuan.');
 const foley=(c.foley||'').trim()||inferred.foley;
 const mix=(c.mix||'').trim()||'Jaga dialog tetap jelas; ambience berada di belakang aksi; sinkronkan SFX dengan gambar; pertahankan perspektif jarak, dinamika, dan headroom.';
 const transition=(c.transition||'').trim()||'Akhiri secara alami. Gunakan audio bridge ke klip berikutnya hanya jika kesinambungan membutuhkannya.';
 const workflow=episodeTwoPlusAudio
  ? 'EPISODE 2 WORKFLOW: Google Flow renders scene visuals with exact assigned character dialogue, scene ambience, SFX and Foley. One continuous master BGM and narration audio with a producer-selected voice is recorded separately and added in CapCut.'
  : 'EPISODE 1 WORKFLOW: Google Flow renders silent visual-only footage. Prepare dialogue, narration, BGM, ambience, SFX and Foley separately in CapCut according to that episode’s approved production rules.';
 const musicContinuity=episodeTwoPlusAudio
  ? 'Use the approved PUTRI TUJUH master musical identity established in Episode 2 as the default for Episode 2 onward, unless a producer-approved episode addendum changes it. Keep one continuous master BGM track per episode in CapCut; never generate independent per-clip BGM in Google Flow. Do not invent or claim unapproved motif, tempo, tonal center, instrumentation, or a named theme. Separate renders cannot guarantee waveform-identical continuity; use one continuous master track in CapCut.'
  : isLpp
   ? 'Follow only the approved music and audio continuity for this episode. Do not apply Episode 2 music identity or its Google Flow audio workflow to Episode 1.'
   : 'Follow this project’s approved music identity, if defined. Do not import another project’s music identity.';
 const postProduction=episodeTwoPlusAudio
  ? 'Import the Google Flow clip with its assigned dialogue, ambience, SFX and Foley. Add the single continuous master BGM and the separately recorded narration using the voice selected by the producer in CapCut; synchronize and mix without masking dialogue. If Flow audio needs correction, repair only that cue in CapCut.'
  : 'Import the silent Google Flow visual clip. Add this episode’s approved character dialogue, narration, BGM, ambience, SFX and Foley in CapCut. Keep Charon narration on its separate track and do not use Episode 2 scene-audio assumptions.';
 return [
 'NARRATOR / CAPCUT POST-PRODUCTION CUE SHEET 2.5',
 'PROJECT: '+p.name,
 'WORKFLOW LOCK: '+workflow,
 'EPISODE '+episodeNumber+': '+(c.episodeTitle||'Episode '+episodeNumber),
 'SCENE '+String(c.number).padStart(2,'0')+': '+(c.title||'Untitled scene'),
 'DURATION: '+(c.duration||'Not specified')+' seconds',
 '', '1. MUSIC / BGM',music,
 '', '2. ENVIRONMENTAL AMBIENCE',ambience,
 '', '3. TIMED SOUND EFFECTS (SFX)',sfx,
 '', '4. FOLEY / PHYSICAL DETAIL',foley,
 '', '5. EXACT DIALOGUE / VOICE',
 'Exact dialogue: '+dialogue,
 'SEPARATE NARRATION TEXT: '+((c.narration||'').trim()||'No narration text has been assigned to this clip.'),
 'Narration language: Bahasa Indonesia baku dengan nuansa Melayu Riau, sesuai Master Bible.',
 'Character dialogue language: dialek Melayu Pesisir hanya jika dialog ditetapkan storyboard.',
 'Character voice mapping:',voiceMap,
 'NARRATOR / VOICE SELECTION: Narration is recorded separately and added in CapCut. Narrator voice has not been selected; do not assign Charon or any other preset automatically. Never ask Google Flow to render narrator voice-over, storyteller speech, or matching mouth movement.',
 'Do not translate, paraphrase, extend, or improvise dialogue. If no dialogue is supplied, do not create speech, vocalizations, laughter, or lip-sync.',
 '', '6. CAPCUT MIXING / SPATIAL PERSPECTIVE',mix,
 '', '7. TRANSITION / AUDIO BRIDGE',transition,
 '', '8. MUSIC CONTINUITY LOCK',musicContinuity,
 '', '9. CAPCUT POST-PRODUCTION',postProduction,
 '', 'PRODUCTION SAFETY',
 'This is a separate CapCut production cue sheet, not a Google Flow prompt. Ambience, SFX, and Foley defaults are conservative suggestions derived from explicit storyboard location/action words, not verified sound recordings. Omit any cue that does not match the final visible action. Never invent dialogue, characters, props, animals, weather, or off-screen events.'
 ].join('\n');
}
function bindDynamic(){const firebaseConfigSave=$('#saveAstraFirebaseConfig');if(firebaseConfigSave)firebaseConfigSave.onclick=()=>{try{const config=JSON.parse($('#astraFirebaseConfig').value);if(!config.apiKey||!config.authDomain||!config.projectId||!config.appId)throw new Error('Konfigurasi harus memuat apiKey, authDomain, projectId, dan appId.');localStorage.setItem(FIREBASE_CONFIG_KEY,JSON.stringify(config));toast('Konfigurasi Firebase disimpan. Aplikasi akan dimuat ulang.');location.reload();}catch(e){$('#astraFirebaseConfigStatus').textContent='Konfigurasi tidak valid: '+e.message;}};const workerSave=$('#saveAstraWorkerUrl');if(workerSave)workerSave.onclick=()=>{const value=$('#astraWorkerUrl').value.trim().replace(/\/$/,'');if(value&&!value.startsWith('https://')){toast('URL Worker harus diawali https://');return;}if(value)localStorage.setItem(AI_WORKER_URL_KEY,value);else localStorage.removeItem(AI_WORKER_URL_KEY);toast('URL Worker disimpan pada perangkat ini.');};const authStatus=$('#astraAuthStatus');const auth=getFirebaseAuth();const refreshAuthStatus=()=>{const u=auth.currentUser;if(authStatus)authStatus.textContent=u?'Login: '+u.email+(u.emailVerified?' · email terverifikasi':' · email belum diverifikasi'):'Belum login.';};if(authStatus){if(auth){refreshAuthStatus();auth.onAuthStateChanged(()=>refreshAuthStatus());}else authStatus.textContent='Konfigurasi Firebase belum disimpan.';}const signIn=$('#astraSignIn');if(signIn)signIn.onclick=async()=>{try{if(!auth)throw new Error('Konfigurasi Firebase belum terbaca. Simpan konfigurasi lalu muat ulang halaman.');const email=$('#astraAuthEmail').value.trim(),password=$('#astraAuthPassword').value;if(!email||!password)throw new Error('Isi email dan password terlebih dahulu.');signIn.disabled=true;if(authStatus)authStatus.textContent='Sedang mencoba login ke Firebase…';await auth.signInWithEmailAndPassword(email,password);refreshAuthStatus();if(authStatus)authStatus.textContent='Login Firebase berhasil. '+(auth.currentUser?.emailVerified?'Email sudah terverifikasi.':'Email belum terverifikasi; kirim verifikasi sebelum memakai Astra AI.');toast('Login Firebase berhasil.');}catch(e){const message=e.code||e.message||'Kesalahan tidak diketahui';if(authStatus)authStatus.textContent='Login gagal: '+message;toast('Login gagal: '+message);}finally{signIn.disabled=false;}};const register=$('#astraRegister');if(register)register.onclick=async()=>{try{if(!auth)throw new Error('Simpan konfigurasi Firebase terlebih dahulu.');const cred=await auth.createUserWithEmailAndPassword($('#astraAuthEmail').value.trim(),$('#astraAuthPassword').value);await cred.user.sendEmailVerification();refreshAuthStatus();toast('Akun dibuat. Periksa email untuk verifikasi.');}catch(e){toast('Pendaftaran gagal: '+(e.code||e.message));}};const signOut=$('#astraSignOut');if(signOut)signOut.onclick=async()=>{if(!auth)return toast('Firebase belum dikonfigurasi.');await auth.signOut();refreshAuthStatus();toast('Logout berhasil.');};const verify=$('#astraVerifyEmail');if(verify)verify.onclick=async()=>{try{if(!auth?.currentUser)throw new Error('Login Firebase terlebih dahulu.');await auth.currentUser.sendEmailVerification();toast('Email verifikasi dikirim.');}catch(e){toast(e.message||'Gagal mengirim verifikasi.');}};const aiSend=$('#astraAiSend');if(aiSend)aiSend.onclick=async()=>{const status=$('#astraAiStatus'),reply=$('#astraAiReply'),message=$('#astraAiMessage').value.trim(),url=$('#astraWorkerUrl').value.trim().replace(/\/$/,'');try{if(!auth?.currentUser)throw new Error('Login Firebase terlebih dahulu.');if(!auth.currentUser.emailVerified)throw new Error('Verifikasi email akun Firebase terlebih dahulu.');if(!url)throw new Error('Isi URL Worker Cloudflare terlebih dahulu.');if(!message)throw new Error('Tulis pesan untuk Astra AI.');localStorage.setItem(AI_WORKER_URL_KEY,url);status.textContent='Menghubungkan ke Worker…';aiSend.disabled=true;const token=await auth.currentUser.getIdToken(true);const sourcePacket=JSON.parse($('#astraContextPacket').value);const source=sourcePacket.project||{};const cut=(v,n)=>String(v??'').slice(0,n);const scope=$('#astraContextScope')?.value||'summary';const episodeNo=Number($('#astraContextEpisode')?.value)||1;const base={id:source.id,name:source.name,description:cut(source.description,240),genre:cut(source.genre,100),workspaceType:source.workspaceType};const chars=source.characters||[],clips=source.clips||[],episodes=source.episodes||[];let detail={};if(scope==='episode'){const ep=episodes.find(e=>Number(e.number)===episodeNo)||episodes[0];if(!ep)throw new Error('Episode tidak ditemukan dalam paket konteks.');const selectedClips=clips.filter(c=>Number(c.episodeNumber||1)===Number(ep.number));const ids=new Set(selectedClips.flatMap(c=>c.characterIds||[]));const selectedChars=chars.filter(c=>ids.has(c.id));detail={episode:{number:ep.number,title:cut(ep.title,120),status:ep.status,synopsis:cut(ep.synopsis,900),masterStoryline:cut(ep.masterStoryline,1200),outline:cut(ep.outline,1200),notes:cut(ep.notes,400)},masterBible:Object.fromEntries(Object.entries(source.masterBible||{}).filter(([k,v])=>typeof v==='string').slice(0,5).map(([k,v])=>[k,cut(v,350)])),storyDevelopment:Object.fromEntries(Object.entries(source.storyDevelopment||{}).filter(([k,v])=>typeof v==='string').slice(0,4).map(([k,v])=>[k,cut(v,300)])),clips:selectedClips.map(c=>({number:c.number,duration:c.duration,title:cut(c.title,120),visual:cut(c.visual,420),shot:cut(c.shot,100),lighting:cut(c.lighting,100),motion:cut(c.motion,120),dialogue:cut(c.dialogue,160),characterIds:c.characterIds||[]})),characters:selectedChars.map(c=>({id:c.id,name:cut(c.name,80),identity:cut(c.identity,160),face:cut(c.face,180),hair:cut(c.hair,100),costume:cut(c.costume,180),accessories:cut(c.accessories,120),voice:cut(c.voice,80),rules:cut(c.rules,200)}))};}else if(scope==='characters'){detail={masterBible:Object.fromEntries(Object.entries(source.masterBible||{}).filter(([k,v])=>typeof v==='string').slice(0,6).map(([k,v])=>[k,cut(v,400)])),characters:chars.map(c=>({id:c.id,name:cut(c.name,80),identity:cut(c.identity,180),face:cut(c.face,240),hair:cut(c.hair,120),body:cut(c.body,120),costume:cut(c.costume,240),accessories:cut(c.accessories,160),visual:cut(c.visual,180),voice:cut(c.voice,80),rules:cut(c.rules,260),referenceAvailability:{front:!!(c.referenceFront||c.referenceImage),side:!!c.referenceSide,fullBody:!!c.referenceFullBody}}))};}else if(scope==='storyboard'){detail={episodes:episodes.map(e=>({number:e.number,title:cut(e.title,100),status:e.status})),clips:clips.map(c=>({episodeNumber:c.episodeNumber,number:c.number,duration:c.duration,title:cut(c.title,100),visual:cut(c.visual,300),shot:cut(c.shot,80),motion:cut(c.motion,80),characterIds:c.characterIds||[]})),characters:chars.map(c=>({id:c.id,name:c.name,identity:cut(c.identity,100),costume:cut(c.costume,120),rules:cut(c.rules,120)}))};}else{detail={masterBible:Object.fromEntries(Object.entries(source.masterBible||{}).filter(([k,v])=>typeof v==='string').slice(0,6).map(([k,v])=>[k,cut(v,350)])),storyDevelopment:Object.fromEntries(Object.entries(source.storyDevelopment||{}).filter(([k,v])=>typeof v==='string').slice(0,5).map(([k,v])=>[k,cut(v,300)])),episodes:episodes.map(e=>({number:e.number,title:cut(e.title,100),status:e.status,synopsis:cut(e.synopsis,180)})),characters:chars.map(c=>({id:c.id,name:c.name,identity:cut(c.identity,90),voice:c.voice})),clips:clips.map(c=>({episodeNumber:c.episodeNumber,number:c.number,title:cut(c.title,90),duration:c.duration}))};}let context=JSON.stringify({schema:'lehan-ai-film-studio/astra-context-v4',scope,project:{...base,...detail}});if(context.length>22000&&scope==='episode'){detail.clips=detail.clips.map(c=>({...c,visual:cut(c.visual,220),dialogue:cut(c.dialogue,80)}));detail.characters=detail.characters.map(c=>({...c,face:cut(c.face,100),costume:cut(c.costume,100),rules:cut(c.rules,100)}));detail.masterBible={};detail.storyDevelopment={};context=JSON.stringify({schema:'lehan-ai-film-studio/astra-context-v4',scope,project:{...base,...detail}});}if(context.length>28000)throw new Error('Konteks '+scope+' masih terlalu besar ('+context.length+' karakter). Pilih konteks lebih khusus atau episode tertentu.');const payload=JSON.stringify({message,context});if(new TextEncoder().encode(payload).byteLength>48*1024)throw new Error('Ukuran permintaan masih melebihi batas 48 KiB.');const response=await fetch(url+'/api/chat',{method:'POST',headers:{'content-type':'application/json','authorization':'Bearer '+token},body:payload});const data=await response.json().catch(()=>({}));if(!response.ok)throw new Error(data.error||('Permintaan gagal ('+response.status+').'));reply.textContent=data.reply||'Tidak ada jawaban.';status.textContent='Berhasil · model '+(data.model||'API')+' · data proyek tidak diubah.';}catch(e){status.textContent='Belum berhasil: '+e.message;}finally{aiSend.disabled=false;}};const scopeSelect=$('#astraContextScope'),episodeWrap=$('#astraEpisodePickerWrap');if(scopeSelect&&episodeWrap){const updateScope=()=>{episodeWrap.style.display=scopeSelect.value==='episode'?'block':'none';};scopeSelect.onchange=updateScope;updateScope();}const aiClear=$('#astraAiClear');if(aiClear)aiClear.onclick=()=>{$('#astraAiReply').textContent='Jawaban AI akan tampil di sini.';$('#astraAiStatus').textContent='Hasil dibersihkan.';};const contextCopy=$('#copyAstraContext');if(contextCopy)contextCopy.onclick=async()=>{try{await navigator.clipboard.writeText($('#astraContextPacket').value);toast('Paket konteks berhasil disalin.')}catch{toast('Clipboard tidak tersedia. Gunakan tombol unduh JSON.')}};const contextDownload=$('#downloadAstraContext');if(contextDownload)contextDownload.onclick=()=>downloadText('lehan-ai-film-studio-astra-context.json',$('#astraContextPacket').value,'application/json');document.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>setView(b.dataset.go));const readMasterStory=()=>({logline:$('#storyLogline').value.trim(),synopsis:$('#storySynopsis').value.trim(),conflict:$('#storyConflict').value.trim(),themes:$('#storyThemes').value.trim(),notes:$('#storyNotes').value.trim()});const saveStory=$('#saveStoryDevelopment');if(saveStory)saveStory.onclick=()=>{project().storyDevelopment={...(project().storyDevelopment||{}),...readMasterStory()};if(save())toast('Master Storyline tersimpan.');};const newEpisode=$('#newEpisode');if(newEpisode)newEpisode.onclick=()=>{const p=project(),eps=getProjectEpisodes(p),number=Math.max(0,...eps.map(x=>Number(x.number)||0))+1;const ep={id:uid(),number,title:'Episode '+number,synopsis:'',masterStoryline:'',outline:'',status:'planning',notes:''};eps.push(ep);editingEpisodeId=ep.id;if(save()){render();toast('Episode baru ditambahkan.');}};document.querySelectorAll('[data-edit-episode]').forEach(b=>b.onclick=()=>{editingEpisodeId=b.dataset.editEpisode;render()});const readEpisode=()=>({number:Math.max(1,Number($('#episodeNumber').value)||1),title:$('#episodeTitle').value.trim(),status:$('#episodeStatus').value,synopsis:$('#episodeSynopsis').value.trim(),masterStoryline:$('#episodeMasterStoryline').value.trim(),outline:$('#episodeOutline').value.trim(),notes:$('#episodeNotes').value.trim()});const saveEpisode=$('#saveEpisode');if(saveEpisode)saveEpisode.onclick=()=>{const p=project(),ep=getProjectEpisodes(p).find(x=>x.id===editingEpisodeId);if(!ep)return;const data=readEpisode(),used=p.clips.some(c=>(Number(c.episodeNumber)||1)===Number(ep.number));if(used&&data.number!==ep.number){toast('Nomor episode tidak dapat diubah karena sudah dipakai klip storyboard.');return;}if(getProjectEpisodes(p).some(x=>x.id!==ep.id&&Number(x.number)===data.number)){toast('Nomor episode sudah digunakan. Pilih nomor lain.');return;}if(!data.title){toast('Judul episode wajib diisi.');return;}Object.assign(ep,data);if(save()){render();toast('Data episode tersimpan.');}};const sendEpisodeOutline=$('#sendEpisodeOutline');if(sendEpisodeOutline)sendEpisodeOutline.onclick=()=>{const p=project(),ep=getProjectEpisodes(p).find(x=>x.id===editingEpisodeId);if(!ep)return;const data=readEpisode();Object.assign(ep,data);if(!data.outline){toast('Isi outline adegan terlebih dahulu.');return;}if(!save())return;setView('storyboard');$('#directorEpisodeNumber').value=ep.number;$('#directorEpisodeTitle').value=ep.title;$('#directorScenes').value=ep.outline;toast('Outline episode dimuat ke Storyboard Director. Periksa sebelum membuat klip.');};const np=$('#newProject');if(np)np.onclick=()=>openProject();document.querySelectorAll('[data-open-project]').forEach(b=>b.onclick=()=>{const target=state.projects.find(p=>p.id===b.dataset.openProject);if(!target){toast('Proyek tidak ditemukan.');return;}state.activeProjectId=target.id;if(!save()){toast('Proyek gagal dibuka karena penyimpanan lokal bermasalah.');return;}selectedFolderEpisodeNumber=null;setView('filmFolders');toast('Folder proyek '+target.name+' dibuka.');});document.querySelectorAll('[data-open-episode-folder]').forEach(b=>b.onclick=()=>{selectedFolderEpisodeNumber=Number(b.dataset.openEpisodeFolder);setView('storyboard');});document.querySelectorAll('[data-edit-project]').forEach(b=>b.onclick=()=>openProject(b.dataset.editProject));document.querySelectorAll('[data-dashboard-delete-project]').forEach(b=>b.onclick=()=>{const target=state.projects.find(p=>p.id===b.dataset.dashboardDeleteProject);if(!target)return toast('Proyek tidak ditemukan.');if(state.projects.length===1)return toast('Minimal satu proyek harus tersedia.');const phrase='HAPUS '+target.name;if(!confirm('AREA PENGHAPUSAN\n\nAnda akan menghapus proyek "'+target.name+'" beserta seluruh karakter dan '+target.clips.length+' klip dari penyimpanan proyek lokal. Tindakan ini tidak dapat dibatalkan.\n\nTekan OK hanya jika Anda yakin.'))return;const previous=structuredClone(state);state.projects=state.projects.filter(p=>p.id!==target.id);if(state.activeProjectId===target.id)state.activeProjectId=state.projects[0].id;if(!save()){state.projects=previous.projects;state.activeProjectId=previous.activeProjectId;return toast('Penghapusan gagal; data sebelumnya dipulihkan.');}render();toast('Proyek '+target.name+' dihapus dari data proyek lokal.');});document.querySelectorAll('[data-dashboard-delete-clip]').forEach(b=>b.onclick=()=>{const pr=state.projects.find(p=>p.id===b.dataset.dashboardDeleteClip),sel=document.querySelector('[data-delete-clip-select="'+b.dataset.dashboardDeleteClip+'"]'),clip=pr?.clips.find(c=>c.id===sel?.value);if(!pr||!clip)return toast('Pilih klip yang benar terlebih dahulu.');if(!confirm('AREA PENGHAPUSAN\n\nHapus Episode '+(clip.episodeNumber||1)+' · Klip '+String(clip.number).padStart(2,'0')+' — "'+clip.title+'" dari proyek "'+pr.name+'"?\n\nTindakan ini tidak dapat dibatalkan.'))return;const previous=structuredClone(pr.clips);pr.clips=pr.clips.filter(c=>c.id!==clip.id);if(!save()){pr.clips=previous;return toast('Penghapusan gagal; klip dipulihkan.');}render();toast('Klip dihapus dari proyek lokal.');});
const relinkRefs=$('#relinkCharacterReferences');if(relinkRefs)relinkRefs.onclick=async()=>{relinkRefs.disabled=true;try{const result=await syncApprovedCharacterReferences();const count=result?.linked||0;toast(count?count+' gambar referensi berhasil dihubungkan ulang.': 'Tidak ditemukan gambar berstatus Disetujui sebagai acuan pada pustaka proyek ini. Impor backup yang memuat referenceAssets untuk pemulihan.');}catch(err){toast('Pemulihan referensi gagal: '+(err.message||'kesalahan pustaka'));}finally{relinkRefs.disabled=false;}};const repairAll=$('#repairAllCharacters');if(repairAll)repairAll.onclick=()=>{if(confirm('Rapikan struktur seluruh profil karakter PUTRI TUJUH? Deskripsi terstruktur dan aturan kontinuitas akan diseragamkan berdasarkan referensi resmi. Gambar, referensi, ID karakter, voice mapping, dan storyboard tidak diubah.'))repairAllPutriTujuhCharacters({force:true})};const nc=$('#newCharacter');if(nc)nc.onclick=()=>openCharacter();document.querySelectorAll('[data-download-character]').forEach(b=>b.onclick=()=>{const character=project().characters.find(x=>x.id===b.dataset.downloadCharacter),image=character?.referenceFront||character?.referenceImage;if(image)downloadDataUrl(`${character.name.toLowerCase().replace(/[^a-z0-9]+/g,'-')}-reference.jpg`,image)});
document.querySelectorAll('[data-download-character-side]').forEach(b=>b.onclick=()=>{const x=project().characters.find(x=>x.id===b.dataset.downloadCharacterSide);if(x?.referenceSide)downloadDataUrl(x.name+'-side.jpg',x.referenceSide)});
document.querySelectorAll('[data-download-character-full]').forEach(b=>b.onclick=()=>{const x=project().characters.find(x=>x.id===b.dataset.downloadCharacterFull);if(x?.referenceFullBody)downloadDataUrl(x.name+'-full-body.jpg',x.referenceFullBody)});document.querySelectorAll('[data-recover-character]').forEach(b=>b.onclick=()=>recoverCharacterFields(b.dataset.recoverCharacter));document.querySelectorAll('[data-edit-character]').forEach(b=>b.onclick=()=>openCharacter(b.dataset.editCharacter));document.querySelectorAll('[data-delete-character]').forEach(b=>b.onclick=()=>{if(confirm('Hapus karakter ini?')){const p=project();p.characters=p.characters.filter(c=>c.id!==b.dataset.deleteCharacter);p.clips.forEach(c=>{c.characterIds=c.characterIds.filter(id=>id!==b.dataset.deleteCharacter);c.voiceCharacterIds=(c.voiceCharacterIds||[]).filter(id=>id!==b.dataset.deleteCharacter)});save();render()}});
const ncl=$('#newClip');if(ncl)ncl.onclick=()=>openClip();const generateStoryboard=$('#generateStoryboard');if(generateStoryboard)generateStoryboard.onclick=()=>{const p=project(),scenes=$('#directorScenes').value.split(/\r?\n/).map(x=>x.trim()).filter(Boolean);if(!scenes.length){$('#directorStatus').textContent='Masukkan minimal satu adegan, masing-masing pada baris terpisah.';return}const episodeNumber=Math.max(1,Number($('#directorEpisodeNumber').value)||1),episodeTitle=$('#directorEpisodeTitle').value.trim()||('Episode '+episodeNumber),isPutriTujuh=/putri tujuh/i.test(p.name||''),duration=isPutriTujuh?10:Math.min(120,Math.max(1,Number($('#directorDuration').value)||10));if(isPutriTujuh&&scenes.length>20){$('#directorStatus').textContent='Maksimal 20 adegan untuk satu episode PUTRI TUJUH. Pecah daftar dan periksa nomor klip sebelum membuat draft.';return}if(isPutriTujuh)$('#directorDuration').value='10';const existing=p.clips.filter(c=>(Number(c.episodeNumber)||1)===episodeNumber),used=new Set(existing.map(c=>Number(c.number))),requested=new Set();let next=Math.max(0,...existing.map(c=>Number(c.number)||0))+1;const numbered=[];for(const line of scenes){const match=line.match(/^(?:KLIP|CLIP)\s*0*(\d+)\s*[—–:-]?\s*/i);let number=match?Number(match[1]):next;while(!match&&used.has(number))number++;if(!Number.isInteger(number)||number<1||(isPutriTujuh&&number>20)){$('#directorStatus').textContent='Nomor klip tidak valid: '+line+'. Standar episode PUTRI TUJUH adalah KLIP 01–20.';return}if(used.has(number)||requested.has(number)){$('#directorStatus').textContent='Nomor KLIP '+String(number).padStart(2,'0')+' sudah ada atau terduplikasi. Draft dibatalkan agar sistem tidak mengubah nomor storyline secara diam-diam.';return}requested.add(number);used.add(number);if(!match)next=number+1;const title=line.replace(/^(?:KLIP|CLIP)\s*0*\d+\s*[—–:-]?\s*/i,'').trim()||line;numbered.push({number,title});}const drafts=numbered.map(({number,title})=>({id:uid(),episodeNumber,episodeTitle,number,duration,title,visual:'Adegan berdasarkan Master Storyline: '+title+'. Kembangkan visual hanya sesuai informasi cerita yang disetujui; jangan menambahkan peristiwa baru.',shot:'Pilih shot size dan komposisi yang jelas; pertahankan format sinematik 16:9.',motion:'Gerakan kamera halus dan termotivasi oleh aksi adegan. Jangan menambahkan aksi yang tidak tercantum.',lighting:'Ikuti Master Bible dan kesinambungan color grading antar-klip.',dialogue:'',sfx:'',music:'',bgm:'',ambience:'',sfxCues:'',foley:'',mix:'',transition:'Akhiri pada frame koheren untuk disambungkan ke adegan berikutnya.',audio:'',characterIds:[],voiceCharacterIds:[]}));p.clips.push(...drafts);if(!save()){p.clips.splice(-drafts.length,drafts.length);$('#directorStatus').textContent='Penyimpanan gagal. Draft dibatalkan dan data sebelumnya dipertahankan.';return}render();toast(drafts.length+' draft klip berhasil dibuat tanpa mengubah nomor storyline. Lengkapi detail setiap klip.');};document.querySelectorAll('[data-edit-clip]').forEach(b=>b.onclick=()=>openClip(b.dataset.editClip));document.querySelectorAll('[data-use-clip]').forEach(b=>b.onclick=()=>{const s=$('#promptClip');s.value=b.dataset.useClip;s.dispatchEvent(new Event('change'));$('#promptOutput').scrollIntoView({behavior:'smooth',block:'center'})});
const ps=$('#promptClip');if(ps)ps.onchange=()=>{const c=project().clips.find(x=>x.id===ps.value);renderClipReferenceGuide(c,project());$('#promptOutput').textContent=c?buildPrompt(c,project()):'Pilih salah satu klip untuk menghasilkan prompt visual.';$('#narrationOutput').textContent=c?(c.narration||'Klip ini belum memiliki narasi tertulis.'): 'Narasi per klip akan tampil di sini.';$('#copyNarration').disabled=!c||!c.narration;$('#downloadNarration').disabled=!c||!c.narration;$('#audioPromptOutput').textContent=c?buildAudioPrompt(c,project()):'Audio cue sheet akan tampil setelah klip dipilih.';$('#promptQualityOutput').innerHTML=c?promptQualityAudit(c,project()):'<p class="small-note">Pilih klip untuk menjalankan pemeriksaan prompt.</p>';$('#copyPrompt').disabled=!c;$('#downloadPrompt').disabled=!c;$('#copyAudioPrompt').disabled=!c;$('#downloadAudioPrompt').disabled=!c};const cn=$('#copyNarration');if(cn)cn.onclick=async()=>{try{await navigator.clipboard.writeText($('#narrationOutput').textContent);toast('Narasi klip berhasil disalin.')}catch{toast('Clipboard tidak tersedia pada browser ini.')}};const dn=$('#downloadNarration');if(dn)dn.onclick=()=>{const label=$('#promptClip').selectedOptions[0]?.textContent||'klip';const no=(label.split(' · ')[0]||'klip').replace(/[^a-z0-9-]/gi,'');downloadText('narasi-terpisah-'+no+'.txt',$('#narrationOutput').textContent)};const cp=$('#copyPrompt');if(cp)cp.onclick=async()=>{try{await navigator.clipboard.writeText($('#promptOutput').textContent);toast('Prompt berhasil disalin.')}catch{toast('Clipboard tidak tersedia pada browser ini.')}};const dl=$('#downloadPrompt');if(dl)dl.onclick=()=>downloadText(`prompt-klip-${$('#promptClip').selectedOptions[0].textContent.split(' · ')[0]}.txt`,$('#promptOutput').textContent);const ca=$('#copyAudioPrompt');if(ca)ca.onclick=async()=>{try{await navigator.clipboard.writeText($('#audioPromptOutput').textContent);toast('CapCut Audio Cue Sheet berhasil disalin.')}catch{toast('Clipboard tidak tersedia pada browser ini.')}};const da=$('#downloadAudioPrompt');if(da)da.onclick=()=>{const clipLabel=$('#promptClip').selectedOptions[0]?.textContent||'klip';const clipNo=(clipLabel.split(' · ')[0]||'klip').replace(/[^a-z0-9-]/gi,'');downloadText(`capcut-audio-cue-sheet-${clipNo}.txt`,$('#audioPromptOutput').textContent)}}
function openProject(id){editingProject=id||null;const p=state.projects.find(x=>x.id===id);$('#projectDialogTitle').textContent=p?'Ubah proyek':'Proyek baru';$('#projectName').value=p?.name||'';$('#projectDescription').value=p?.description||'';$('#projectGenre').value=p?.genre||'';$('#projectType').value=p?.workspaceType||'creator';$('#generationMode').value=p?.generationMode||'hybrid';const bible=p?.masterBible||{};$('#bibleSetting').value=bible.setting||'';$('#bibleVisual').value=bible.visualStyle||'';$('#bibleLanguage').value=bible.languageRules||'';$('#bibleContinuity').value=bible.continuity||'';$('#projectDialog').showModal()}
$('#projectForm').onsubmit=e=>{e.preventDefault();const data={name:$('#projectName').value.trim(),description:$('#projectDescription').value.trim(),genre:$('#projectGenre').value.trim(),workspaceType:$('#projectType').value,generationMode:$('#generationMode').value,masterBible:{setting:$('#bibleSetting').value.trim(),visualStyle:$('#bibleVisual').value.trim(),languageRules:$('#bibleLanguage').value.trim(),continuity:$('#bibleContinuity').value.trim()}};if(!data.name)return;const previous=structuredClone(state);let p=state.projects.find(x=>x.id===editingProject);if(p)Object.assign(p,data);else{p={id:uid(),...data,createdAt:new Date().toISOString(),characters:[],clips:[]};state.projects.push(p);state.activeProjectId=p.id}if(!save()){state=previous;return}$('#projectDialog').close();render();toast('Proyek tersimpan.')};

function renderCharacterImagePreview(){const box=$('#characterImagePreview');if(!box)return;box.innerHTML=pendingCharacterImage?'<img src="'+pendingCharacterImage+'" alt="Preview referensi karakter">':'Belum ada gambar referensi.'}
$('#characterImage').onchange=async e=>{const file=e.target.files?.[0];if(!file)return;if(!file.type.startsWith('image/')){toast('Pilih file gambar yang valid.');return}try{pendingCharacterImage=await compressCharacterImage(file);pendingCharacterImages.front=pendingCharacterImage;renderCharacterImagePreview();toast('Referensi depan siap disimpan.')}catch(err){toast('Gambar tidak dapat diproses.')}};
function renderCharacterAnglePreviews(){[['side','characterSidePreview'],['fullBody','characterFullBodyPreview']].forEach(([key,id])=>{const el=$('#'+id);if(el)el.innerHTML=pendingCharacterImages[key]?'<img src="'+pendingCharacterImages[key]+'" alt="Referensi '+key+'">':'Belum ada gambar.'})}
$('#characterSideImage').onchange=async e=>{const file=e.target.files?.[0];if(!file)return;try{pendingCharacterImages.side=await compressCharacterImage(file);renderCharacterAnglePreviews()}catch(err){toast('Referensi samping gagal diproses.')}};
$('#characterCostumeImageEp1').onchange=async e=>{const file=e.target.files?.[0];if(!file)return;try{pendingCharacterImages.costumeEp1=await compressCharacterImage(file);$('#characterCostumePreviewEp1').innerHTML='<img src="'+pendingCharacterImages.costumeEp1+'" alt="Kostum Episode 1">';toast('Referensi kostum Episode 1 siap disimpan.')}catch(err){toast('Referensi kostum Episode 1 gagal diproses.')}};
$('#characterCostumeImageEp2').onchange=async e=>{const file=e.target.files?.[0];if(!file)return;try{pendingCharacterImages.costumeEp2=await compressCharacterImage(file);$('#characterCostumePreviewEp2').innerHTML='<img src="'+pendingCharacterImages.costumeEp2+'" alt="Kostum Episode 2">';toast('Referensi kostum Episode 2 siap disimpan.')}catch(err){toast('Referensi kostum Episode 2 gagal diproses.')}};
$('#characterFullBodyImage').onchange=async e=>{const file=e.target.files?.[0];if(!file)return;try{pendingCharacterImages.fullBody=await compressCharacterImage(file);renderCharacterAnglePreviews()}catch(err){toast('Referensi seluruh tubuh gagal diproses.')}};
$('#removeCharacterSideImage').onclick=()=>{pendingCharacterImages.side='';$('#characterSideImage').value='';renderCharacterAnglePreviews()};
$('#removeCharacterFullBodyImage').onclick=()=>{pendingCharacterImages.fullBody='';$('#characterFullBodyImage').value='';renderCharacterAnglePreviews()};
const removeFrontCharacterImage=$('#removeCharacterImage');if(removeFrontCharacterImage)removeFrontCharacterImage.onclick=()=>{pendingCharacterImage='';if(typeof pendingCharacterImages!=='undefined')pendingCharacterImages.front='';$('#characterImage').value='';renderCharacterImagePreview()};
function compressCharacterImage(file){return new Promise((resolve,reject)=>{const reader=new FileReader();reader.onerror=reject;reader.onload=()=>{const img=new Image();img.onerror=reject;img.onload=()=>{const max=900,scale=Math.min(1,max/Math.max(img.width,img.height)),canvas=document.createElement('canvas');canvas.width=Math.round(img.width*scale);canvas.height=Math.round(img.height*scale);canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height);resolve(canvas.toDataURL('image/jpeg',.76))};img.src=reader.result};reader.readAsDataURL(file)})}
let pendingCharacterImages={front:'',side:'',fullBody:'',costumeEp1:'',costumeEp2:''};
function openCharacter(id){editingCharacter=id||null;const c=project().characters.find(x=>x.id===id);$('#characterDialogTitle').textContent=c?'Ubah karakter':'Karakter baru';$('#characterName').value=c?.name||'';pendingCharacterImages={front:c?.referenceFront||c?.referenceImage||'',side:c?.referenceSide||'',fullBody:c?.referenceFullBody||'',costumeEp1:c?.episodeCostumeReferences?.['1']||'',costumeEp2:c?.episodeCostumeReferences?.['2']||''};pendingCharacterImage=pendingCharacterImages.front;renderCharacterImagePreview();$('#characterImage').value='';$('#characterSideImage').value='';$('#characterFullBodyImage').value='';$('#characterIdentity').value=c?.identity||'';$('#characterFace').value=c?.face||'';$('#characterHair').value=c?.hair||'';$('#characterBody').value=c?.body||'';$('#characterCostume').value=c?.costume||'';$('#characterCostumeEp1').value=c?.episodeCostumes?.['1']||(isPrinceEmpang(c)?'Busana kerajaan Melayu merah marun tua bersulam emas, mengikuti gambar referensi resmi Master Character Sheet Revisi 02. Perubahan khusus Episode 1 hanya jika ditetapkan dan disetujui dalam Master Storyline.':'');$('#characterCostumeEp2').value=c?.episodeCostumes?.['2']||(isPrinceEmpang(c)?'Busana kerajaan Melayu merah marun tua bersulam emas, mengikuti gambar referensi resmi Master Character Sheet Revisi 02. Perubahan khusus Episode 2 hanya jika ditetapkan dan disetujui dalam Master Storyline.':'');$('#characterCostumeImageEp1').value='';$('#characterCostumeImageEp2').value='';$('#characterCostumePreviewEp1').innerHTML=pendingCharacterImages.costumeEp1?'<img src="'+pendingCharacterImages.costumeEp1+'" alt="Kostum Episode 1">':'Belum ada referensi kostum Episode 1.';$('#characterCostumePreviewEp2').innerHTML=pendingCharacterImages.costumeEp2?'<img src="'+pendingCharacterImages.costumeEp2+'" alt="Kostum Episode 2">':'Belum ada referensi kostum Episode 2.';$('#characterAccessories').value=c?.accessories||'';$('#characterVisual').value=c?.visual||'';$('#characterVoice').value=c?.voice||'';$('#characterRules').value=c?.rules||'';renderCharacterAnglePreviews();$('#characterDialog').showModal()}
$('#characterForm').onsubmit=e=>{e.preventDefault();const data={name:$('#characterName').value.trim(),identity:$('#characterIdentity').value.trim(),face:$('#characterFace').value.trim(),hair:$('#characterHair').value.trim(),body:$('#characterBody').value.trim(),costume:$('#characterCostume').value.trim(),episodeCostumes:{'1':$('#characterCostumeEp1').value.trim(),'2':$('#characterCostumeEp2').value.trim()},episodeCostumeReferences:{'1':pendingCharacterImages.costumeEp1||'','2':pendingCharacterImages.costumeEp2||''},accessories:$('#characterAccessories').value.trim(),visual:$('#characterVisual').value.trim(),voice:$('#characterVoice').value.trim(),rules:$('#characterRules').value.trim(),referenceFront:pendingCharacterImages.front||pendingCharacterImage,referenceSide:pendingCharacterImages.side,referenceFullBody:pendingCharacterImages.fullBody,referenceImage:pendingCharacterImages.front||pendingCharacterImage};const p=project(),previous=structuredClone(p.characters);let c=p.characters.find(x=>x.id===editingCharacter);if(c)Object.assign(c,data);else p.characters.push({id:uid(),...data});if(!save()){p.characters=previous;return}$('#characterDialog').close();render();toast('Master Character Sheet tersimpan.')};
function openClip(id){editingClip=id||null;const c=project().clips.find(x=>x.id===id);const folderEpisode=getProjectEpisodes(project()).find(e=>Number(e.number)===Number(selectedFolderEpisodeNumber));$('#clipDialogTitle').textContent=c?'Ubah klip':'Klip baru';$('#clipEpisodeNumber').value=c?.episodeNumber??(folderEpisode?.number||1);$('#clipEpisodeTitle').value=c?.episodeTitle||folderEpisode?.title||'Episode 1';$('#clipNumber').value=c?.number??(Math.max(0,...project().clips.filter(x=>(x.episodeNumber||1)===(c?.episodeNumber||1)).map(x=>x.number))+1);$('#clipDuration').value=c?.duration??10;$('#clipTitle').value=c?.title||'';$('#clipVisual').value=c?.visual||'';$('#clipShot').value=c?.shot||'';$('#clipLighting').value=c?.lighting||'';$('#clipMotion').value=c?.motion||'';$('#clipDialogue').value=c?.dialogue||'';$('#clipNarration').value=c?.narration||'';$('#clipSfx').value=c?.sfx||'';$('#clipMusic').value=c?.music||'';$('#clipTransition').value=c?.transition||'';$('#clipAudio').value=c?.audio||'';$('#clipBgm').value=c?.bgm||c?.music||'';$('#clipAmbience').value=c?.ambience||'';$('#clipSfxCues').value=c?.sfxCues||c?.sfx||'';$('#clipFoley').value=c?.foley||'';$('#clipMix').value=c?.mix||c?.audio||'';$('#clipCharacters').innerHTML=project().characters.filter(x=>!isNarrator(x)).map(x=>`<option value="${x.id}" ${(c?.characterIds||[]).includes(x.id)?'selected':''}>${esc(x.name)}</option>`).join('');$('#clipVoiceCharacters').innerHTML=project().characters.map(x=>`<option value="${x.id}" ${((c?.voiceCharacterIds||[]).includes(x.id)||((c?.characterIds||[]).includes(x.id)&&isNarrator(x)))?'selected':''}>${esc(x.name)}</option>`).join('');$('#clipDialog').showModal()}
$('#clipForm').onsubmit=e=>{e.preventDefault();const p=project(),data={episodeNumber:Number($('#clipEpisodeNumber').value)||1,episodeTitle:$('#clipEpisodeTitle').value.trim()||('Episode '+($('#clipEpisodeNumber').value||1)),number:Number($('#clipNumber').value),duration:Number($('#clipDuration').value),title:$('#clipTitle').value.trim(),visual:$('#clipVisual').value.trim(),shot:$('#clipShot').value.trim(),lighting:$('#clipLighting').value.trim(),motion:$('#clipMotion').value.trim(),dialogue:$('#clipDialogue').value.trim(),narration:$('#clipNarration').value.trim(),sfx:$('#clipSfx').value.trim(),music:$('#clipMusic').value.trim(),transition:$('#clipTransition').value.trim(),audio:$('#clipAudio').value.trim(),bgm:$('#clipBgm').value.trim(),ambience:$('#clipAmbience').value.trim(),sfxCues:$('#clipSfxCues').value.trim(),foley:$('#clipFoley').value.trim(),mix:$('#clipMix').value.trim(),characterIds:[...$('#clipCharacters').selectedOptions].map(x=>x.value),voiceCharacterIds:[...$('#clipVoiceCharacters').selectedOptions].map(x=>x.value)};if(!data.title)return;if(/putri tujuh/i.test(p.name||'')&&data.duration!==10){toast('Standar produksi PUTRI TUJUH menetapkan setiap klip tepat 10 detik.');return;}const previous=structuredClone(p.clips);let c=p.clips.find(x=>x.id===editingClip);if(c)Object.assign(c,data);else p.clips.push({id:uid(),...data});if(!save()){p.clips=previous;return}$('#clipDialog').close();render();toast('Klip storyboard tersimpan.')};
$('#exportBtn').onclick=async()=>{const p=project();if(!p)return toast('Tidak ada proyek aktif.');try{const all=window.LPPReferenceLibrary?.exportAll?await window.LPPReferenceLibrary.exportAll():[];const referenceAssets=all.filter(x=>x.projectId===p.id);downloadText(`${p.name.toLowerCase().replace(/[^a-z0-9]+/g,'-')}-lpp-project.json`,JSON.stringify({schemaVersion:3,exportedAt:new Date().toISOString(),activeProjectId:p.id,projects:[p],referenceAssets},null,2),'application/json');toast('Ekspor proyek lengkap: '+referenceAssets.length+' aset referensi.')}catch(err){toast('Ekspor proyek gagal: '+(err.message||'kesalahan pustaka referensi.'))}};
$('#backupBtn').onclick=async()=>{try{const referenceAssets=window.LPPReferenceLibrary?.exportAll?await window.LPPReferenceLibrary.exportAll():[];downloadText('lehan-ai-film-studio-workspace-backup.json',JSON.stringify({schemaVersion:3,exportedAt:new Date().toISOString(),activeProjectId:state.activeProjectId,projects:state.projects,referenceAssets},null,2),'application/json');toast('Backup lengkap disiapkan: proyek, karakter, storyboard, dan '+referenceAssets.length+' aset pustaka referensi.')}catch(err){toast('Backup gagal: '+(err.message||'pustaka referensi tidak dapat dibaca.'))}};
$('#importBtn').onclick=()=>$('#importFile').click();
$('#importFile').onchange=async e=>{
 const file=e.target.files?.[0];if(!file)return;
 try{
  if(file.size>100*1024*1024)throw new Error('File melebihi batas 100 MB. Pecah backup menjadi beberapa proyek atau kurangi ukuran gambar referensi.');
  const data=JSON.parse(await file.text());
  const sourceProjects=Array.isArray(data?.projects)?data.projects:[data];
  const validProject=p=>p&&typeof p==='object'&&!Array.isArray(p)&&typeof p.name==='string'&&p.name.trim()&&Array.isArray(p.characters)&&Array.isArray(p.clips)&&p.characters.every(c=>c&&typeof c==='object'&&!Array.isArray(c))&&p.clips.every(c=>c&&typeof c==='object'&&!Array.isArray(c));
  if(!sourceProjects.length||!sourceProjects.every(validProject))throw new Error('Struktur JSON tidak valid. Setiap proyek harus memiliki nama, daftar karakter, dan daftar klip yang benar.');
  const sourceIds=sourceProjects.map(p=>p.id).filter(Boolean);
  if(new Set(sourceIds).size!==sourceIds.length)throw new Error('Backup memuat ID proyek ganda. Pemulihan dibatalkan agar aset tidak tertaut ke proyek yang salah.');
  const candidate=structuredClone(state),projectIdMap=new Map(),restored=[];
  const assets=Array.isArray(data.referenceAssets)?data.referenceAssets.slice():[];
  const embeddedByData=new Map(),imageFields=['referenceImage','referenceFront','referenceSide','referenceFullBody'];
  sourceProjects.forEach(source=>{
   const p=structuredClone(source),oldProjectId=p.id;
   p.id=oldProjectId||uid();if(oldProjectId)projectIdMap.set(oldProjectId,p.id);
   (p.characters||[]).forEach(c=>{
    const addEmbedded=(value,label,category)=>{
     if(typeof value!=='string'||!/^data:image\//i.test(value))return;
     if(!/^data:image\/(png|jpeg|webp);base64,/i.test(value))throw new Error('Salah satu gambar karakter tertanam memiliki format tidak valid. Backup tidak diubah.');
     const embeddedKey=p.id+'::'+value;let assetId=embeddedByData.get(embeddedKey);
     if(!assetId){assetId='embedded-'+uid()+'-'+assets.length;embeddedByData.set(embeddedKey,assetId);assets.push({id:assetId,projectId:p.id,title:(c.name||'Karakter')+' — '+label,category,episode:'all',clips:'',characters:c.name||'',status:label==='referensi depan'?'Disetujui sebagai acuan':'Menunggu verifikasi',note:'Dipulihkan dari referensi gambar yang tertanam dalam data karakter pada backup.',sourceType:'Foto referensi produksi',sourceName:'Backup Workspace',verifiedBy:'',createdAt:new Date().toISOString(),dataUrl:value});}
    };
    imageFields.forEach(field=>{addEmbedded(c[field],field==='referenceSide'?'referensi samping':field==='referenceFullBody'?'referensi seluruh tubuh':'referensi depan','Karakter');if(typeof c[field]==='string'&&/^data:image\//i.test(c[field]))c[field]='';});
    if(c.episodeCostumeReferences&&typeof c.episodeCostumeReferences==='object'){
     Object.keys(c.episodeCostumeReferences).forEach(k=>{const value=c.episodeCostumeReferences[k];addEmbedded(value,'referensi kostum Episode '+k,'Kostum dan tekstil');if(typeof value==='string'&&/^data:image\//i.test(value))c.episodeCostumeReferences[k]='';});
    }
   });
   const stripInlineImages=value=>{if(Array.isArray(value))return value.map(stripInlineImages);if(value&&typeof value==='object'){Object.keys(value).forEach(k=>{value[k]=stripInlineImages(value[k]);});return value;}return typeof value==='string'&&(/^(?:data:image\/(?:png|jpeg|webp);base64,|blob:)/i.test(value))?'':value;};
   stripInlineImages(p);
   const existingIndex=candidate.projects.findIndex(x=>x.id===p.id);
   if(existingIndex>=0)candidate.projects[existingIndex]=p;else candidate.projects.push(p);
   restored.push(p);
  });
  const requestedActive=data.activeProjectId?projectIdMap.get(data.activeProjectId)||data.activeProjectId:'';
  if(requestedActive&&candidate.projects.some(p=>p.id===requestedActive))candidate.activeProjectId=requestedActive;
  else if(restored.length)candidate.activeProjectId=restored[restored.length-1].id;
  const mappedAssets=assets.map(asset=>({...asset,projectId:projectIdMap.get(asset.projectId)||asset.projectId}));
  const library=window.LPPReferenceLibrary;
  if(!library?.restoreAllSafely)throw new Error('Fitur restore bertahap belum siap. Data proyek dan gambar lama tidak diubah.');
  const result=await library.restoreAllSafely(mappedAssets,()=>{
   if(!save(candidate))throw new Error('Pemulihan dibatalkan karena penyimpanan data proyek tidak cukup. Data proyek lama tetap dipertahankan.');
   state=candidate;setView('dashboard');return true;
  });
  toast('Pemulihan berhasil: '+restored.length+' proyek diproses; '+result.assets+' gambar referensi ditambahkan tanpa menimpa aset lama.');
  syncApprovedCharacterReferences().catch(err=>console.warn('Sinkronisasi referensi karakter ditunda:',err));
 }catch(err){toast(err.message||'File JSON tidak valid.');}
 finally{e.target.value='';}
};
/* Safe additive episode-package import: never replaces the project or other episodes. */
$('#importEpisodePackageBtn').onclick=()=>$('#importEpisodePackageFile').click();
$('#importEpisodePackageFile').onchange=async e=>{
 const file=e.target.files?.[0];if(!file)return;
 try{
  if(file.size>25*1024*1024)throw new Error('Paket episode melebihi batas 25 MB. Referensi gambar tetap dikelola melalui Master Reference Library.');
  const data=JSON.parse(await file.text());
  if(data?.type!=='lehan-ai-film-studio-episode-package'||data?.schemaVersion!==1)throw new Error('Format paket episode tidak dikenali. Gunakan JSON Paket Episode Lehan AI Film Studio versi 1.');
  const ep=data.episode,clips=data.clips;
  if(!ep||!Number.isInteger(Number(ep.number))||Number(ep.number)<2||!String(ep.title||'').trim())throw new Error('Identitas episode tidak valid.');
  if(!Array.isArray(clips)||clips.length!==20)throw new Error('Paket PUTRI TUJUH harus berisi tepat 20 klip. Data lokal tidak diubah.');
  const sorted=[...clips].sort((a,b)=>Number(a.number)-Number(b.number));
  for(let i=0;i<20;i++){
   const c=sorted[i];
   if(Number(c.number)!==i+1||Number(c.duration)!==10||!String(c.title||'').trim())throw new Error('Validasi gagal pada klip '+String(i+1).padStart(2,'0')+'. Paket harus memiliki nomor 01–20, judul, dan durasi 10 detik.');
   if(c.characterNames!==undefined&&!Array.isArray(c.characterNames))throw new Error('Daftar karakter pada klip '+(i+1)+' tidak valid.');
   if(c.voiceCharacterNames!==undefined&&!Array.isArray(c.voiceCharacterNames))throw new Error('Daftar voice mapping pada klip '+(i+1)+' tidak valid.');
   if(!Array.isArray(c.referenceRequirements)||!c.referenceRequirements.length||c.referenceRequirements.some(r=>!r||!String(r.kind||'').trim()||!String(r.title||'').trim()||!Array.isArray(r.matchTerms)||!r.matchTerms.length||!String(r.status||'').trim()))throw new Error('Reference Image Guide klip '+String(i+1).padStart(2,'0')+' belum memiliki kebutuhan referensi terstruktur. Impor dibatalkan agar panduan produksi tidak kosong.');
   const required=['visual','shot','motion','lighting','transition','narration','narrationLanguage','renderMethod','bgm','ambience','sfx','foley','mix'];
   const missing=required.filter(key=>!String(c[key]??'').trim());
   if(missing.length)throw new Error('Klip '+String(i+1).padStart(2,'0')+' belum lengkap: '+missing.join(', ')+'. Impor dibatalkan; lengkapi paket produksi terlebih dahulu.');
   if(!['Ingredient to Video','Frame-to-Frame'].includes(c.renderMethod))throw new Error('Metode render klip '+String(i+1).padStart(2,'0')+' tidak dikenali.');
   if(c.renderMethod==='Frame-to-Frame'&&!String(c.frameReference||'').trim())throw new Error('Klip '+String(i+1).padStart(2,'0')+' membutuhkan referensi frame sumber.');
   const speakers=Array.isArray(c.voiceCharacterNames)?c.voiceCharacterNames:[];
   if(String(c.dialogue||'').trim()){
    if(speakers.length!==1)throw new Error('Dialog klip '+String(i+1).padStart(2,'0')+' harus memiliki tepat satu voice preset karakter.');
    if(!(c.characterNames||[]).includes(speakers[0]))throw new Error('Speaker dialog klip '+String(i+1).padStart(2,'0')+' tidak tercantum sebagai karakter dalam adegan.');
   }else if(speakers.length)throw new Error('Klip '+String(i+1).padStart(2,'0')+' memiliki voice mapping tanpa dialog.');
  }
  if(Number(ep.number)===2&&/putri tujuh/i.test(String(data.targetProjectNameIncludes||'PUTRI TUJUH'))){
   const utusanClips=sorted.filter(c=>(c.characterNames||[]).some(n=>/utusan pangeran/i.test(n)));
   const costumeLocks=utusanClips.filter(c=>(c.referenceRequirements||[]).some(r=>r.kind==='costume'&&/hijau tua bersulam emas/i.test(r.title)));
   const referenceCount=sorted.reduce((n,c)=>n+c.referenceRequirements.length,0);
   if(utusanClips.length!==15||costumeLocks.length!==15||referenceCount!==70)throw new Error('Validasi khusus Episode 2 gagal: wajib 15 kemunculan Utusan dengan kunci kostum hijau tua bersulam emas dan 70 kebutuhan referensi terstruktur. Tidak ada data yang diubah.');
   if(sorted.some(c=>(c.characterNames||[]).some(n=>/utusan pangeran/i.test(n))&&!/hijau tua/i.test(c.visual)))throw new Error('Deskripsi visual Utusan Pangeran belum mengunci kostum hijau tua pada seluruh kemunculan. Impor dibatalkan.');
  }
  const target=project();
  if(!target||!/putri tujuh/i.test(target.name||''))throw new Error('Pilih proyek PUTRI TUJUH yang akan menerima paket, lalu ulangi impor. Proyek lain tidak disentuh.');
  const expected=String(data.targetProjectNameIncludes||'PUTRI TUJUH').trim().toLocaleLowerCase('id');
  if(!String(target.name||'').toLocaleLowerCase('id').includes(expected))throw new Error('Nama proyek aktif tidak cocok dengan target paket: '+expected+'.');
  const existingClips=(target.clips||[]).filter(c=>Number(c.episodeNumber||1)===Number(ep.number));
  if(existingClips.length&&existingClips.length!==20)throw new Error('Episode '+ep.number+' memiliki '+existingClips.length+' klip, bukan 20. Pembaruan otomatis dihentikan agar data parsial tidak tertimpa. Ekspor backup dan audit data terlebih dahulu.');
  if(existingClips.length){const oldNumbers=existingClips.map(c=>Number(c.number));if(new Set(oldNumbers).size!==oldNumbers.length||oldNumbers.some(n=>!Number.isInteger(n)||n<1||n>20))throw new Error('Nomor klip Episode '+ep.number+' pada workspace tidak unik atau tidak valid. Tidak ada data yang diubah.');}
  const characterByName=new Map((target.characters||[]).map(c=>[String(c.name||'').trim().toLocaleLowerCase('id'),c.id]));
  const characterRecordByName=new Map((target.characters||[]).map(c=>[String(c.name||'').trim().toLocaleLowerCase('id'),c]));
  const expectedVoiceBySpeaker={'ratu cik sima':'Gacrux','pangeran empang kuala':'Alnilam','utusan pangeran':'Rasalgethi'};
  const voiceMismatches=[];
  sorted.forEach((clip,index)=>(clip.voiceCharacterNames||[]).forEach(name=>{
   const key=String(name||'').trim().toLocaleLowerCase('id'),record=characterRecordByName.get(key),expected=expectedVoiceBySpeaker[key];
   if(!record) return;
   if(!expected||String(record.voice||'').trim().toLocaleLowerCase('id')!==expected.toLocaleLowerCase('id'))voiceMismatches.push('Klip '+String(index+1).padStart(2,'0')+': '+name+' harus memakai '+(expected||'voice preset resmi')+', data karakter saat ini '+(record.voice||'belum diatur'));
  }));
  if(voiceMismatches.length)throw new Error('Voice mapping Master Character belum sesuai; impor dibatalkan. '+voiceMismatches.join('; ')+'. Perbaiki Master Character dahulu, jangan mengganti preset suara paket.');
  const missingNames=new Set();
  const imported=sorted.map(c=>{
   const mapNames=(names,label)=>{
    const ids=(names||[]).map(name=>{const id=characterByName.get(String(name).trim().toLocaleLowerCase('id'));if(!id)missingNames.add(String(name));return id;});
    return [...new Set(ids.filter(Boolean))];
   };
   const characterIds=mapNames(c.characterNames,'characterNames');
   const voiceCharacterIds=mapNames(c.voiceCharacterNames,'voiceCharacterNames');
   return {...c,id:uid(),episodeNumber:Number(ep.number),episodeTitle:String(ep.title).trim(),number:Number(c.number),duration:10,characterIds,voiceCharacterIds};
  });
  if(missingNames.size)throw new Error('Karakter berikut tidak ditemukan di Master Character proyek aktif: '+[...missingNames].join(', ')+'. Impor dibatalkan; lengkapi Master Character terlebih dahulu.');
  const action=existingClips.length?'MEMPERBARUI':'MENGIMPOR';
  const confirmed=window.confirm(action+' '+imported.length+' klip ke '+target.name+' — Episode '+ep.number+' "'+ep.title+'" ?\n\n'+(existingClips.length?'20 klip Episode '+ep.number+' akan diganti dengan isi JSON terbaru. ID klip lama dipertahankan agar tautan lokal tetap stabil. Data Master Character, Master Reference Library, Episode 1, dan episode lain tidak diganti.':'Klip baru akan ditambahkan tanpa mengubah episode lain.')+'\n\nSebelum perubahan, aplikasi akan mengunduh backup workspace lengkap termasuk aset referensi yang tersimpan di pustaka.');
  if(!confirmed)return;
  const backup=await window.LPPStudioDriveBridge.exportWorkspace();
  downloadText('Lehan-AI-backup-sebelum-update-Episode-'+ep.number+'-'+new Date().toISOString().replace(/[:.]/g,'-')+'.json',backup,'application/json');
  const candidate=structuredClone(state),destination=candidate.projects.find(p=>p.id===target.id);
  if(!destination)throw new Error('Proyek tujuan tidak ditemukan dalam workspace. Data lokal tidak diubah.');
  if(!Array.isArray(destination.episodes))destination.episodes=[];
  let destinationEpisode=destination.episodes.find(x=>Number(x.number)===Number(ep.number));
  if(!destinationEpisode){destinationEpisode={id:uid(),number:Number(ep.number),title:String(ep.title).trim(),status:'planning'};destination.episodes.push(destinationEpisode);}
  Object.assign(destinationEpisode,{title:String(ep.title).trim(),synopsis:String(ep.synopsis||''),masterStoryline:String(ep.masterStoryline||''),outline:String(ep.outline||''),status:String(ep.status||'planning'),notes:String(ep.notes||'')});
  const oldByNumber=new Map(existingClips.map(c=>[Number(c.number),c]));
  const refreshed=imported.map(c=>{const old=oldByNumber.get(Number(c.number));return {...(old||{}),...c,id:old?.id||c.id};});
  destination.clips=[...(destination.clips||[]).filter(c=>Number(c.episodeNumber||1)!==Number(ep.number)),...refreshed];
  if(!save(candidate))throw new Error('Penyimpanan gagal. Workspace sebelumnya dipertahankan; backup yang baru diunduh tersedia sebagai cadangan.');
  state=candidate;editingEpisodeId=destinationEpisode.id;setView('story');render();
  toast(existingClips.length?'Episode '+ep.number+' berhasil diperbarui dari JSON: 20 klip disinkronkan.':'Paket Episode '+ep.number+' berhasil diimpor: 20 klip ditambahkan.');
 }catch(err){toast(err.message||'Paket episode tidak valid. Tidak ada perubahan yang diterapkan.');}
 finally{e.target.value='';}
};

/* Google Drive backup bridge: include IndexedDB reference images and preserve local state. */
window.LPPStudioDriveBridge={
 async exportWorkspace(){
  const referenceAssets=window.LPPReferenceLibrary?.exportAll?await window.LPPReferenceLibrary.exportAll():[];
  return JSON.stringify({schemaVersion:3,exportedAt:new Date().toISOString(),activeProjectId:state.activeProjectId,projects:state.projects,referenceAssets},null,2);
 },
 async restoreWorkspace(raw){
  const data=JSON.parse(raw),incoming=Array.isArray(data?.projects)?data.projects:[data];
  const valid=p=>p&&typeof p==='object'&&!Array.isArray(p)&&typeof p.name==='string'&&p.name.trim()&&Array.isArray(p.characters)&&Array.isArray(p.clips)&&p.characters.every(c=>c&&typeof c==='object'&&!Array.isArray(c))&&p.clips.every(c=>c&&typeof c==='object'&&!Array.isArray(c));
  if(!incoming.length||!incoming.every(valid))throw new Error('File backup tidak memiliki struktur proyek Lehan AI Film Studio yang valid.');
  const incomingIds=incoming.map(p=>p.id).filter(Boolean);
  if(new Set(incomingIds).size!==incomingIds.length)throw new Error('Backup Google Drive memuat ID proyek ganda. Pemulihan dibatalkan agar aset tidak tertaut ke proyek yang salah.');
  if(data.referenceAssets!==undefined&&!Array.isArray(data.referenceAssets))throw new Error('Daftar gambar Master Reference Library pada backup tidak valid. Data lokal tidak diubah.');
  const candidate=structuredClone(state),projectIdMap=new Map(),restored=[],assets=Array.isArray(data.referenceAssets)?data.referenceAssets.slice():[];
  const embeddedByData=new Map(),imageFields=['referenceImage','referenceFront','referenceSide','referenceFullBody'];
  incoming.forEach(source=>{
   const copy=structuredClone(source),oldProjectId=copy.id;
   copy.id=oldProjectId||uid();if(oldProjectId)projectIdMap.set(oldProjectId,copy.id);
   (copy.characters||[]).forEach(c=>{
    const addEmbedded=(value,label,category)=>{
     if(typeof value!=='string'||!/^data:image\//i.test(value))return;
     if(!/^data:image\/(png|jpeg|webp);base64,/i.test(value))throw new Error('Salah satu gambar karakter tertanam memiliki format tidak valid. Backup tidak diubah.');
     const key=copy.id+'::'+value;let assetId=embeddedByData.get(key);
     if(!assetId){assetId='embedded-'+uid()+'-'+assets.length;embeddedByData.set(key,assetId);assets.push({id:assetId,projectId:copy.id,title:(c.name||'Karakter')+' — '+label,category,episode:'all',clips:'',characters:c.name||'',status:label==='referensi depan'?'Disetujui sebagai acuan':'Menunggu verifikasi',note:'Dipulihkan dari referensi gambar yang tertanam dalam data karakter pada backup.',sourceType:'Foto referensi produksi',sourceName:'Backup Workspace',verifiedBy:'',createdAt:new Date().toISOString(),dataUrl:value});}
    };
    imageFields.forEach(field=>{addEmbedded(c[field],field==='referenceSide'?'referensi samping':field==='referenceFullBody'?'referensi seluruh tubuh':'referensi depan','Karakter');if(typeof c[field]==='string'&&/^data:image\//i.test(c[field]))c[field]='';});
    if(c.episodeCostumeReferences&&typeof c.episodeCostumeReferences==='object'){
     Object.keys(c.episodeCostumeReferences).forEach(k=>{const value=c.episodeCostumeReferences[k];addEmbedded(value,'referensi kostum Episode '+k,'Kostum dan tekstil');if(typeof value==='string'&&/^data:image\//i.test(value))c.episodeCostumeReferences[k]='';});
    }
   });
   const stripInlineImages=value=>{if(Array.isArray(value))return value.map(stripInlineImages);if(value&&typeof value==='object'){Object.keys(value).forEach(k=>{value[k]=stripInlineImages(value[k]);});return value;}return typeof value==='string'&&(/^(?:data:image\/(?:png|jpeg|webp);base64,|blob:)/i.test(value))?'':value;};
   stripInlineImages(copy);
   const index=candidate.projects.findIndex(p=>p.id===copy.id);if(index>=0)candidate.projects[index]=copy;else candidate.projects.push(copy);
   restored.push(copy);
  });
  const requestedActive=data.activeProjectId?projectIdMap.get(data.activeProjectId)||data.activeProjectId:'';
  if(requestedActive&&candidate.projects.some(p=>p.id===requestedActive))candidate.activeProjectId=requestedActive;
  else if(restored.length)candidate.activeProjectId=restored[restored.length-1].id;
  const mappedAssets=assets.map(asset=>({...asset,projectId:projectIdMap.get(asset.projectId)||asset.projectId}));
  const referenceLibrary=window.LPPReferenceLibrary;
  if(!referenceLibrary?.restoreAllSafely)throw new Error('Fitur restore bertahap belum siap. Data lokal tidak diubah.');
  const result=await referenceLibrary.restoreAllSafely(mappedAssets,()=>{
   if(!save(candidate))throw new Error('Pemulihan dibatalkan: ruang penyimpanan lokal tidak cukup. Data proyek aktif tidak diganti.');
   state=candidate;setView('dashboard');return true;
  });
  syncApprovedCharacterReferences().catch(err=>console.warn('Sinkronisasi referensi karakter ditunda:',err));
  return {projects:restored.length,referenceAssets:result.assets};
 }
};
function downloadDataUrl(name,dataUrl){const a=document.createElement('a');a.href=dataUrl;a.download=name;document.body.appendChild(a);a.click();a.remove();toast('Referensi gambar disiapkan untuk diunduh.')}
function downloadText(name,text,type='text/plain'){const a=document.createElement('a'),url=URL.createObjectURL(new Blob([text],{type}));a.href=url;a.download=name;a.click();URL.revokeObjectURL(url);toast('File disiapkan untuk diunduh.')}

/* Character dialog safety fallback: keep Add/Edit working even if another
   dynamic binding earlier in bindDynamic() fails on a different workspace view. */
document.addEventListener('click',function(event){
 const addButton=event.target.closest('#newCharacter');
 const editButton=event.target.closest('[data-edit-character]');
 if(!addButton&&!editButton)return;
 event.preventDefault();
 event.stopImmediatePropagation();
 try{
  openCharacter(editButton?editButton.dataset.editCharacter:undefined);
 }catch(error){
  console.error('Character dialog failed to open:',error);
  toast('Form karakter gagal dibuka. Muat ulang halaman dan coba lagi.');
 }
},true);

async function migrateInlineCharacterImagesToLibrary(){
 const lib=window.LPPReferenceLibrary;if(!lib?.importAll)return {migrated:0};
 const assets=[],seen=new Map(),clear=[];
 for(const p of (state.projects||[]))for(const c of (p.characters||[])){
  const fields=[['referenceFront','Referensi depan','Karakter'],['referenceImage','Referensi depan','Karakter'],['referenceSide','Referensi samping','Karakter'],['referenceFullBody','Referensi seluruh tubuh','Karakter']];
  for(const [field,label,category] of fields){const value=c[field];if(typeof value==='string'&&/^data:image\/(png|jpeg|webp);base64,/i.test(value)){const key=p.id+'::'+c.id+'::'+value;if(!seen.has(key)){const id='migrated-'+p.id+'-'+c.id+'-'+field;seen.set(key,id);assets.push({id,projectId:p.id,title:c.name+' — '+label,category,episode:'all',clips:'',characters:c.name,status:'Menunggu verifikasi',note:'Dipindahkan otomatis dari data karakter lokal ke pustaka IndexedDB untuk mengurangi pemakaian localStorage; gambar asli dipertahankan.',sourceType:'Foto referensi produksi',sourceName:'Migrasi penyimpanan lokal',verifiedBy:'',createdAt:new Date().toISOString(),dataUrl:value});}clear.push([c,field]);}}
  const refs=c.episodeCostumeReferences||{};for(const k of ['1','2']){const value=refs[k];if(typeof value==='string'&&/^data:image\/(png|jpeg|webp);base64,/i.test(value)){const id='migrated-'+p.id+'-'+c.id+'-costume-'+k;assets.push({id,projectId:p.id,title:c.name+' — Referensi kostum Episode '+k,category:'Kostum dan tekstil',episode:k,clips:'',characters:c.name,status:'Menunggu verifikasi',note:'Dipindahkan otomatis dari data karakter lokal ke pustaka IndexedDB; gambar asli dipertahankan.',sourceType:'Foto referensi produksi',sourceName:'Migrasi penyimpanan lokal',verifiedBy:'',createdAt:new Date().toISOString(),dataUrl:value});clear.push([refs,k]);}}
 }
 if(assets.length)await lib.importAll(assets);
 const previous=structuredClone(state);
 clear.forEach(([obj,key])=>{obj[key]='';});
 (state.projects||[]).forEach(p=>(p.characters||[]).forEach(c=>{['referenceFront','referenceImage','referenceSide','referenceFullBody'].forEach(k=>{if(typeof c[k]==='string'&&/^blob:/i.test(c[k]))c[k]='';});}));
 if(!save()){state=previous;throw new Error('Migrasi gambar berhasil disiapkan, tetapi data proyek belum dapat disimpan.');}
 return {migrated:assets.length};
}
async function syncApprovedCharacterReferences(){
 const p=project();if(!p||!window.LPPReferenceLibrary?.findApprovedCharacterReference)return;
 let linked=0,replaced=0,missing=[];
 for(const c of (p.characters||[])){
  if(isNarrator(c))continue;
  // Utusan has episode-specific wardrobe references. Never collapse its Episode 1 maroon and Episode 2 dark-green images into one global front-reference slot; the clip Reference Image Guide resolves the correct episode asset instead.
  if(isUtusanPangeran(c))continue;
  const ref=await window.LPPReferenceLibrary.findApprovedCharacterReference(p.id,c.name);
  if(!ref){missing.push(c.name);continue;}
  if(c.referenceFront!==ref||c.referenceImage!==ref){if(c.referenceFront||c.referenceImage)replaced++;c.referenceFront=ref;c.referenceImage=ref;linked++;}
 }
 if(linked){render();console.info(linked+' approved character references linked from IndexedDB in memory; no image data is written to localStorage.');}
 if(missing.length)console.warn('Approved character references not found:',missing);
 return {linked,missing};
}
function showAppGate(message,detail=""){const gate=document.getElementById("authGate");if(!gate)return;const status=document.getElementById("authGateStatus");if(status)status.textContent=message+(detail?" "+detail:"");}
function initAppGoogleGate(){
 const auth=getFirebaseAuth();
 const button=document.getElementById("googleLoginButton");
 const signOut=document.getElementById("appSignOut");
 if(!auth){showAppGate("Firebase gagal diinisialisasi. Periksa konfigurasi dan muat ulang.");return;}
 if(button)button.onclick=async()=>{
  button.disabled=true;showAppGate("Menghubungkan ke Google…");
  try{const provider=new firebase.auth.GoogleAuthProvider();provider.setCustomParameters({prompt:"select_account"});await auth.signInWithPopup(provider);}
  catch(error){
   if(error.code==="auth/popup-blocked"||error.code==="auth/operation-not-supported-in-this-environment"){
    try{await auth.signInWithRedirect(new firebase.auth.GoogleAuthProvider());return;}catch(redirectError){error=redirectError;}
   }
   showAppGate("Login Google belum berhasil.",error.code||error.message||"Silakan coba lagi.");button.disabled=false;
  }
 };
 if(signOut)signOut.onclick=async()=>{try{await auth.signOut();}catch(error){showAppGate("Gagal keluar.",error.message);}};
 auth.getRedirectResult().catch(error=>showAppGate("Login Google belum berhasil.",error.code||error.message));
 auth.onAuthStateChanged(async user=>{
  if(user&&String(user.email||"").toLowerCase()===APP_ALLOWED_EMAIL){
   appAuthReady=true;document.body.classList.add("auth-verified");
   const who=document.getElementById("appAuthUser");if(who)who.textContent=user.email;
   showAppGate("Akses diizinkan.");render();
   if(!appAuthStarted){appAuthStarted=true;(async()=>{try{const result=await migrateInlineCharacterImagesToLibrary();if(result.migrated)console.info("Character images moved to IndexedDB:",result.migrated);await syncApprovedCharacterReferences();}catch(error){console.error("Safe startup migration failed:",error);toast(error.message||"Perbaikan data belum tersimpan; data asli dipertahankan.");}})();}
  }else{
   appAuthReady=false;document.body.classList.remove("auth-verified");
   if(user){showAppGate("Akun ini tidak diizinkan. Gunakan "+APP_ALLOWED_EMAIL+".");try{await auth.signOut();}catch{}}
   else showAppGate("Silakan masuk menggunakan akun Google yang diizinkan.");
  }
 });
}
initAppGoogleGate();
if(princeLocalRepair.changed)toast('Koreksi kontinuitas Pangeran Empang Kuala tersimpan di proyek lokal.');
if('serviceWorker'in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
