window.GDUniverse = window.GDUniverse || {};
window.GDUniverse.MusicPlayer = (function () {
  const PLAYBACK_KEY = 'gd_audio_playback_state_v1';
  let isPlaying = false;
  let currentTrack = null;
  let positionSec = 0;
  let stepTimer = null;
  let progressTimer = null;
  let stepIdx = 0;
  let htmlAudio = null;
  let htmlSourceNode = null;
  let musicGain = null;

  function ensureMusicGain() {
    const { AudioEngine } = window.GDUniverse;
    const ctx = AudioEngine.getContext();
    if (!ctx) return null;
    if (!musicGain) {
      musicGain = ctx.createGain();
      musicGain.gain.value = 0.0001;
      musicGain.connect(AudioEngine.getMasterGain());
    }
    return musicGain;
  }

  function savePlaybackState() {
    try {
      sessionStorage.setItem(PLAYBACK_KEY, JSON.stringify({
        trackId: currentTrack ? currentTrack.id : 'main-theme',
        isPlaying,
        positionSec,
        ts: Date.now()
      }));
    } catch {}
  }

  function loadPlaybackState() {
    try { return JSON.parse(sessionStorage.getItem(PLAYBACK_KEY) || 'null'); } catch { return null; }
  }

  function playTrack(trackId, resumeSec = 0) {
    const { AudioLibrary, AudioSettings, AudioEngine } = window.GDUniverse;
    const s = AudioSettings.get();
    currentTrack = AudioLibrary.getById(trackId || s.currentTrackId);
    AudioSettings.update({ currentTrackId: currentTrack.id });
    positionSec = Math.max(0, Math.min(currentTrack.duration, resumeSec));

    if (!s.audioUnlockedByUser || !s.masterEnabled || !s.musicEnabled) {
      updateUi();
      return;
    }

    stopSynthLoop();
    const ctx = AudioEngine.getContext();
    const gain = ensureMusicGain();
    if (!ctx || !gain) return;
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});

    isPlaying = true;
    const fadeSec = (s.fadeDurationMs || 650) / 1000;
    const targetVol = Math.min(s.maxVolumeCap, s.musicVolume * (s.zoneVolumes[currentTrack.zone] ?? 1));
    gain.gain.cancelScheduledValues(ctx.currentTime);
    gain.gain.setValueAtTime(Math.max(0.0001, gain.gain.value), ctx.currentTime);
    gain.gain.linearRampToValueAtTime(Math.max(0.0001, targetVol), ctx.currentTime + fadeSec);

    startSynthLoop(currentTrack);
    startProgressTimer();
    savePlaybackState();
    updateUi();
  }

  async function playCustomTrack(customMeta) {
    const { CustomAudio, AudioEngine, AudioSettings } = window.GDUniverse;
    const dataUrl = await CustomAudio.loadAudioData(customMeta.id);
    if (!dataUrl) return;
    stopSynthLoop();
    if (htmlAudio) { htmlAudio.pause(); htmlAudio = null; }

    htmlAudio = new Audio(dataUrl);
    htmlAudio.loop = true;
    const ctx = AudioEngine.getContext();
    const gain = ensureMusicGain();
    if (ctx && gain) {
      htmlSourceNode = ctx.createMediaElementSource(htmlAudio);
      htmlSourceNode.connect(gain);
      const s = AudioSettings.get();
      gain.gain.setValueAtTime(s.musicVolume, ctx.currentTime);
    }
    currentTrack = { id: customMeta.id, title: customMeta.title, author: 'Пользовательский трек', category: customMeta.category, duration: 180 };
    isPlaying = true;
    htmlAudio.play().catch(() => {});
    updateUi();
  }

  function startSynthLoop(track) {
    const { AudioEngine } = window.GDUniverse;
    const intervalMs = Math.round((60 / (track.tempo || 100)) * 500);
    stepTimer = setInterval(() => {
      if (!isPlaying) return;
      const ctx = AudioEngine.getContext();
      const gain = ensureMusicGain();
      if (!ctx || !gain || ctx.state !== 'running') return;

      const noteOffset = track.scale[stepIdx % track.scale.length];
      const freq = track.baseFreq * Math.pow(2, noteOffset / 12);
      stepIdx++;

      const osc = ctx.createOscillator();
      const noteGain = ctx.createGain();
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = track.zone === 'demon-territory' ? 1400 : 880;

      osc.type = track.zone === 'unknown-dimension' ? 'sawtooth' : stepIdx % 4 === 0 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime);

      noteGain.gain.setValueAtTime(0.001, ctx.currentTime);
      noteGain.gain.linearRampToValueAtTime(0.22, ctx.currentTime + 0.06);
      noteGain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + (intervalMs / 1000) * 1.4);

      osc.connect(filter);
      filter.connect(noteGain);
      noteGain.connect(gain);
      osc.start();
      osc.stop(ctx.currentTime + (intervalMs / 1000) * 1.5);
    }, intervalMs);
  }

  function stopSynthLoop() {
    if (stepTimer) { clearInterval(stepTimer); stepTimer = null; }
    if (progressTimer) { clearInterval(progressTimer); progressTimer = null; }
  }

  function startProgressTimer() {
    if (progressTimer) clearInterval(progressTimer);
    progressTimer = setInterval(() => {
      if (!isPlaying || !currentTrack) return;
      positionSec++;
      if (positionSec >= currentTrack.duration) {
        const loop = window.GDUniverse.AudioSettings.get().loopMode;
        if (loop === 'one') positionSec = 0;
        else next();
      }
      savePlaybackState();
      updateProgressUi();
    }, 1000);
  }

  function pause() {
    isPlaying = false;
    stopSynthLoop();
    if (htmlAudio) htmlAudio.pause();
    const ctx = window.GDUniverse.AudioEngine.getContext();
    if (ctx && musicGain) {
      musicGain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.12);
    }
    savePlaybackState();
    updateUi();
  }

  function togglePlay() {
    const s = window.GDUniverse.AudioSettings.get();
    if (!s.audioUnlockedByUser) {
      window.GDUniverse.AudioEngine.unlockAudio();
      return;
    }
    if (isPlaying) pause();
    else playTrack(currentTrack ? currentTrack.id : s.currentTrackId, positionSec);
  }

  function next() {
    const { AudioLibrary, AudioSettings } = window.GDUniverse;
    const list = AudioLibrary.TRACKS;
    const idx = list.findIndex((t) => t.id === (currentTrack ? currentTrack.id : ''));
    const nextIdx = AudioSettings.get().loopMode === 'shuffle'
      ? Math.floor(Math.random() * list.length)
      : (idx + 1) % list.length;
    playTrack(list[nextIdx].id, 0);
  }

  function prev() {
    const { AudioLibrary } = window.GDUniverse;
    const list = AudioLibrary.TRACKS;
    const idx = list.findIndex((t) => t.id === (currentTrack ? currentTrack.id : ''));
    const prevIdx = (idx - 1 + list.length) % list.length;
    playTrack(list[prevIdx].id, 0);
  }

  function seek(sec) {
    if (!currentTrack) return;
    positionSec = Math.max(0, Math.min(currentTrack.duration, Number(sec) || 0));
    savePlaybackState();
    updateProgressUi();
  }

  function syncVolume() {
    const { AudioEngine, AudioSettings } = window.GDUniverse;
    const ctx = AudioEngine.getContext();
    const s = AudioSettings.get();
    if (!ctx || !musicGain) return;
    if (!s.masterEnabled || !s.musicEnabled) {
      musicGain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.08);
    } else if (isPlaying) {
      const target = Math.min(s.maxVolumeCap, s.musicVolume);
      musicGain.gain.setTargetAtTime(target, ctx.currentTime, 0.12);
    }
  }

  function updateUi() {
    const titleEl = document.getElementById('audioPanelTitle');
    const authorEl = document.getElementById('audioPanelAuthor');
    const playBtn = document.getElementById('audioBtnPlay');
    if (titleEl && currentTrack) titleEl.textContent = currentTrack.title;
    if (authorEl && currentTrack) authorEl.textContent = currentTrack.author;
    if (playBtn) playBtn.textContent = isPlaying ? '⏸' : '▶';
    updateProgressUi();
  }

  function updateProgressUi() {
    const range = document.getElementById('audioProgressRange');
    if (range && currentTrack) {
      range.max = currentTrack.duration;
      range.value = positionSec;
    }
  }

  function restoreSession() {
    const saved = loadPlaybackState();
    const { AudioLibrary, AudioSettings } = window.GDUniverse;
    const s = AudioSettings.get();
    currentTrack = AudioLibrary.getById(saved?.trackId || s.currentTrackId);
    positionSec = saved?.positionSec || 0;
    updateUi();
    if (saved && saved.isPlaying && s.audioUnlockedByUser && s.masterEnabled && s.musicEnabled) {
      playTrack(currentTrack.id, positionSec);
    }
  }

  return { playTrack, playCustomTrack, pause, togglePlay, next, prev, seek, syncVolume, restoreSession, getCurrentTrack: () => currentTrack, isPlaying: () => isPlaying };
})();
