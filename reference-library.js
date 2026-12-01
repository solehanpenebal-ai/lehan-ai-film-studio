/* Lehan AI Film Studio — Master Reference Library.
   Uploaded image blobs are stored in IndexedDB, separate from project localStorage. */
(function(){
'use strict';
const DB='lpp-film-reference-library-v1', STORE='assets';
let dbPromise=null, objectUrls=[], approvedObjectUrls=new Map(), restoreInFlight=false;
const CATEGORIES=['Arsitektur','Lokasi','Geografi dan lingkungan','Flora dan fauna','Adat dan upacara','Properti adat','Karakter','Kostum dan tekstil','Warna dan tekstur','Storyboard','Lainnya'];
const STATUSES=['Konsep','Menunggu verifikasi','Terverifikasi','Disetujui sebagai acuan','Arsip'];
const SOURCE_TYPES=['Belum dicatat','Sumber resmi / arsip','Dokumentasi lapangan','Referensi museum / budaya','Publikasi ilmiah','Foto referensi produksi','Konsep / ilustrasi AI','Sumber lainnya'];
function isPrinceAsset(x){return /pangeran empang kuala/i.test([x?.title,x?.note,x?.characters,x?.sourceName].filter(Boolean).join(' '));}
function princeMaroonConfirmed(x){return x?.princeMaroonConfirmed===true;}
function displayedStatus(x){return isPrinceAsset(x)&&!princeMaroonConfirmed(x)?'Perlu audit warna marun':(x.status||'Konsep');}
function db(){if(dbPromise)return dbPromise;dbPromise=new Promise((resolve,reject)=>{const q=indexedDB.open(DB,1);q.onupgradeneeded=()=>{if(!q.result.objectStoreNames.contains(STORE))q.result.createObjectStore(STORE,{keyPath:'id'});};q.onsuccess=()=>resolve(q.result);q.onerror=()=>reject(q.error);});return dbPromise;}
function all(pid){return db().then(d=>new Promise((resolve,reject)=>{const q=d.transaction(STORE).objectStore(STORE).getAll();q.onsuccess=()=>resolve(q.result.filter(x=>x.projectId===pid&&!String(x.id||'').startsWith('__lpp_restore_stage__')).sort((a,b)=>b.createdAt.localeCompare(a.createdAt)));q.onerror=()=>reject(q.error);}));}
function allAssets(){return db().then(d=>new Promise((resolve,reject)=>{const q=d.transaction(STORE).objectStore(STORE).getAll();q.onsuccess=()=>resolve(q.result);q.onerror=()=>reject(q.error);}));}
async function assetFingerprint(x){
 const blob=x.blob instanceof Blob?x.blob:null;if(!blob)return '';
 const bytes=await blob.arrayBuffer(),digest=await crypto.subtle.digest('SHA-256',bytes);
 const hash=Array.from(new Uint8Array(digest)).map(v=>v.toString(16).padStart(2,'0')).join('');
 return hash;
}
async function findExactDuplicateGroups(items){
 const groups=new Map();
 for(const item of items){const key=await assetFingerprint(item);if(!key)continue;if(!groups.has(key))groups.set(key,[]);groups.get(key).push(item);}
 return [...groups.values()].filter(group=>group.length>1);
}
async function perceptualImageHash(item){
 const blob=item.blob instanceof Blob?item.blob:null;if(!blob)return '';
 let bitmap;
 try{bitmap=await createImageBitmap(blob);}catch(_){return '';}
 try{
  const canvas=document.createElement('canvas');canvas.width=9;canvas.height=8;
  const ctx=canvas.getContext('2d',{willReadFrequently:true});ctx.drawImage(bitmap,0,0,9,8);
  const px=ctx.getImageData(0,0,9,8).data;let bits=0n;
  for(let y=0;y<8;y++)for(let x=0;x<8;x++){
   const a=(y*9+x)*4,b=(y*9+x+1)*4;
   const ga=.299*px[a]+.587*px[a+1]+.114*px[a+2],gb=.299*px[b]+.587*px[b+1]+.114*px[b+2];
   bits=(bits<<1n)|(ga>gb?1n:0n);
  }
  return bits.toString(16).padStart(16,'0');
 }finally{bitmap.close?.();}
}
function hashDistance(a,b){let v=BigInt('0x'+a)^BigInt('0x'+b),n=0;while(v){n++;v&=v-1n;}return n;}
async function findVisualDuplicateGroups(items,threshold=6){
 const entries=[];
 for(const item of items){const hash=await perceptualImageHash(item);if(hash)entries.push({item,hash});}
 const parent=entries.map((_,i)=>i);
 const root=i=>{while(parent[i]!==i){parent[i]=parent[parent[i]];i=parent[i];}return i;};
 for(let i=0;i<entries.length;i++)for(let j=i+1;j<entries.length;j++)if(hashDistance(entries[i].hash,entries[j].hash)<=threshold){const a=root(i),b=root(j);if(a!==b)parent[b]=a;}
 const groups=new Map();entries.forEach((e,i)=>{const r=root(i);if(!groups.has(r))groups.set(r,[]);groups.get(r).push(e.item);});
 return [...groups.values()].filter(g=>g.length>1);
}
function blobToDataUrl(blob){return new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=()=>reject(reader.error||new Error('Gagal membaca gambar referensi.'));reader.readAsDataURL(blob);});}
async function exportAll(){const items=(await allAssets()).filter(x=>!String(x.id||'').startsWith('__lpp_restore_stage__'));return Promise.all(items.map(async x=>({id:x.id,projectId:x.projectId,title:x.title,category:x.category,episode:x.episode,clips:x.clips,characters:x.characters||'',princeMaroonConfirmed:princeMaroonConfirmed(x),status:x.status,note:x.note,sourceType:x.sourceType,sourceName:x.sourceName,sourceUrl:x.sourceUrl,verifiedBy:x.verifiedBy,createdAt:x.createdAt,dataUrl:await blobToDataUrl(x.blob)})));}
async function findApprovedCharacterReference(projectId,characterName){
 const normalize=v=>String(v||'').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
 const target=normalize(characterName);if(!projectId||!target)return '';
 const aliases=[target];
 if(target.includes('mayang sari')||target.includes('putri bungsu'))aliases.push('mayang sari','putri bungsu');
 if(target.includes('pangeran empang kuala'))aliases.push('pangeran empang kuala');
 if(target.includes('utusan pangeran'))aliases.push('utusan pangeran');
 if(target.includes('jin hulu sungai umai'))aliases.push('jin hulu sungai umai');
 const items=await all(projectId);
 const matches=items.filter(x=>x.category==='Karakter'&&x.status==='Disetujui sebagai acuan'&&aliases.some(alias=>alias&&[x.title,x.characters].some(v=>normalize(v).includes(alias))));
 if(!matches.length)return '';
 const priority=x=>{
  const title=normalize(x.title),meta=normalize(x.characters);
  if(target.includes('pangeran empang kuala'))return title.includes('potret marun terkoreksi')?120:title.includes('marun')?100:0;
  if(target.includes('utusan pangeran'))return title.includes('acuan wajah dan busana marun')?120:title.includes('marun')?100:0;
  if(target.includes('jin hulu sungai umai'))return title.includes('acuan karakter')?120:100;
  if(target.includes('mayang sari')||target.includes('putri bungsu'))return title.includes('mayang sari')&&title.includes('acuan wajah dan busana')?120:meta.includes('mayang sari')?100:0;
  return aliases.some(alias=>title.startsWith(alias))?110:aliases.some(alias=>title.includes(alias)||meta.includes(alias))?90:0;
 };
 matches.sort((a,b)=>priority(b)-priority(a)||String(b.createdAt||'').localeCompare(String(a.createdAt||'')));
 const key=matches[0].id;if(!approvedObjectUrls.has(key))approvedObjectUrls.set(key,URL.createObjectURL(matches[0].blob));
 return approvedObjectUrls.get(key);
}
async function getClipReferenceAssets(projectId,episodeNumber,clipNumber,characterNames=[]){
 const normalize=v=>String(v||'').normalize('NFKD').replace(/[\\u0300-\\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
 const names=(characterNames||[]).map(normalize).filter(Boolean);
 const ep=String(episodeNumber||'all'),clip=String(clipNumber||'').padStart(2,'0');
 const items=await all(projectId);
 const matches=items.filter(x=>{
  if(x.status==='Arsip')return false;
  const itemEpisode=String(x.episode||'all');
  if(itemEpisode!=='all'&&itemEpisode!==ep)return false;
  const tagged=String(x.clips||'').trim();
  const clipMatch=!tagged||/^(all|semua klip)$/i.test(tagged)||new RegExp('(?:^|[^0-9])0*'+Number(clip)+'(?:$|[^0-9])').test(tagged);
  if(!clipMatch)return false;
  const category=String(x.category||'');
  const charMatch=(category==='Karakter'||category==='Kostum dan tekstil')&&names.some(n=>n&&[x.title,x.characters].some(v=>{const value=normalize(v);return value&&value.includes(n);}));
  const sceneMatch=category!=='Karakter'&&category!=='Kostum dan tekstil'&&category!=='Storyboard';
  return charMatch||sceneMatch;
 });
 return matches.map(x=>{
  if(!approvedObjectUrls.has(x.id))approvedObjectUrls.set(x.id,URL.createObjectURL(x.blob));
  return {id:x.id,title:x.title,category:x.category,episode:x.episode,clips:x.clips||'',characters:x.characters||'',status:displayedStatus(x),approved:x.status==='Disetujui sebagai acuan'&&(!isPrinceAsset(x)||princeMaroonConfirmed(x)),note:x.note||'',url:approvedObjectUrls.get(x.id)};
 });
}
async function importAll(items){if(!Array.isArray(items))throw new Error('Daftar aset referensi tidak valid.');const prepared=[];for(const x of items){if(!x||typeof x.id!=='string'||typeof x.projectId!=='string'||typeof x.dataUrl!=='string'||!/^data:image\/(png|jpeg|webp);base64,/i.test(x.dataUrl))throw new Error('Format salah satu gambar referensi pada backup tidak valid.');const response=await fetch(x.dataUrl);if(!response.ok)throw new Error('Gagal membaca salah satu gambar referensi dari backup.');const blob=await response.blob();if(!/^image\/(png|jpeg|webp)$/i.test(blob.type))throw new Error('Tipe file gambar referensi tidak didukung.');const activeProjectId=window.__lppProjectForReferences?.id||'';prepared.push({id:x.id,projectId:x.projectId==='__ACTIVE_PROJECT__'&&activeProjectId?activeProjectId:x.projectId,title:x.title||'Referensi',category:x.category||'Lainnya',episode:x.episode||'all',clips:x.clips||'',characters:x.characters||'',princeMaroonConfirmed:x.princeMaroonConfirmed===true,status:x.status||'Konsep',note:x.note||'',sourceType:x.sourceType||'Belum dicatat',sourceName:x.sourceName||'',sourceUrl:x.sourceUrl||'',verifiedBy:x.verifiedBy||'',createdAt:x.createdAt||new Date().toISOString(),blob});}if(!prepared.length)return 0;const d=await db();await new Promise((resolve,reject)=>{const tx=d.transaction(STORE,'readwrite'),store=tx.objectStore(STORE);prepared.forEach(item=>store.put(item));tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error||new Error('Transaksi pemulihan gambar gagal.'));tx.onabort=()=>reject(tx.error||new Error('Pemulihan gambar dibatalkan.'));});return prepared.length;}
/* Staged restore: never overwrite existing reference IDs. All incoming blobs are
   decoded before writes; promotion is one IndexedDB transaction. Workspace
   metadata is committed only after the new assets are safely promoted. */
async function restoreAllSafelyInternal(items,commitWorkspace){
 if(!Array.isArray(items))throw new Error('Daftar aset referensi tidak valid.');
 if(typeof commitWorkspace!=='function')throw new Error('Fungsi commit workspace tidak tersedia.');
 const prepared=[];
 for(const x of items){
  if(!x||typeof x.id!=='string'||typeof x.projectId!=='string'||typeof x.dataUrl!=='string'||!/^data:image\/(png|jpeg|webp);base64,/i.test(x.dataUrl))throw new Error('Format salah satu gambar referensi pada backup tidak valid.');
  const response=await fetch(x.dataUrl);
  if(!response.ok)throw new Error('Gagal membaca salah satu gambar referensi dari backup.');
  const blob=await response.blob();
  if(!/^image\/(png|jpeg|webp)$/i.test(blob.type))throw new Error('Tipe file gambar referensi tidak didukung.');
  const activeProjectId=window.__lppProjectForReferences?.id||'';
  prepared.push({sourceId:x.id,id:'',projectId:x.projectId==='__ACTIVE_PROJECT__'&&activeProjectId?activeProjectId:x.projectId,title:x.title||'Referensi',category:x.category||'Lainnya',episode:x.episode||'all',clips:x.clips||'',characters:x.characters||'',princeMaroonConfirmed:x.princeMaroonConfirmed===true,status:x.status||'Konsep',note:x.note||'',sourceType:x.sourceType||'Belum dicatat',sourceName:x.sourceName||'',sourceUrl:x.sourceUrl||'',verifiedBy:x.verifiedBy||'',createdAt:x.createdAt||new Date().toISOString(),blob});
 }
 const d=await db(),storeName=STORE,token='r'+Date.now().toString(36)+Math.random().toString(36).slice(2,10);
 const stagedIds=prepared.map((_,i)=>'__lpp_restore_stage__'+token+'_'+i);
 const finalIds=prepared.map((x,i)=>'restore-'+token+'-'+i+'-'+x.sourceId.replace(/[^a-zA-Z0-9_-]/g,'_').slice(0,48));
 const write=(operations)=>new Promise((resolve,reject)=>{
  const tx=d.transaction(storeName,'readwrite'),store=tx.objectStore(storeName);
  try{operations(store);}catch(error){try{tx.abort();}catch(_){}reject(error);return;}
  tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error||new Error('Transaksi IndexedDB gagal.'));tx.onabort=()=>reject(tx.error||new Error('Transaksi IndexedDB dibatalkan.'));
 });
 const cleanup=async ids=>{if(!ids.length)return;await write(store=>ids.forEach(id=>store.delete(id)));};
 // Remove only abandoned temporary staging records from an interrupted earlier attempt.
 try{const existing=await allAssets(),stale=existing.filter(x=>typeof x.id==='string'&&x.id.startsWith('__lpp_restore_stage__')&&Number(x.restoreStagedAt||0)<Date.now()-3600000).map(x=>x.id);await cleanup(stale);}catch(error){throw new Error('Pemeriksaan staging restore sebelumnya gagal. Tidak ada data proyek yang diubah: '+(error.message||error));}
 let promoted=false;
 try{
  if(prepared.length){
   await write(store=>prepared.forEach((item,i)=>store.add({...item,id:stagedIds[i],restoreSourceId:item.sourceId,restoreStagedAt:Date.now()})));
   await write(store=>prepared.forEach((item,i)=>{const {sourceId,...record}=item;store.add({...record,id:finalIds[i]});store.delete(stagedIds[i]);}));
   promoted=true;
  }
  const result=await commitWorkspace({assets:prepared.length,assetIds:finalIds.slice()});
  return {assets:prepared.length,assetIds:finalIds.slice(),result};
 }catch(error){
  try{await cleanup(promoted?finalIds:stagedIds);}catch(cleanupError){throw new Error('Restore gagal dan pembersihan aset sementara belum tuntas. Aset lama tidak ditimpa; periksa kesehatan backup sebelum mencoba ulang. Detail: '+(cleanupError.message||cleanupError));}
  throw error;
 }
}

