(() => {
  'use strict';
  const CLIENT_KEY='lpp-lehan-google-drive-client-id-v1';
  const BACKUP_NAME='Lehan AI Film Studio - Workspace Backup.json';
  const SCOPE='https://www.googleapis.com/auth/drive.file';
  let token='',tokenExpiry=0,tokenClient=null,clientId='';
  const $=s=>document.querySelector(s);
  const status=(message,error=false)=>{const el=$('#driveStatus');if(el){el.textContent=message;el.style.color=error?'#ff9b9b':'';}};
  const validClientId=value=>/^[0-9]+-[a-z0-9-]+\.apps\.googleusercontent\.com$/i.test(String(value||'').trim());
  function readClientId(){return (localStorage.getItem(CLIENT_KEY)||'').trim();}
  function setClientId(value){
    const clean=String(value||'').trim();
    if(!validClientId(clean))throw new Error('Client ID tidak valid. Salin seluruh Client ID Web dari Google Cloud Console.');
    localStorage.setItem(CLIENT_KEY,clean);clientId=clean;token='';tokenExpiry=0;tokenClient=null;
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
        client_id:clientId,
        scope:SCOPE,
        callback:response=>{
          if(response?.error){reject(new Error('Google OAuth: '+(response.error_description||response.error)));return;}
          if(!response?.access_token){reject(new Error('Google tidak mengembalikan access token.'));return;}
          token=response.access_token;
          tokenExpiry=Date.now()+(Number(response.expires_in)||3600)*1000;
          resolve(token);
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
  async function findBackup(){
    const q="name='"+BACKUP_NAME.replace(/'/g,"\\'")+"' and trashed=false";
    const url='https://www.googleapis.com/drive/v3/files?'+new URLSearchParams({q,spaces:'drive',pageSize:'20',orderBy:'modifiedTime desc',fields:'files(id,name,modifiedTime,size,mimeType)'});
    const response=await driveRequest(url);
    const data=await response.json();
    return data.files?.[0]||null;
  }
  function multipartBody(metadata,json,boundary){
    return '--'+boundary+'\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n'+JSON.stringify(metadata)+'\r\n--'+boundary+'\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n'+json+'\r\n--'+boundary+'--';
  }
  async function uploadBackup(){
    const bridge=window.LPPStudioDriveBridge;
    if(!bridge?.exportWorkspace)throw new Error('Data workspace belum siap untuk dicadangkan.');
    const json=bridge.exportWorkspace();
    const parsed=JSON.parse(json);
    if(!Array.isArray(parsed.projects)||!parsed.projects.length)throw new Error('Belum ada proyek untuk dicadangkan.');
    const existing=await findBackup();
    const boundary='lpp_drive_backup_'+Date.now();
    const metadata={name:BACKUP_NAME,mimeType:'application/json',appProperties:{application:'lehan-ai-film-studio',schemaVersion:'2'}};
    const endpoint='https://www.googleapis.com/upload/drive/v3/files'+(existing?'/'+encodeURIComponent(existing.id):'')+'?'+new URLSearchParams({uploadType:'multipart',fields:'id,name,modifiedTime,size'});
    const response=await driveRequest(endpoint,{method:existing?'PATCH':'POST',headers:{'Content-Type':'multipart/related; boundary='+boundary},body:multipartBody(metadata,json,boundary)});
    const saved=await response.json();
    status('Backup berhasil disimpan di Google Drive: '+saved.name+' · '+(saved.modifiedTime?new Date(saved.modifiedTime).toLocaleString('id-ID'):'waktu tersimpan tersedia')+'. Data lokal tetap dipertahankan.');
    return saved;
  }
  async function restoreBackup(){
    const file=await findBackup();
    if(!file){status('Belum ditemukan file backup Lehan AI Film Studio pada Drive akun ini.',true);return;}
    const response=await driveRequest('https://www.googleapis.com/drive/v3/files/'+encodeURIComponent(file.id)+'?alt=media');
    const raw=await response.text();
    const count=window.LPPStudioDriveBridge.restoreWorkspace(raw);
    status('Pemulihan selesai: '+count+' proyek dari backup Drive telah digabungkan. Proyek lokal dengan ID yang sama diperbarui dari backup. Periksa Dashboard.');
  }
  function bindUI(){
    const input=$('#driveClientId');
    if(input&&!input.dataset.bound){
      input.dataset.bound='1';
      input.value=readClientId();
      const save=$('#driveSaveClient');
      if(save)save.addEventListener('click',()=>{try{setClientId(input.value);status('Client ID tersimpan di browser ini. Client Secret tidak diperlukan.');}catch(e){status(e.message,true);}});
      const connect=$('#driveConnect');
      if(connect)connect.addEventListener('click',async()=>{try{if(input.value.trim()!==readClientId())setClientId(input.value);status('Menunggu persetujuan Google...');await getToken(true);status('Google Drive berhasil dihubungkan untuk sesi browser ini.');}catch(e){status(e.message,true);}});
      const backup=$('#driveBackup');
      if(backup)backup.addEventListener('click',async()=>{try{if(input.value.trim()!==readClientId())setClientId(input.value);status('Menghubungkan Google Drive dan menyiapkan backup...');await getToken();const result=await uploadBackup();if(result)status('Backup berhasil disimpan: '+result.name+'. Data lokal tidak dihapus.');}catch(e){status(e.message,true);}});
      const restore=$('#driveRestore');
      if(restore)restore.addEventListener('click',async()=>{try{if(input.value.trim()!==readClientId())setClientId(input.value);if(!confirm('Pulihkan backup Google Drive? Proyek dengan ID yang sama akan diperbarui dari backup; proyek lokal lain tetap dipertahankan. Buat backup terbaru terlebih dahulu jika ada perubahan lokal penting.'))return;status('Mencari backup di Google Drive...');await getToken();await restoreBackup();}catch(e){status(e.message,true);}});
      if(readClientId())status('Client ID tersimpan. Hubungkan Google Drive untuk memberi izin akses.');
    }
  }
  const observer=new MutationObserver(bindUI);
  window.addEventListener('DOMContentLoaded',()=>{const app=$('#app');if(app)observer.observe(app,{childList:true,subtree:true});bindUI();});
  document.addEventListener('visibilitychange',()=>{if(document.hidden){token='';tokenExpiry=0;}});
})();