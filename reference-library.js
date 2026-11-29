/* Lehan AI Film Studio — Master Reference Library.
   Uploaded image blobs are stored in IndexedDB, separate from project localStorage. */
(function(){
'use strict';
const DB='lpp-film-reference-library-v1', STORE='assets';
let dbPromise=null, objectUrls=[];
function db(){if(dbPromise)return dbPromise;dbPromise=new Promise((resolve,reject)=>{const q=indexedDB.open(DB,1);q.onupgradeneeded=()=>{if(!q.result.objectStoreNames.contains(STORE))q.result.createObjectStore(STORE,{keyPath:'id'});};q.onsuccess=()=>resolve(q.result);q.onerror=()=>reject(q.error);});return dbPromise;}
function all(pid){return db().then(d=>new Promise((resolve,reject)=>{const q=d.transaction(STORE).objectStore(STORE).getAll();q.onsuccess=()=>resolve(q.result.filter(x=>x.projectId===pid).sort((a,b)=>b.createdAt.localeCompare(a.createdAt)));q.onerror=()=>reject(q.error);}));}
function allAssets(){return db().then(d=>new Promise((resolve,reject)=>{const q=d.transaction(STORE).objectStore(STORE).getAll();q.onsuccess=()=>resolve(q.result);q.onerror=()=>reject(q.error);}));}
function blobToDataUrl(blob){return new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=()=>reject(reader.error||new Error('Gagal membaca gambar referensi.'));reader.readAsDataURL(blob);});}
async function exportAll(){const items=await allAssets();return Promise.all(items.map(async x=>({id:x.id,projectId:x.projectId,title:x.title,category:x.category,episode:x.episode,clips:x.clips,status:x.status,note:x.note,createdAt:x.createdAt,dataUrl:await blobToDataUrl(x.blob)})));}
async function importAll(items){if(!Array.isArray(items))throw new Error('Daftar aset referensi tidak valid.');const prepared=[];for(const x of items){if(!x||typeof x.id!=='string'||typeof x.projectId!=='string'||typeof x.dataUrl!=='string'||!/^data:image\/(png|jpeg|webp);base64,/i.test(x.dataUrl))throw new Error('Format salah satu gambar referensi pada backup tidak valid.');const response=await fetch(x.dataUrl);if(!response.ok)throw new Error('Gagal membaca salah satu gambar referensi dari backup.');const blob=await response.blob();if(!/^image\/(png|jpeg|webp)$/i.test(blob.type))throw new Error('Tipe file gambar referensi tidak didukung.');prepared.push({id:x.id,projectId:x.projectId,title:x.title||'Referensi',category:x.category||'Lainnya',episode:x.episode||'all',clips:x.clips||'',status:x.status||'Konsep',note:x.note||'',createdAt:x.createdAt||new Date().toISOString(),blob});}if(!prepared.length)return 0;const d=await db();await new Promise((resolve,reject)=>{const tx=d.transaction(STORE,'readwrite'),store=tx.objectStore(STORE);prepared.forEach(item=>store.put(item));tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error||new Error('Transaksi pemulihan gambar gagal.'));tx.onabort=()=>reject(tx.error||new Error('Pemulihan gambar dibatalkan.'));});return prepared.length;}
function put(x){return db().then(d=>new Promise((resolve,reject)=>{const t=d.transaction(STORE,'readwrite');t.objectStore(STORE).put(x);t.oncomplete=resolve;t.onerror=()=>reject(t.error);}));}
function del(id){return db().then(d=>new Promise((resolve,reject)=>{const t=d.transaction(STORE,'readwrite');t.objectStore(STORE).delete(id);t.oncomplete=resolve;t.onerror=()=>reject(t.error);}));}
function esc(s){return String(s||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function page(p){
 return '<div class="page-head"><div><div class="eyebrow">PRODUCTION ASSETS</div><h1>Master Reference Library</h1><p>Pustaka gambar induk untuk karakter, properti, lokasi, kostum, dan storyboard. Gambar disimpan terpisah dari data proyek.</p></div><button class="btn btn-primary" id="refChoose">＋ Tambah referensi</button></div>'+
 '<section class="panel" style="margin-top:16px"><h3>Tambah referensi visual</h3><div class="form-grid">'+
 '<label>Nama referensi<input id="refTitle" maxlength="100" placeholder="Contoh: Tepak Sirih — tampilan terbuka"></label>'+
 '<label>Kategori<select id="refCategory"><option>Properti adat</option><option>Lokasi</option><option>Karakter</option><option>Kostum</option><option>Warna dan tekstur</option><option>Storyboard</option><option>Lainnya</option></select></label>'+
 '<label>Episode<select id="refEpisode"><option value="2">Episode 2 — Pinangan dari Negeri Seberang</option><option value="1">Episode 1 — Kerajaan Seri Bunga Tanjung</option><option value="all">Master / Semua episode</option></select></label>'+
 '<label>Rentang klip<input id="refClips" placeholder="Contoh: KLIP 02–17"></label>'+
 '<label>Status<select id="refStatus"><option>Konsep</option><option>Menunggu persetujuan</option><option>Disetujui</option><option>Arsip</option></select></label>'+
 '<label>Catatan<textarea id="refNote" rows="2" placeholder="Sumber, aturan kontinuitas, batasan penggunaan..."></textarea></label></div>'+
 '<input id="refFiles" type="file" accept="image/png,image/jpeg,image/webp" multiple hidden><p><button class="btn btn-outline" id="refPick">Pilih gambar dari galeri HP</button> <span class="muted" id="refHint">Belum ada file dipilih.</span></p></section>'+
 '<section class="panel" style="margin-top:16px"><div class="section-head"><h3>Aset tersimpan</h3><small id="refCount">Memuat...</small></div><div id="refGrid" class="reference-grid">Memuat pustaka...</div></section>'+
 '<section class="panel" style="margin-top:16px"><h3>Aturan pemakaian</h3><ul><li>Master Character Sheet Revisi 02 tetap menjadi acuan wajah resmi.</li><li>Concept board tidak menggantikan foto karakter atau kostum yang telah disetujui.</li><li>Tepak sirih dan tujuh combol harus konsisten pada KLIP 02–17.</li><li>Status Disetujui hanya diberikan setelah pemeriksaan Bang Lehan.</li><li>Gambar disimpan pada browser/perangkat ini. Unduh salinan cadangan secara berkala.</li></ul></section>';
}
async function renderAssets(p){
 const host=document.getElementById('refGrid');if(!host)return;
 try{const items=await all(p.id);objectUrls.forEach(u=>URL.revokeObjectURL(u));objectUrls=[];
 document.getElementById('refCount').textContent=items.length+' gambar tersimpan';
 if(!items.length){host.innerHTML='<p class="muted">Belum ada aset. Tambahkan gambar dari galeri untuk memulai.</p>';return;}
 host.innerHTML=items.map(x=>{const u=URL.createObjectURL(x.blob);objectUrls.push(u);return '<article class="reference-card"><img src="'+u+'" alt="'+esc(x.title)+'"><div class="reference-card-body"><b>'+esc(x.title)+'</b><small>'+esc(x.category)+' · '+(x.episode==='all'?'Master':'Episode '+esc(x.episode))+'</small><small>'+esc(x.clips||'Semua klip')+'</small><span class="reference-status">'+esc(x.status)+'</span><p>'+esc(x.note)+'</p><div class="reference-card-actions"><button class="btn btn-outline btn-small" data-ref-down="'+esc(x.id)+'">Unduh</button><button class="btn btn-outline btn-small" data-ref-del="'+esc(x.id)+'">Hapus</button></div></div></article>';}).join('');
 }catch(e){host.textContent='Pustaka gagal dibuka: '+e.message;}
}
document.addEventListener('click',async e=>{
 if(e.target.closest('#refChoose,#refPick')){document.getElementById('refFiles').click();return;}
 if(e.target.closest('#refRefresh')){renderAssets(window.__lppProjectForReferences);return;}
 const d=e.target.closest('[data-ref-down]');if(d){const x=(await all(window.__lppProjectForReferences.id)).find(a=>a.id===d.dataset.refDown);if(x){const u=URL.createObjectURL(x.blob),a=document.createElement('a');a.href=u;a.download=(x.title||'referensi').replace(/[^a-z0-9-_]/gi,'-')+'.'+((x.blob.type.split('/')[1])||'jpg');a.click();setTimeout(()=>URL.revokeObjectURL(u),1500);}return;}
 const r=e.target.closest('[data-ref-del]');if(r){if(confirm('Hapus gambar referensi ini?')){await del(r.dataset.refDel);renderAssets(window.__lppProjectForReferences);if(window.toast)toast('Referensi dihapus.');}return;}
});
document.addEventListener('change',async e=>{
 if(e.target.id!=='refFiles')return;
 const files=Array.from(e.target.files||[]);document.getElementById('refHint').textContent=files.length?files.length+' file dipilih':'Belum ada file dipilih';if(!files.length)return;
 const title=document.getElementById('refTitle').value.trim();if(!title){alert('Isi nama referensi dahulu.');e.target.value='';return;}
 if(files.some(f=>!['image/jpeg','image/png','image/webp'].includes(f.type))){alert('Format yang didukung JPG, PNG, dan WebP.');e.target.value='';return;}
 try{for(let i=0;i<files.length;i++){await put({id:'ref-'+Date.now()+'-'+Math.random().toString(36).slice(2),projectId:window.__lppProjectForReferences.id,title:files.length>1?title+' '+(i+1):title,category:document.getElementById('refCategory').value,episode:document.getElementById('refEpisode').value,clips:document.getElementById('refClips').value.trim(),status:document.getElementById('refStatus').value,note:document.getElementById('refNote').value.trim(),createdAt:new Date().toISOString(),blob:files[i]});}
 document.getElementById('refTitle').value='';document.getElementById('refNote').value='';e.target.value='';await renderAssets(window.__lppProjectForReferences);if(window.toast)toast(files.length+' gambar tersimpan di Master Reference Library.');
 }catch(err){alert('Gagal menyimpan gambar: '+err.message);}
});
window.LPPReferenceLibrary={page:function(p){window.__lppProjectForReferences=p;return page(p);},render:function(p){window.__lppProjectForReferences=p;renderAssets(p);},exportAll:exportAll,importAll:importAll};
})();