async function restoreAllSafely(items,commitWorkspace){
 if(restoreInFlight)throw new Error('Pemulihan lain sedang berjalan. Tunggu hingga selesai sebelum mencoba lagi.');
 restoreInFlight=true;
 try{return await restoreAllSafelyInternal(items,commitWorkspace);}
 finally{restoreInFlight=false;}
}

function put(x){return db().then(d=>new Promise((resolve,reject)=>{const t=d.transaction(STORE,'readwrite');t.objectStore(STORE).put(x);t.oncomplete=resolve;t.onerror=()=>reject(t.error);}));}
function del(id){return db().then(d=>new Promise((resolve,reject)=>{const t=d.transaction(STORE,'readwrite');t.objectStore(STORE).delete(id);t.oncomplete=resolve;t.onerror=()=>reject(t.error);}));}
function esc(s){return String(s||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function page(p){
 return '<div class="page-head"><div><div class="eyebrow">PRODUCTION ASSETS</div><h1>Master Reference Library</h1><p>Pustaka gambar induk untuk karakter, properti, lokasi, kostum, dan storyboard. Gambar disimpan terpisah dari data proyek.</p></div><div class="card-actions"><button class="btn btn-outline" id="refDuplicateAudit">Audit duplikasi</button><button class="btn btn-outline" id="refExportAudit">Unduh paket audit visual</button><button class="btn btn-outline" id="refImportSeed">＋ Impor paket 33 aset</button><button class="btn btn-primary" id="refChoose">＋ Tambah referensi</button></div></div>'+
 '<section class="panel" style="margin-top:16px"><h3>Tambah referensi visual</h3><div class="form-grid">'+
 '<label>Nama referensi<input id="refTitle" maxlength="100" placeholder="Contoh: Tepak Sirih — tampilan terbuka"></label>'+
 '<label>Kategori<select id="refCategory"><option>Arsitektur</option><option>Lokasi</option><option>Geografi dan lingkungan</option><option>Flora dan fauna</option><option>Adat dan upacara</option><option>Properti adat</option><option>Karakter</option><option>Kostum dan tekstil</option><option>Warna dan tekstur</option><option>Storyboard</option><option>Lainnya</option></select></label>'+
 '<label>Episode<select id="refEpisode"><option value="2">Episode 2 — Pinangan dari Negeri Seberang</option><option value="1">Episode 1 — Kerajaan Seri Bunga Tanjung</option><option value="all">Master / Semua episode</option></select></label>'+
 '<label>Rentang klip<input id="refClips" placeholder="Contoh: KLIP 02–17"></label>'+
 '<label>Status verifikasi<select id="refStatus"><option>Konsep</option><option>Menunggu verifikasi</option><option>Terverifikasi</option><option>Disetujui sebagai acuan</option><option>Arsip</option></select></label>'+
 '<label>Jenis sumber<select id="refSourceType"><option>Belum dicatat</option><option>Sumber resmi / arsip</option><option>Dokumentasi lapangan</option><option>Referensi museum / budaya</option><option>Publikasi ilmiah</option><option>Foto referensi produksi</option><option>Konsep / ilustrasi AI</option><option>Sumber lainnya</option></select></label>'+
 '<label>Nama sumber / pemilik<input id="refSourceName" maxlength="180" placeholder="Nama lembaga, fotografer, buku, atau pemilik gambar"></label>'+
 '<label>URL sumber (opsional)<input id="refSourceUrl" type="url" maxlength="500" placeholder="https://..."></label>'+
 '<label>Diverifikasi oleh<input id="refVerifiedBy" maxlength="100" placeholder="Isi setelah pemeriksaan sumber"></label>'+
 '<label>Catatan<textarea id="refNote" rows="2" placeholder="Fakta yang didukung sumber, batasan penggunaan, aturan kontinuitas..."></textarea></label>'+
 '<label>Karakter yang tampak<input id="refCharacters" maxlength="300" placeholder="Contoh: Pangeran Empang Kuala, Mayang Sari"></label></div>'+
 '<p><label style="display:flex;align-items:flex-start;gap:8px;line-height:1.4"><input id="refPrinceMaroonConfirmed" type="checkbox" style="width:auto;margin-top:3px">Jika Pangeran Empang Kuala tampak, saya sudah memastikan busananya merah marun tua bersulam emas sesuai Master Character Sheet Revisi 02.</label></p>'+
 '<input id="refFiles" type="file" accept="image/png,image/jpeg,image/webp" multiple hidden><input id="refSeedFile" type="file" accept="application/json,.json" hidden><p><button class="btn btn-outline" id="refPick">Pilih gambar dari galeri HP</button> <span class="muted" id="refHint">Belum ada file dipilih.</span></p></section>'+
 '<section class="panel" style="margin-top:16px"><div class="section-head"><h3>Aset tersimpan</h3><small id="refCount">Memuat...</small></div><div class="reference-filters"><input id="refSearch" type="search" placeholder="Cari nama, sumber, atau catatan..."><select id="refFilterCategory"><option value="">Semua kategori</option>'+CATEGORIES.map(x=>'<option>'+esc(x)+'</option>').join('')+'</select><select id="refFilterEpisode"><option value="">Semua episode</option><option value="all">Master / Semua episode</option><option value="1">Episode 1</option><option value="2">Episode 2</option></select><select id="refFilterStatus"><option value="">Semua status</option><option>Konsep</option><option>Menunggu verifikasi</option><option>Terverifikasi</option><option>Disetujui sebagai acuan</option><option>Arsip</option></select></div><div id="refGrid" class="reference-grid">Memuat pustaka...</div></section>'+
 '<section class="panel" style="margin-top:16px"><h3>Aturan pemakaian</h3><ul><li>Master Character Sheet Revisi 02 tetap menjadi acuan wajah resmi.</li><li>Concept board tidak menggantikan foto karakter atau kostum yang telah disetujui.</li><li>Tepak sirih dan tujuh combol harus konsisten pada KLIP 02–17.</li><li>Status Disetujui hanya diberikan setelah pemeriksaan Bang Lehan.</li><li>Gambar disimpan pada browser/perangkat ini. Unduh salinan cadangan secara berkala.</li></ul></section>';
}
async function renderAssets(p){
 const host=document.getElementById('refGrid');if(!host)return;
 try{const items=await all(p.id);const search=(document.getElementById('refSearch')?.value||'').trim().toLowerCase(),category=document.getElementById('refFilterCategory')?.value||'',episode=document.getElementById('refFilterEpisode')?.value||'',status=document.getElementById('refFilterStatus')?.value||'';const filtered=items.filter(x=>(!search||[x.title,x.note,x.sourceName,x.sourceType,x.clips].join(' ').toLowerCase().includes(search))&&(!category||x.category===category)&&(!episode||x.episode===episode)&&(!status||x.status===status));objectUrls.forEach(u=>URL.revokeObjectURL(u));objectUrls=[];
 document.getElementById('refCount').textContent=filtered.length+' dari '+items.length+' gambar';
 if(!items.length){host.innerHTML='<p class="muted">Belum ada aset. Tambahkan gambar dari galeri untuk memulai.</p>';return;}
 if(!filtered.length){host.innerHTML='<p class="muted">Tidak ada referensi yang cocok dengan filter ini.</p>';return;}
 host.innerHTML=filtered.map(x=>{const u=URL.createObjectURL(x.blob);objectUrls.push(u);const opts=(list,current)=>list.map(v=>'<option'+(v===current?' selected':'')+'>'+esc(v)+'</option>').join('');return '<article class="reference-card"><img src="'+u+'" alt="'+esc(x.title)+'"><div class="reference-card-body"><b>'+esc(x.title)+'</b><small>'+esc(x.category)+' · '+(x.episode==='all'?'Master / Semua episode':'Episode '+esc(x.episode))+'</small><small>'+esc(x.clips||'Semua klip')+'</small>'+(x.characters?'<small>Karakter: '+esc(x.characters)+'</small>':'')+'<small>Sumber: '+esc(x.sourceName||'Belum dicatat')+'</small><small>Jenis: '+esc(x.sourceType||'Belum dicatat')+'</small><small>URL sumber: '+(x.sourceUrl?'<a href="'+esc(x.sourceUrl)+'" target="_blank" rel="noopener noreferrer">Buka sumber</a>':'Belum dicatat')+'</small><small>Verifikator: '+esc(x.verifiedBy||'Belum diverifikasi')+'</small><span class="reference-status">'+esc(displayedStatus(x))+'</span>'+(isPrinceAsset(x)&&!princeMaroonConfirmed(x)?'<p style="color:#e8bd60;font-size:12px;margin:6px 0">⚠ Audit visual wajib: jangan gunakan gambar ini sebagai acuan Pangeran sebelum warna busana marun dikonfirmasi.</p>':'')+'<p>'+esc(x.note)+'</p><details class="reference-edit"><summary>Edit metadata</summary><form data-ref-edit="'+esc(x.id)+'"><label>Nama referensi<input name="title" maxlength="100" required value="'+esc(x.title)+'"></label><label>Kategori<select name="category">'+opts(CATEGORIES,x.category)+'</select></label><label>Cakupan episode<select name="episode"><option value="all"'+(x.episode==='all'?' selected':'')+'>Master / Semua episode</option><option value="1"'+(x.episode==='1'?' selected':'')+'>Episode 1</option><option value="2"'+(x.episode==='2'?' selected':'')+'>Episode 2</option></select></label><label>Rentang klip<input name="clips" maxlength="100" value="'+esc(x.clips||'')+'" placeholder="Contoh: KLIP 02–17"></label><label>Status verifikasi<select name="status">'+opts(STATUSES,x.status)+'</select></label><label>Jenis sumber<select name="sourceType">'+opts(SOURCE_TYPES,x.sourceType||'Belum dicatat')+'</select></label><label>Nama sumber / pemilik<input name="sourceName" maxlength="180" value="'+esc(x.sourceName||'')+'"></label><label>URL sumber<input name="sourceUrl" type="url" maxlength="500" value="'+esc(x.sourceUrl||'')+'" placeholder="https://..."></label><label>Diverifikasi oleh<input name="verifiedBy" maxlength="100" value="'+esc(x.verifiedBy||'')+'"></label><label>Catatan<textarea name="note" rows="3">'+esc(x.note||'')+'</textarea></label><label>Karakter yang tampak<input name="characters" maxlength="300" value="'+esc(x.characters||'')+'" placeholder="Contoh: Pangeran Empang Kuala"></label><label style="display:flex;align-items:flex-start;gap:8px;line-height:1.4"><input name="princeMaroonConfirmed" type="checkbox" style="width:auto;margin-top:3px"'+(princeMaroonConfirmed(x)?' checked':'')+'>Jika Pangeran Empang Kuala tampak, busananya sudah diperiksa dan benar-benar merah marun tua bersulam emas sesuai Master Character Sheet Revisi 02.</label><button class="btn btn-primary btn-small" type="submit">Simpan metadata</button></form></details><div class="reference-card-actions"><button class="btn btn-outline btn-small" data-ref-down="'+esc(x.id)+'">Unduh</button><button class="btn btn-outline btn-small" data-ref-del="'+esc(x.id)+'">Hapus</button></div></div></article>';}).join('');
 }catch(e){host.textContent='Pustaka gagal dibuka: '+e.message;}
}
document.addEventListener('submit',async e=>{const form=e.target.closest('[data-ref-edit]');if(!form)return;e.preventDefault();try{const pid=window.__lppProjectForReferences?.id;if(!pid)throw new Error('Proyek aktif tidak ditemukan.');const items=await all(pid),item=items.find(x=>x.id===form.dataset.refEdit);if(!item)throw new Error('Aset referensi tidak ditemukan.');const fd=new FormData(form),next={...item,title:String(fd.get('title')||'').trim(),category:String(fd.get('category')||'Lainnya'),episode:String(fd.get('episode')||'all'),clips:String(fd.get('clips')||'').trim(),characters:String(fd.get('characters')||'').trim(),princeMaroonConfirmed:fd.get('princeMaroonConfirmed')==='on',status:String(fd.get('status')||'Konsep'),sourceType:String(fd.get('sourceType')||'Belum dicatat'),sourceName:String(fd.get('sourceName')||'').trim(),sourceUrl:String(fd.get('sourceUrl')||'').trim(),verifiedBy:String(fd.get('verifiedBy')||'').trim(),note:String(fd.get('note')||'').trim()};if(next.sourceUrl&&!/^https:\/\//i.test(next.sourceUrl))throw new Error('URL sumber harus menggunakan HTTPS.');if(['Terverifikasi','Disetujui sebagai acuan'].includes(next.status)&&(!next.verifiedBy||(!next.sourceName&&!next.sourceUrl)))throw new Error('Status verifikasi memerlukan nama verifikator dan nama sumber atau URL sumber.');if(isPrinceAsset(next)&&['Terverifikasi','Disetujui sebagai acuan'].includes(next.status)&&!princeMaroonConfirmed(next))throw new Error('Aset memuat Pangeran Empang Kuala. Periksa gambar dan centang konfirmasi busana merah marun sebelum menetapkan status verifikasi.');await put(next);await renderAssets(window.__lppProjectForReferences);if(window.toast)toast('Metadata referensi berhasil diperbarui.');}catch(err){alert('Metadata belum tersimpan: '+err.message);}});

async function openVisualAuditReview(groups){
 const old=document.getElementById('refVisualAuditDialog');if(old)old.remove();
 const dialog=document.createElement('dialog');dialog.id='refVisualAuditDialog';
 dialog.style.cssText='width:min(980px,94vw);max-height:88vh;overflow:auto;background:#17191f;color:#f4f4f5;border:1px solid #454955;border-radius:16px;padding:18px';
 const urls=[];
 const groupsHtml=groups.map((group,index)=>{
  const cards=group.map(item=>{
   const url=URL.createObjectURL(item.blob);urls.push(url);
   return '<article style="min-width:0;border:1px solid #454955;border-radius:12px;overflow:hidden;background:#20232b"><img src="'+url+'" alt="'+esc(item.title)+'" style="display:block;width:100%;height:240px;object-fit:contain;background:#090a0d"><div style="padding:12px"><b>'+esc(item.title||'Tanpa judul')+'</b><p style="font-size:12px;color:#b8bdc8;margin:6px 0">'+esc(item.category||'Tanpa kategori')+' · '+(item.episode==='all'?'Master / semua episode':'Episode '+esc(item.episode||'?'))+'</p><p style="font-size:12px;color:#b8bdc8;margin:6px 0">Karakter: '+esc(item.characters||'Tidak dicatat')+'</p><p style="font-size:12px;color:#b8bdc8;margin:6px 0">'+esc(item.note||'Tidak ada catatan')+'</p><button type="button" class="btn btn-outline btn-small" data-ref-audit-archive="'+esc(item.id)+'">Arsipkan aset ini</button></div></article>';
  }).join('');
  return '<section style="margin:16px 0;padding:14px;border:1px solid #3b3f49;border-radius:12px"><h3 style="margin:0 0 10px">Kelompok '+(index+1)+' — '+group.length+' kandidat mirip</h3><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:12px">'+cards+'</div></section>';
 }).join('');
 dialog.innerHTML='<div style="display:flex;justify-content:space-between;gap:12px;align-items:center"><div><div style="font-size:11px;letter-spacing:1px;color:#c8a95d">PEMERIKSAAN MANUAL</div><h2 style="margin:4px 0">Perbandingan aset yang mirip</h2></div><button type="button" class="btn btn-outline" data-ref-audit-close>Tutup</button></div><p style="color:#c5c8d0;font-size:13px">Sistem hanya mendeteksi kemiripan visual, bukan memastikan bahwa dua gambar adalah duplikat. Periksa wajah, pose, busana, sudut, dan fungsi aset. Aset yang diarsipkan tidak dihapus; gambar tetap tersimpan dan dapat ditemukan melalui filter status Arsip.</p>'+groupsHtml+'<div style="display:flex;justify-content:flex-end;margin-top:12px"><button type="button" class="btn btn-primary" data-ref-audit-close>Selesai memeriksa</button></div>';
 document.body.appendChild(dialog);
 const cleanup=()=>{urls.forEach(url=>URL.revokeObjectURL(url));dialog.remove();};
 dialog.addEventListener('click',async event=>{
  if(event.target.closest('[data-ref-audit-close]')){cleanup();return;}
  const archive=event.target.closest('[data-ref-audit-archive]');if(!archive)return;
  const id=archive.dataset.refAuditArchive;
  if(!confirm('Arsipkan aset ini? Gambar tidak akan dihapus, tetapi statusnya berubah menjadi Arsip. Pastikan aset ini bukan satu-satunya acuan wajah atau kostum yang disetujui.'))return;
  try{
   const pid=window.__lppProjectForReferences?.id,items=await all(pid),item=items.find(x=>x.id===id);
   if(!item)throw new Error('Aset tidak ditemukan.');
   await put({...item,status:'Arsip',visualAuditReviewedAt:new Date().toISOString()});
   archive.disabled=true;archive.textContent='Sudah diarsipkan';
   await renderAssets(window.__lppProjectForReferences);
   if(window.toast)toast('Aset diarsipkan; file gambar tetap tersimpan.');
  }catch(error){alert('Aset belum dapat diarsipkan: '+(error.message||error));}
 });
 dialog.addEventListener('close',cleanup,{once:true});
 if(typeof dialog.showModal==='function')dialog.showModal();else{dialog.setAttribute('open','');}
}

document.addEventListener('click',async e=>{
 if(e.target.closest('#refDuplicateAudit')){
  try{
   const items=await all(window.__lppProjectForReferences?.id||'');
   const exact=await findExactDuplicateGroups(items);
   const visual=await findVisualDuplicateGroups(items,6);
   const lines=visual.map((g,i)=>(i+1)+'. '+g.length+' gambar mirip: '+g.map(x=>x.title||'Tanpa judul').join(' / '));
   const exactCount=exact.reduce((n,g)=>n+g.length,0);
   if(!visual.length){alert('Audit visual selesai. Tidak ditemukan kelompok gambar yang cukup mirip berdasarkan perceptual hash. Pemeriksaan manual tetap diperlukan untuk gambar dengan sudut, crop, atau pose berbeda. File identik byte: '+exactCount+'. Tidak ada gambar yang dihapus.');}
   else{openVisualAuditReview(visual);}
  }catch(err){alert('Audit duplikasi gagal: '+(err.message||err));}
  return;
 }
 if(e.target.closest('#refImportSeed')){document.getElementById('refSeedFile').click();return;}
 if(e.target.closest('#refChoose,#refPick')){document.getElementById('refFiles').click();return;}
 if(e.target.closest('#refExportAudit')){try{const items=await exportAll();const payload={schema:'lpp-reference-audit-v1',projectId:window.__lppProjectForReferences?.id||'',exportedAt:new Date().toISOString(),assets:items};const blob=new Blob([JSON.stringify(payload)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='lehan-reference-library-visual-audit.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1500);if(window.toast)toast('Paket audit visual disiapkan: '+items.length+' aset.');}catch(err){alert('Paket audit gagal dibuat: '+err.message);}return;}
 if(e.target.closest('#refRefresh')){renderAssets(window.__lppProjectForReferences);return;}
 const d=e.target.closest('[data-ref-down]');if(d){const x=(await all(window.__lppProjectForReferences.id)).find(a=>a.id===d.dataset.refDown);if(x){const u=URL.createObjectURL(x.blob),a=document.createElement('a');a.href=u;a.download=(x.title||'referensi').replace(/[^a-z0-9-_]/gi,'-')+'.'+((x.blob.type.split('/')[1])||'jpg');a.click();setTimeout(()=>URL.revokeObjectURL(u),1500);}return;}
 const r=e.target.closest('[data-ref-del]');if(r){if(confirm('Hapus gambar referensi ini?')){await del(r.dataset.refDel);renderAssets(window.__lppProjectForReferences);if(window.toast)toast('Referensi dihapus.');}return;}
});
document.addEventListener('input',e=>{if(['refSearch'].includes(e.target.id))renderAssets(window.__lppProjectForReferences);});
document.addEventListener('change',async e=>{if(['refFilterCategory','refFilterEpisode','refFilterStatus'].includes(e.target.id)){renderAssets(window.__lppProjectForReferences);return;}
 if(e.target.id==='refSeedFile'){const file=e.target.files?.[0];if(!file)return;try{const projectId=window.__lppProjectForReferences?.id;if(!projectId)throw new Error('Pilih proyek PUTRI TUJUH terlebih dahulu.');const raw=JSON.parse(await file.text());if(raw.schema!=='lpp-reference-seed-v1'||!Array.isArray(raw.assets)||!raw.assets.length)throw new Error('Paket referensi tidak valid atau bukan paket PUTRI TUJUH.');const count=await importAll(raw.assets);await renderAssets(window.__lppProjectForReferences);if(window.toast)toast(count+' aset referensi berhasil dimasukkan ke proyek aktif.');else alert(count+' aset referensi berhasil dimasukkan ke proyek aktif.');}catch(err){alert('Paket referensi belum dapat diimpor: '+err.message);}finally{e.target.value='';}return;}
 if(e.target.id!=='refFiles')return;
 const files=Array.from(e.target.files||[]);document.getElementById('refHint').textContent=files.length?files.length+' file dipilih':'Belum ada file dipilih';if(!files.length)return;
 const title=document.getElementById('refTitle').value.trim();const sourceUrl=document.getElementById('refSourceUrl').value.trim();if(sourceUrl&&!/^https:\/\//i.test(sourceUrl)){alert('URL sumber harus menggunakan HTTPS.');e.target.value='';return;}if(!title){alert('Isi nama referensi dahulu.');e.target.value='';return;}const uploadStatus=document.getElementById('refStatus').value,uploadVerifier=document.getElementById('refVerifiedBy').value.trim(),uploadSource=document.getElementById('refSourceName').value.trim()||document.getElementById('refSourceUrl').value.trim(),uploadCharacters=document.getElementById('refCharacters').value.trim(),uploadPrinceMaroonConfirmed=document.getElementById('refPrinceMaroonConfirmed').checked,uploadCandidate={title,note:document.getElementById('refNote').value,characters:uploadCharacters,sourceName:uploadSource};if(isPrinceAsset(uploadCandidate)&&['Terverifikasi','Disetujui sebagai acuan'].includes(uploadStatus)&&!uploadPrinceMaroonConfirmed){alert('Gambar memuat Pangeran Empang Kuala. Periksa busana merah marun tua bersulam emas dan centang konfirmasi sebelum memilih status verifikasi.');e.target.value='';return;}if(['Terverifikasi','Disetujui sebagai acuan'].includes(uploadStatus)&&(!uploadVerifier||!uploadSource)){alert('Status verifikasi memerlukan nama verifikator dan nama sumber atau URL sumber. Pilih Konsep atau lengkapi data sumber terlebih dahulu.');e.target.value='';return;}
 if(files.some(f=>!['image/jpeg','image/png','image/webp'].includes(f.type))){alert('Format yang didukung JPG, PNG, dan WebP.');e.target.value='';return;}
 try{for(let i=0;i<files.length;i++){await put({id:'ref-'+Date.now()+'-'+Math.random().toString(36).slice(2),projectId:window.__lppProjectForReferences.id,title:files.length>1?title+' '+(i+1):title,category:document.getElementById('refCategory').value,episode:document.getElementById('refEpisode').value,clips:document.getElementById('refClips').value.trim(),status:document.getElementById('refStatus').value,note:document.getElementById('refNote').value.trim(),characters:uploadCharacters,princeMaroonConfirmed:uploadPrinceMaroonConfirmed,sourceType:document.getElementById('refSourceType').value,sourceName:document.getElementById('refSourceName').value.trim(),sourceUrl:document.getElementById('refSourceUrl').value.trim(),verifiedBy:document.getElementById('refVerifiedBy').value.trim(),createdAt:new Date().toISOString(),blob:files[i]});}
 document.getElementById('refTitle').value='';document.getElementById('refNote').value='';document.getElementById('refCharacters').value='';document.getElementById('refPrinceMaroonConfirmed').checked=false;await renderAssets(window.__lppProjectForReferences);if(window.toast)toast(files.length+' gambar tersimpan di Master Reference Library.');
 }catch(err){alert('Gagal menyimpan gambar: '+err.message);}
});
window.LPPReferenceLibrary={page:function(p){window.__lppProjectForReferences=p;return page(p);},render:function(p){window.__lppProjectForReferences=p;renderAssets(p);},exportAll:exportAll,importAll:importAll,restoreAllSafely:restoreAllSafely,findApprovedCharacterReference:findApprovedCharacterReference,getClipReferenceAssets:getClipReferenceAssets};
})();