window.GDUniverse = window.GDUniverse || {};
window.GDUniverse.CustomAudio = (function () {
  const DB_NAME = 'GDUniverseAudio';
  const STORE = 'tracks';
  const META_KEY = 'gd_custom_audio_meta_v1';

  function isFormatSupported(file) {
    const audio = document.createElement('audio');
    return Boolean(file.type && audio.canPlayType(file.type) !== '');
  }

  function openDb() {
    return new Promise((resolve, reject) => {
      if (!('indexedDB' in window)) return reject(new Error('IndexedDB не поддерживается'));
      const req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = () => req.result.createObjectStore(STORE);
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }

  function getMeta() {
    try { return JSON.parse(localStorage.getItem(META_KEY) || '[]'); } catch { return []; }
  }
  function saveMeta(list) {
    try { localStorage.setItem(META_KEY, JSON.stringify(list)); } catch {}
  }

  async function addFile(file, title, category, assignEvent) {
    if (!isFormatSupported(file)) throw new Error('Формат аудио не поддерживается браузером.');
    if (file.size > 15 * 1024 * 1024) throw new Error('Файл превышает лимит 15 МБ.');

    const dataUrl = await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(new Error('Ошибка чтения файла'));
      reader.readAsDataURL(file);
    });

    const id = 'custom-' + Date.now();
    const db = await openDb();
    await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE, 'readwrite');
      tx.objectStore(STORE).put(dataUrl, id);
      tx.oncomplete = resolve;
      tx.onerror = () => reject(tx.error);
    });

    const list = getMeta();
    list.push({ id, title: title || file.name, category: category || 'CUSTOM', assignEvent: assignEvent || 'music', volume: 0.7 });
    saveMeta(list);
    return id;
  }

  async function loadAudioData(id) {
    try {
      const db = await openDb();
      return new Promise((resolve) => {
        const tx = db.transaction(STORE, 'readonly');
        const req = tx.objectStore(STORE).get(id);
        req.onsuccess = () => resolve(req.result || null);
        req.onerror = () => resolve(null);
      });
    } catch { return null; }
  }

  async function removeFile(id) {
    try {
      const db = await openDb();
      const tx = db.transaction(STORE, 'readwrite');
      tx.objectStore(STORE).delete(id);
    } catch {}
    saveMeta(getMeta().filter((item) => item.id !== id));
  }

  return { getMeta, addFile, loadAudioData, removeFile, isFormatSupported };
})();
