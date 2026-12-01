/* Backup Health Monitor — read-only diagnostics for local workspace and reference assets. */
(() => {
  'use strict';
  const STORAGE_KEY = 'lpp-lehan-film-studio-v01';
  const $ = (selector, root = document) => root.querySelector(selector);
  const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g, ch => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[ch]);
  const countWorkspace = data => {
    const projects = Array.isArray(data?.projects) ? data.projects : [];
    return {
      projects: projects.length,
      characters: projects.reduce((sum, p) => sum + (Array.isArray(p.characters) ? p.characters.length : 0), 0),
      clips: projects.reduce((sum, p) => sum + (Array.isArray(p.clips) ? p.clips.length : 0), 0),
      embeddedImages: projects.reduce((sum, p) => sum + (p.characters || []).reduce((n, c) =>
        n + ['referenceImage', 'referenceFront', 'referenceSide', 'referenceFullBody']
          .filter(key => typeof c[key] === 'string' && /^data:image\//i.test(c[key])).length, 0), 0)
    };
  };
  const validProject = p => !!p && typeof p === 'object' && !Array.isArray(p) &&
    typeof p.name === 'string' && !!p.name.trim() &&
    Array.isArray(p.characters) && Array.isArray(p.clips) &&
    p.characters.every(c => c && typeof c === 'object' && !Array.isArray(c)) &&
    p.clips.every(c => c && typeof c === 'object' && !Array.isArray(c));
  const statusRow = (label, value, tone = 'neutral', detail = '') =>
    '<div class="bhm-row"><div><b>' + escapeHtml(label) + '</b>' +
    (detail ? '<small>' + escapeHtml(detail) + '</small>' : '') +
    '</div><span class="bhm-pill ' + tone + '">' + escapeHtml(value) + '</span></div>';
  function install() {
    const actions = $('.top-actions');
    if (!actions || $('#backupHealthBtn')) return;
    const button = document.createElement('button');
    button.type = 'button';
    button.id = 'backupHealthBtn';
    button.className = 'btn btn-outline btn-small';
    button.textContent = '◉ Kesehatan Backup';
    actions.insertBefore(button, $('#backupBtn') || null);

    const dialog = document.createElement('dialog');
    dialog.id = 'backupHealthDialog';
    dialog.className = 'bhm-dialog';
    dialog.innerHTML = '<div class="bhm-head"><div><span class="eyebrow">DATA PROTECTION</span><h2>Kesehatan Backup</h2><p>Pemeriksaan baca-saja. Tidak mengubah, menghapus, atau memindahkan data.</p></div><button type="button" class="icon-btn" id="bhmClose" aria-label="Tutup">×</button></div>' +
      '<div id="bhmReport" class="bhm-report"><p>Menyiapkan pemeriksaan...</p></div>' +
      '<div class="bhm-actions"><button type="button" class="btn btn-outline" id="bhmRefresh">Periksa ulang</button><button type="button" class="btn btn-primary" id="bhmBackup">Buat backup lengkap</button></div>' +
      '<p class="bhm-footnote">Catatan: aplikasi tidak dapat memastikan file unduhan benar-benar tersimpan di galeri/penyimpanan HP. Setelah mengunduh, simpan salinannya di lokasi lain.</p>';
    document.body.appendChild(dialog);

    const style = document.createElement('style');
    style.textContent = '.bhm-dialog{width:min(680px,calc(100% - 24px));max-height:88vh;overflow:auto;border:1px solid #343944;border-radius:18px;padding:20px;background:#171a21;color:#f1f2f5}.bhm-dialog::backdrop{background:#050609bb}.bhm-head{display:flex;justify-content:space-between;gap:16px;align-items:flex-start}.bhm-head h2{margin:5px 0}.bhm-head p,.bhm-footnote{color:#aab0bd;font-size:13px;line-height:1.5}.bhm-report{margin-top:16px;border:1px solid #303540;border-radius:12px;padding:12px}.bhm-row{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:10px 2px;border-bottom:1px solid #2b303a}.bhm-row:last-child{border-bottom:0}.bhm-row small{display:block;color:#aab0bd;margin-top:3px;line-height:1.4}.bhm-pill{white-space:nowrap;font-size:11px;border-radius:20px;padding:5px 9px;background:#343944;color:#e5e7eb}.bhm-pill.good{background:#183b2d;color:#a8e5c2}.bhm-pill.warn{background:#493a1c;color:#f4d58b}.bhm-pill.bad{background:#4a2528;color:#ffb6bc}.bhm-section{font-size:12px;letter-spacing:.08em;color:#9ca3af;margin:15px 0 4px}.bhm-actions{display:flex;flex-wrap:wrap;gap:8px;margin-top:14px}.bhm-footnote{margin:14px 0 0}.bhm-error{color:#ffb6bc}';
    document.head.appendChild(style);

    button.addEventListener('click', async () => {
      dialog.showModal();
      await refresh();
    });
    $('#bhmClose', dialog).addEventListener('click', () => dialog.close());
    $('#bhmRefresh', dialog).addEventListener('click', refresh);
    $('#bhmBackup', dialog).addEventListener('click', () => {
      const backup = $('#backupBtn');
      if (backup) backup.click();
      else alert('Tombol backup utama tidak ditemukan. Muat ulang aplikasi lalu coba lagi.');
    });
    dialog.addEventListener('click', event => {
      if (event.target === dialog) dialog.close();
    });
  }

  async function refresh() {
    const host = $('#bhmReport');
    if (!host) return;
    host.innerHTML = '<p>Memeriksa data proyek dan gambar referensi...</p>';
    const rows = [];
    let raw = null, stored = null, assets = null, storage = null;
    try {
      raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) throw new Error('Data workspace belum ditemukan pada penyimpanan browser.');
      stored = JSON.parse(raw);
      if (!Array.isArray(stored.projects)) throw new Error('Struktur daftar proyek tidak valid.');
      const invalid = stored.projects.filter(p => !validProject(p));
      const counts = countWorkspace(stored);
      rows.push(statusRow('Data workspace', invalid.length ? 'Perlu diperiksa' : 'Struktur valid',
        invalid.length ? 'bad' : 'good', invalid.length ? invalid.length + ' proyek memiliki struktur yang tidak lengkap.' : 'JSON dapat dibaca dan struktur proyek memenuhi pemeriksaan dasar.'));
      rows.push(statusRow('Jumlah proyek', counts.projects, 'neutral'));
      rows.push(statusRow('Jumlah karakter', counts.characters, 'neutral'));
      rows.push(statusRow('Jumlah klip storyboard', counts.clips, counts.clips ? 'good' : 'warn'));
      rows.push(statusRow('Gambar tertanam dalam data karakter', counts.embeddedImages, 'neutral',
        'Gambar utama saat ini disimpan di IndexedDB; hitungan ini hanya mendeteksi data:image yang masih tertanam.'));
    } catch (error) {
      rows.push(statusRow('Data workspace', 'Gagal dibaca', 'bad', error.message));
    }

    try {
      if (!window.LPPReferenceLibrary?.exportAll) throw new Error('Modul Master Reference Library belum tersedia.');
      assets = await window.LPPReferenceLibrary.exportAll();
      if (!Array.isArray(assets)) throw new Error('Daftar aset tidak berbentuk array.');
      const malformed = assets.filter(asset => !asset || typeof asset.id !== 'string' ||
        typeof asset.projectId !== 'string' || typeof asset.dataUrl !== 'string' ||
        !/^data:image\/(png|jpeg|webp);base64,/i.test(asset.dataUrl));
      const projectIds = new Set((stored?.projects || []).map(p => p.id).filter(Boolean));
      const orphaned = assets.filter(asset => asset.projectId !== '__ACTIVE_PROJECT__' &&
        projectIds.size && !projectIds.has(asset.projectId)).length;
      rows.push(statusRow('Master Reference Library', malformed.length ? 'Perlu diperiksa' : 'Dapat dibaca',
        malformed.length ? 'bad' : 'good', assets.length + ' aset ditemukan; ' + malformed.length + ' format aset tidak valid.'));
      rows.push(statusRow('Aset tanpa proyek yang cocok', orphaned, orphaned ? 'warn' : 'good',
        'Pemeriksaan berdasarkan ID proyek yang tersimpan saat ini.'));
    } catch (error) {
      rows.push(statusRow('Master Reference Library', 'Gagal diperiksa', 'bad', error.message));
    }

    try {
      if (navigator.storage?.estimate) {
        storage = await navigator.storage.estimate();
        const used = Number(storage.usage || 0), quota = Number(storage.quota || 0);
        const pct = quota ? Math.round(used / quota * 100) : 0;
        const format = n => n < 1024 ? n + ' B' : n < 1048576 ? (n / 1024).toFixed(1) + ' KB' : (n / 1048576).toFixed(1) + ' MB';
        rows.push(statusRow('Kapasitas penyimpanan browser', quota ? pct + '% terpakai' : 'Tidak tersedia',
          pct >= 90 ? 'bad' : pct >= 75 ? 'warn' : 'good',
          'Perkiraan browser: ' + format(used) + ' digunakan dari ' + (quota ? format(quota) : 'kuota tidak diketahui') + '.'));
      } else {
        rows.push(statusRow('Kapasitas penyimpanan browser', 'Tidak didukung', 'warn',
          'Browser ini tidak menyediakan Storage Estimate API.'));
      }
    } catch (error) {
      rows.push(statusRow('Kapasitas penyimpanan browser', 'Tidak dapat diperiksa', 'warn', error.message));
    }

    rows.push(statusRow('Cadangan terakhir terverifikasi', 'Belum tercatat', 'warn',
      'Aplikasi belum menyimpan bukti bahwa file backup pernah diunduh, disalin, dan diuji pemulihannya.'));
    rows.push(statusRow('Google Drive', 'Belum diverifikasi', 'warn',
      'Pemeriksaan ini tidak menghubungi akun Google Drive atau menguji isi backup cloud.'));
    rows.push(statusRow('Uji pemulihan', 'Belum dilakukan', 'warn',
      'Jangan menguji restore pada satu-satunya salinan data aktif. Gunakan salinan backup terpisah.'));

    host.innerHTML = '<div class="bhm-section">RINGKASAN DATA LOKAL</div>' + rows.join('') +
      '<div class="bhm-section">WAKTU PEMERIKSAAN</div><p>' + escapeHtml(new Date().toLocaleString('id-ID')) + '</p>';
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', install, { once: true });
  else install();
  window.LPPBackupHealthMonitor = { refresh };
})();