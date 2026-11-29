(() => {
  'use strict';
  const CLIENT_KEY='lpp-lehan-google-drive-client-id-v1';
  const BACKUP_NAME='Lehan AI Film Studio - Workspace Backup.json';
  const SCOPE='https://www.googleapis.com/auth/drive.file';
  let token='',tokenExpiry=0,tokenClient=null,clientId='',busy=false;
  const $=s=>document.querySelector(s);
  const status=(message,error=false)=>{const el=$('#driveStatus');if(el){el.textContent=message;el.style.color=error?'#ff9b9b':'';}};
  const validClientId=value=>/^[0-9]+-[a-z0-9-]+\.apps\.googleusercontent\.com$/i.test(String(value||'').trim());
  function readClientId(){return (localStorage.getItem(CLIENT_KEY)||'').trim();}
  function setClientId(value){
    const clean=String(value||'').trim();
    if(!validClientId(clean))throw new Error('Client ID tidak valid. Salin seluruh Client ID Web dari Google Cloud Console.');
    localStorage.setItem(CLIENT_KEY,clean);clientId=clean;token='';tokenExpiry=0;tokenClient=null;
  }
  function setBusy(value){
    busy=value;
    ['#driveConnect','#driveBackup','#driveRestore','#driveSaveClient'].forEach(sel=>{const el=$(sel);if(el)el.disabled=value;});
    const backup=$('#driveBackup');if(backup)backup.textContent=value?'Memproses...':'Backup sekarang';
  }
  function waitForGoogle(){
    return new Promise((resolve,reject)=>{
      const start=Date.now();
      const check=()=>{if(window.google?.accounts?.oauth2){resolve();return;}if(Date.now()-start>15000){reject(new Error('Google Identity Services belum termuat. Periksa koneksi internet lalu muat ulang halaman.'));return;}setTimeout(check,250);};
      check();
    });
  }
  async function getToken(force=false){
    if(!force&&token&&Date.now()<tokenExpiry-60000)return token;
    clientId=readClientId();
    if(!validClientId(clientId))throw new Error('Masukkan dan simpan Google OAuth Client ID terlebih dahulu.');
    await waitForGoogle();
    return new Promise((resolve,reject)=>{
      tokenClient=window.google.accounts.oauth2.initTokenClient({
        client_id:clientId,scope:SCOPE,
        callback:response=>{
          if(response?.error){reject(new Error('Google OAuth: '+(response.error_description||response.error)));return;}
          if(!response?.access_token){reject(new Error('Google tidak mengembalikan access token.'));return;}
          token=response.access_token;tokenExpiry=Date.now()+(Number(response.expires_in)||3600)*1000;resolve(token);
        },
        error_callback:error=>reject(new Error(error?.message||'Jendela izin Google tidak dapat dibuka. Izinkan popup untuk situs ini.'))
      });
      tokenClient.requestAccessToken({prompt:force?'consent':''});
    });
  }
  async function driveRequest(url,options={}){
    const access=await getToken();
    const response=await fetch(url,{...options,headers:{...(options.headers||{}),Authorization:'Bearer '+access}});
    if(!response.ok){let detail='';try{const data=await response.json();detail=data.error?.message||JSON.stringify(data.error||data);}catch{}throw new Error('Google Drive API ('+response.status+'): '+(detail||response.statusText));}
    return response;
  }
  async function listBackups(){
    const q="name='"+BACKUP_NAME.replace(/'/g,"\\'")+"' and trashed=false";
    const files=[];let pageToken='';
    do{
      const params={q,spaces:'drive',pageSize:'100',orderBy:'modifiedTime desc',fields:'nextPageToken,files(id,name,modifiedTime,size,mimeType)'};
      if(pageToken)params.pageToken=pageToken;
      const response=await driveRequest('https://www.googleapis.com/drive/v3/files?'+new URLSearchParams(params));
      const data=await response.json();files.push(...(data.files||[]));pageToken=data.nextPageToken||'';
    }while(pageToken);
    return files.sort((a,b)=>Date.parse(b.modifiedTime||0)-Date.parse(a.modifiedTime||0));
  }
  function countBackup(data){
    const projects=Array.isArray(data.projects)?data.projects:[];
    return {
      projects:projects.length,
      characters:projects.reduce((n,p)=>n+(Array.isArray(p.characters)?p.characters.length:0),0),
      clips:projects.reduce((n,p)=>n+(Array.isArray(p.clips)?p.clips.length:0),0),
      referenceAssets:Array.isArray(data.referenceAssets)?data.referenceAssets.length:0,
      embeddedCharacterImages:projects.reduce((n,p)=>n+(p.characters||[]).reduce((m,c)=>m+['referenceImage','referenceFront','referenceSide','referenceFullBody'].filter(k=>typeof c[k]==='string'&&c[k].startsWith('data:image/')).length,0),0)
    };
  }
  async function uploadBackup(){
    const bridge=window.LPPStudioDriveBridge;
    if(!bridge?.exportWorkspace)throw new Error('Data workspace belum siap untuk dicadangkan.');
    const json=await bridge.exportWorkspace(),parsed=JSON.parse(json);
    if(!Array.isArray(parsed.projects)||!parsed.projects.length)throw new Error('Belum ada proyek untuk dicadangkan.');
    if(!Array.isArray(parsed.referenceAssets))throw new Error('Daftar gambar Master Reference Library tidak terbaca. Backup dibatalkan agar tidak menyimpan cadangan yang tidak lengkap.');
    for(const asset of parsed.referenceAssets){
      if(!asset||typeof asset.id!=='string'||typeof asset.projectId!=='string'||typeof asset.dataUrl!=='string'||!/^data:image\/(png|jpeg|webp);base64,/i.test(asset.dataUrl))throw new Error('Ada gambar referensi yang formatnya tidak valid. Backup dibatalkan.');
    }
    const counts=countBackup(parsed),files=await listBackups(),existing=files[0]||null;
    const metadata={name:BACKUP_NAME,mimeType:'application/json',appProperties:{application:'lehan-ai-film-studio',schemaVersion:'3'}};
    const endpoint='https://www.googleapis.com/upload/drive/v3/files'+(existing?'/'+encodeURIComponent(existing.id):'')+'?'+new URLSearchParams({uploadType:'resumable',fields:'id,name,modifiedTime,size'});
    const access=await getToken();
    const session=await fetch(endpoint,{method:existing?'PATCH':'POST',headers:{Authorization:'Bearer '+access,'Content-Type':'application/json; charset=UTF-8','X-Upload-Content-Type':'application/json','X-Upload-Content-Length':String(new Blob([json]).size)},body:JSON.stringify(metadata)});
    if(!session.ok){let detail='';try{detail=(await session.json()).error?.message||'';}catch{}throw new Error('Google Drive gagal memulai upload ('+session.status+'): '+(detail||session.statusText));}
    const uploadUrl=session.headers.get('Location');
    if(!uploadUrl)throw new Error('Google Drive tidak mengembalikan alamat sesi upload.');
    const uploaded=await fetch(uploadUrl,{method:'PUT',headers:{Authorization:'Bearer '+access,'Content-Type':'application/json'},body:json});
    if(!uploaded.ok){let detail='';try{detail=(await uploaded.json()).error?.message||'';}catch{}throw new Error('Upload backup gagal ('+uploaded.status+'): '+(detail||uploaded.statusText));}
    const saved=await uploaded.json();
    status('Backup terverifikasi di Google Drive: '+counts.projects+' proyek · '+counts.characters+' karakter · '+counts.clips+' klip · '+counts.referenceAssets+' gambar pustaka · '+counts.embeddedCharacterImages+' gambar karakter. '+(files.length>1?'Ditemukan '+files.length+' file backup bernama sama; file terbaru diperbarui, salinan lama belum dihapus. ':'')+'Data lokal tetap dipertahankan.');
    return saved;
  }
  async function restoreBackup(){
    const files=await listBackups(),file=files[0];
    if(!file){status('Belum ditemukan file backup Lehan AI Film Studio pada Drive akun ini.',true);return;}
    const response=await driveRequest('https://www.googleapis.com/drive/v3/files/'+encodeURIComponent(file.id)+'?alt=media');
    const raw=await response.text();let parsed;
    try{parsed=JSON.parse(raw);}catch{throw new Error('Isi file backup bukan JSON yang valid. Data lokal tidak diubah.');}
    const counts=countBackup(parsed);
    if(!counts.projects||!Array.isArray(parsed.referenceAssets))throw new Error('Backup tidak lengkap: proyek atau daftar gambar pustaka tidak ditemukan. Data lokal tidak diubah.');
    const detail='BACKUP GOOGLE DRIVE TERBARU\nTanggal: '+(file.modifiedTime?new Date(file.modifiedTime).toLocaleString('id-ID'):'tidak tersedia')+
      '\nProyek: '+counts.projects+'\nKarakter: '+counts.characters+'\nKlip: '+counts.clips+'\nGambar pustaka: '+counts.referenceAssets+
      '\nGambar karakter tertanam: '+counts.embeddedCharacterImages+
      (files.length>1?'\n\nAda '+files.length+' file backup bernama sama. Yang dipakai adalah file terbaru.':'')+
      '\n\nLanjutkan pemulihan/penggabungan? Proyek dengan ID sama akan diperbarui dari backup.';
    if(!confirm(detail))return;
    const restored=await window.LPPStudioDriveBridge.restoreWorkspace(raw);
    status('Pemulihan selesai: '+restored.projects+' proyek dan '+restored.referenceAssets+' gambar pustaka. Periksa Dashboard dan Master Reference Library. Data lokal lain tetap dipertahankan.');
  }
  function bindUI(){
    const input=$('#driveClientId');
    if(input&&!input.dataset.bound){
      input.dataset.bound='1';input.value=readClientId();
      const save=$('#driveSaveClient');
      if(save)save.addEventListener('click',()=>{if(busy)return;try{setClientId(input.value);status('Client ID tersimpan di browser ini. Client Secret tidak diperlukan.');}catch(e){status(e.message,true);}});
      const connect=$('#driveConnect');
      if(connect)connect.addEventListener('click',async()=>{if(busy)return;setBusy(true);try{if(input.value.trim()!==readClientId())setClientId(input.value);status('Menunggu persetujuan Google...');await getToken(true);status('Google Drive berhasil dihubungkan untuk sesi browser ini.');}catch(e){status(e.message,true);}finally{setBusy(false);}});
      const backup=$('#driveBackup');
      if(backup)backup.addEventListener('click',async()=>{if(busy)return;setBusy(true);try{if(input.value.trim()!==readClientId())setClientId(input.value);status('Menyiapkan dan memeriksa backup lengkap...');await getToken();await uploadBackup();}catch(e){status(e.message,true);}finally{setBusy(false);}});
      const restore=$('#driveRestore');
      if(restore)restore.addEventListener('click',async()=>{if(busy)return;setBusy(true);try{if(input.value.trim()!==readClientId())setClientId(input.value);status('Mencari dan memeriksa backup terbaru di Google Drive...');await getToken();await restoreBackup();}catch(e){status(e.message,true);}finally{setBusy(false);}});
      if(readClientId())status('Client ID tersimpan. Hubungkan Google Drive untuk memberi izin akses.');
    }
  }
  const observer=new MutationObserver(bindUI);
  window.addEventListener('DOMContentLoaded',()=>{const app=$('#app');if(app)observer.observe(app,{childList:true,subtree:true});bindUI();});
})();