/* Backup Integrity Guard — schema v3. Includes IndexedDB Master Reference Library assets. */
(() => {
  const countState = (value, referenceAssets = []) => {
    const projects = Array.isArray(value?.projects) ? value.projects : [];
    return {
      projects: projects.length,
      characters: projects.reduce((n, p) => n + (Array.isArray(p.characters) ? p.characters.length : 0), 0),
      clips: projects.reduce((n, p) => n + (Array.isArray(p.clips) ? p.clips.length : 0), 0),
      imageReferences: projects.reduce((n, p) => n + (p.characters || []).reduce((m, c) =>
        m + ['referenceImage', 'referenceFront', 'referenceSide', 'referenceFullBody']
          .filter(k => typeof c[k] === 'string' && c[k].startsWith('data:image/')).length, 0), 0),
      referenceAssets: referenceAssets.length
    };
  };

  const sameCounts = (a, b) =>
    a.projects === b.projects && a.characters === b.characters &&
    a.clips === b.clips && a.imageReferences === b.imageReferences &&
    a.referenceAssets === b.referenceAssets;

  const button = document.getElementById('backupBtn');
  if (!button || button.dataset.integrityGuardBound === '1') return;
  button.dataset.integrityGuardBound = '1';

  // Capture phase prevents the older backup handler from creating an incomplete file.
  button.addEventListener('click', async event => {
    event.preventDefault();
    event.stopImmediatePropagation();

    try {
      const current = { projects: state.projects };
      const referenceLibrary = window.LPPReferenceLibrary;
      if (!referenceLibrary?.exportAll) {
        throw new Error('Master Reference Library belum siap. Backup dibatalkan agar gambar referensi tidak tertinggal.');
      }
      const referenceAssets = await referenceLibrary.exportAll();
      if (!Array.isArray(referenceAssets)) {
        throw new Error('Daftar gambar Master Reference Library tidak valid. Backup dibatalkan.');
      }
      for (const asset of referenceAssets) {
        if (!asset || typeof asset.id !== 'string' || typeof asset.projectId !== 'string' ||
            typeof asset.dataUrl !== 'string' ||
            !/^data:image\/(png|jpeg|webp);base64,/i.test(asset.dataUrl)) {
          throw new Error('Ada gambar pustaka yang tidak lengkap atau formatnya tidak valid. Backup dibatalkan.');
        }
      }

      const currentCounts = countState(current, referenceAssets);
      let storedCounts = null;
      let storedStateReadable = true;
      try {
        const raw = localStorage.getItem(KEY);
        if (raw) storedCounts = countState(JSON.parse(raw), referenceAssets);
      } catch (_) {
        storedStateReadable = false;
      }

      const warnings = [];
      if (currentCounts.clips === 0) warnings.push('Belum ada klip storyboard di data aktif.');
      if (currentCounts.clips === 1) warnings.push('Hanya ada 1 klip di data aktif. Periksa apakah klip lain memang tidak ada.');
      if (!storedStateReadable) warnings.push('Data tersimpan di perangkat tidak dapat dibaca untuk dibandingkan.');
      else if (storedCounts && !sameCounts(currentCounts, storedCounts)) {
        warnings.push('Jumlah proyek/karakter/klip di memori berbeda dari data tersimpan. Periksa perubahan yang belum disimpan.');
      }

      const summary = [
        'RINGKASAN BACKUP LENGKAP',
        'Proyek: ' + currentCounts.projects,
        'Karakter: ' + currentCounts.characters,
        'Klip storyboard: ' + currentCounts.clips,
        'Gambar karakter tertanam: ' + currentCounts.imageReferences,
        'Gambar Master Reference Library: ' + currentCounts.referenceAssets,
        '',
        ...warnings.map(w => 'PERINGATAN: ' + w),
        '',
        'Backup berisi proyek, karakter, storyboard, dan seluruh gambar Master Reference Library. Lanjutkan?'
      ].join('\n');

      if (!window.confirm(summary)) return;

      const payload = {
        schemaVersion: 3,
        exportedAt: new Date().toISOString(),
        activeProjectId: state.activeProjectId,
        backupAudit: { counts: currentCounts, persistedCounts: storedCounts, warnings },
        projects: state.projects,
        referenceAssets
      };

      const serialized = JSON.stringify(payload);
      const verified = JSON.parse(serialized);
      const verifiedCounts = countState(verified, verified.referenceAssets);
      if (!sameCounts(currentCounts, verifiedCounts)) {
        throw new Error('Verifikasi internal backup gagal: jumlah data berubah saat serialisasi.');
      }
      if (verified.referenceAssets.length !== referenceAssets.length) {
        throw new Error('Verifikasi gambar referensi gagal. Backup tidak dibuat.');
      }

      const filename = 'lehan-ai-film-studio-workspace-backup.json';
      const anchor = document.createElement('a');
      const url = URL.createObjectURL(new Blob([serialized], { type: 'application/json' }));
      anchor.href = url;
      anchor.download = filename;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1500);

      if (typeof toast === 'function') {
        toast('Backup lengkap terverifikasi: ' + currentCounts.projects + ' proyek, ' +
          currentCounts.characters + ' karakter, ' + currentCounts.clips + ' klip, dan ' +
          currentCounts.referenceAssets + ' gambar pustaka.');
      }
    } catch (error) {
      if (typeof toast === 'function') toast('Backup gagal: ' + (error.message || 'kesalahan tidak diketahui'));
    }
  }, true);
})();
