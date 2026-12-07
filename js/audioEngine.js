window.GDUniverse = window.GDUniverse || {};
window.GDUniverse.AudioEngine = (function () {
  let ctx = null, masterGain = null, analyser = null;

  function ensureContext() {
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      ctx = new AudioCtx();
      masterGain = ctx.createGain();
      analyser = ctx.createAnalyser();
      analyser.fftSize = 128;
      masterGain.connect(analyser);
      analyser.connect(ctx.destination);
      syncMasterGain();
    }
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  }

  function syncMasterGain() {
    if (!ctx || !masterGain) return;
    const s = window.GDUniverse.AudioSettings.get();
    const vol = s.masterEnabled ? Math.min(s.maxVolumeCap, s.masterVolume) : 0;
    masterGain.gain.setTargetAtTime(vol, ctx.currentTime, 0.05);
  }

  function unlockAudio() {
    const { AudioSettings, MusicPlayer, SoundEffects } = window.GDUniverse;
    ensureContext();
    AudioSettings.update({ audioUnlockedByUser: true });
    const enableBtn = document.getElementById('audioEnableBtn');
    if (enableBtn) enableBtn.classList.add('hidden');
    SoundEffects.play('systemStartup');
    if (AudioSettings.get().musicEnabled && AudioSettings.get().masterEnabled) {
      MusicPlayer.playTrack(AudioSettings.get().currentTrackId, 0);
    }
  }

  function onSettingsChanged() {
    syncMasterGain();
    if (window.GDUniverse.MusicPlayer) window.GDUniverse.MusicPlayer.syncVolume();
    if (window.GDUniverse.AudioVisualizer) window.GDUniverse.AudioVisualizer.applySettings();
    updatePanelDom();
  }

  function injectControlPanel() {
    if (document.getElementById('audioControlPanel')) return;
    const isSub = window.location.pathname.includes('/pages/') || window.location.pathname.includes('/zones/');
    const prefix = isSub ? '../' : '';
    const s = window.GDUniverse.AudioSettings.get();

    const html = `
      <div class="audio-panel mode-${s.panelMode}" id="audioControlPanel" aria-label="Аудио панель">
        <div class="audio-drag-handle" id="audioDragHandle" title="Перетащите, чтобы переместить плеер"></div>
        <div class="audio-cover">🎵</div>
        <div class="audio-meta">
          <div class="audio-track-title" id="audioPanelTitle">Digital Pulse</div>
          <div class="audio-track-author" id="audioPanelAuthor">GD Universe Synth</div>
        </div>
        <div class="audio-controls">
          <button type="button" class="audio-enable-banner ${s.audioUnlockedByUser ? 'hidden' : ''}" id="audioEnableBtn">ENABLE AUDIO</button>
          <button type="button" class="audio-btn" id="audioBtnPrev" title="Предыдущий трек">⏮</button>
          <button type="button" class="audio-btn is-primary" id="audioBtnPlay" title="Play / Pause">▶</button>
          <button type="button" class="audio-btn" id="audioBtnNext" title="Следующий трек">⏭</button>
        </div>
        <div class="audio-progress-wrap">
          <input type="range" class="audio-range" id="audioProgressRange" min="0" max="180" value="0" style="width:90px;">
        </div>
        <div class="audio-vol-wrap">
          <button type="button" class="audio-btn" id="audioBtnMute" title="Mute / Unmute">${s.masterEnabled ? '🔊' : '🔇'}</button>
          <input type="range" class="audio-range" id="audioVolRange" min="0" max="1" step="0.05" value="${s.masterVolume}" style="width:70px;">
        </div>
        <div class="audio-controls">
          <button type="button" class="audio-btn" id="audioBtnLibrary" title="Музыкальная библиотека">♫</button>
          <a href="${prefix}pages/settings.html#audio-settings" class="audio-btn" style="text-decoration:none;" title="Настройки звука">🎚</a>
          <button type="button" class="audio-btn" id="audioBtnHide" title="Скрыть плеер">—</button>
        </div>
      </div>
    `;
    document.body.insertAdjacentHTML('beforeend', html);

    const { MusicPlayer, AudioSettings } = window.GDUniverse;
    document.getElementById('audioEnableBtn').addEventListener('click', unlockAudio);
    document.getElementById('audioBtnPlay').addEventListener('click', () => MusicPlayer.togglePlay());
    document.getElementById('audioBtnPrev').addEventListener('click', () => MusicPlayer.prev());
    document.getElementById('audioBtnNext').addEventListener('click', () => MusicPlayer.next());
    document.getElementById('audioProgressRange').addEventListener('input', (e) => MusicPlayer.seek(e.target.value));
    document.getElementById('audioVolRange').addEventListener('input', (e) => AudioSettings.update({ masterVolume: Number(e.target.value), masterEnabled: true }));
    document.getElementById('audioBtnMute').addEventListener('click', () => {
      const cur = AudioSettings.get();
      AudioSettings.update({ masterEnabled: !cur.masterEnabled });
    });
    document.getElementById('audioBtnLibrary').addEventListener('click', openLibraryModal);
    setupPanelPosition();
    document.getElementById('audioBtnHide').addEventListener('click', hidePanel);
  }

  const PANEL_POSITION_KEY = 'gd_audio_panel_position_v1';
  let panelPositionReady = false;

  function setupPanelPosition() {
    const panel = document.getElementById('audioControlPanel');
    const handle = document.getElementById('audioDragHandle');
    if (!panel || !handle || panelPositionReady) return;
    panelPositionReady = true;
    try {
      const saved = JSON.parse(localStorage.getItem(PANEL_POSITION_KEY) || 'null');
      if (saved && Number.isFinite(saved.left) && Number.isFinite(saved.top)) {
        panel.style.left = `${Math.max(0, Math.min(innerWidth - panel.offsetWidth, saved.left))}px`;
        panel.style.top = `${Math.max(0, Math.min(innerHeight - panel.offsetHeight, saved.top))}px`;
        panel.style.right = 'auto'; panel.style.bottom = 'auto';
      }
    } catch {}

    let drag = null;
    handle.addEventListener('pointerdown', (event) => {
      if (event.button !== 0) return;
      const rect = panel.getBoundingClientRect();
      drag = { x: event.clientX - rect.left, y: event.clientY - rect.top };
      handle.setPointerCapture(event.pointerId);
      panel.classList.add('is-dragging');
      if (!panel.style.left || !panel.style.top) {
        panel.style.left = `${rect.left}px`; panel.style.top = `${rect.top}px`;
        panel.style.right = 'auto'; panel.style.bottom = 'auto';
      }
    });
    handle.addEventListener('pointermove', (event) => {
      if (!drag) return;
      const left = Math.max(0, Math.min(innerWidth - panel.offsetWidth, event.clientX - drag.x));
      const top = Math.max(0, Math.min(innerHeight - panel.offsetHeight, event.clientY - drag.y));
      panel.style.left = `${left}px`; panel.style.top = `${top}px`;
    });
    const stopDrag = () => {
      if (!drag) return;
      drag = null; panel.classList.remove('is-dragging');
      const rect = panel.getBoundingClientRect();
      try { localStorage.setItem(PANEL_POSITION_KEY, JSON.stringify({ left: rect.left, top: rect.top })); } catch {}
    };
    handle.addEventListener('pointerup', stopDrag);
    handle.addEventListener('pointercancel', stopDrag);
    window.addEventListener('resize', () => {
      if (panel.style.left && panel.style.top) {
        const rect = panel.getBoundingClientRect();
        panel.style.left = `${Math.max(0, Math.min(innerWidth - panel.offsetWidth, rect.left))}px`;
        panel.style.top = `${Math.max(0, Math.min(innerHeight - panel.offsetHeight, rect.top))}px`;
      }
    });
  }

  function hidePanel() {
    const panel = document.getElementById('audioControlPanel');
    if (!panel || document.getElementById('audioPanelRestore')) return;
    panel.classList.add('audio-panel-hidden');
    const restore = document.createElement('button');
    restore.type = 'button'; restore.id = 'audioPanelRestore';
    restore.className = 'audio-panel-restore'; restore.textContent = '♫ Плеер';
    restore.title = 'Показать музыкальный плеер';
    restore.addEventListener('click', () => {
      panel.classList.remove('audio-panel-hidden'); restore.remove();
    });
    document.body.appendChild(restore);
  }

  function updatePanelDom() {
    const s = window.GDUniverse.AudioSettings.get();
    const muteBtn = document.getElementById('audioBtnMute');
    const volRange = document.getElementById('audioVolRange');
    const panel = document.getElementById('audioControlPanel');
    if (muteBtn) muteBtn.textContent = s.masterEnabled ? '🔊' : '🔇';
    if (volRange) volRange.value = s.masterVolume;
    if (panel) {
      panel.classList.remove('mode-compact', 'mode-expanded', 'mode-minimal');
      panel.classList.add(`mode-${s.panelMode}`);
    }
  }

  function openLibraryModal() {
    const { AudioLibrary, MusicPlayer, Navigation } = window.GDUniverse;
    const cur = MusicPlayer.getCurrentTrack();
    const rows = AudioLibrary.TRACKS.map((t) => `
      <div class="library-item ${cur && cur.id === t.id ? 'is-playing' : ''}">
        <div>
          <strong>${t.title}</strong>
          <div class="muted-text" style="font-size:0.78rem;">${t.category} · ${t.author} · ${Math.floor(t.duration / 60)}:${String(t.duration % 60).padStart(2, '0')}</div>
          <div class="muted-text" style="font-size:0.76rem;">${t.mood}</div>
        </div>
        <button type="button" class="physics-pill" data-play-track="${t.id}">▶ Играть</button>
      </div>
    `).join('');

    if (Navigation && document.getElementById('gdModal')) {
      Navigation.openModal('AUDIO LIBRARY', 'Музыкальная библиотека', `<div class="library-list">${rows}</div>`);
      document.querySelectorAll('[data-play-track]').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (!window.GDUniverse.AudioSettings.get().audioUnlockedByUser) unlockAudio();
          MusicPlayer.playTrack(btn.dataset.playTrack, 0);
          Navigation.closeModal();
        });
      });
    }
  }

  function init() {
    const s = window.GDUniverse.AudioSettings.get();
    if (s.audioUnlockedByUser) ensureContext();
    injectControlPanel();
    if (window.GDUniverse.AudioVisualizer) window.GDUniverse.AudioVisualizer.init();
    if (window.GDUniverse.AudioReactions) window.GDUniverse.AudioReactions.init();
    if (window.GDUniverse.MusicPlayer) window.GDUniverse.MusicPlayer.restoreSession();

    document.addEventListener('visibilitychange', () => {
      const cur = window.GDUniverse.AudioSettings.get();
      if (cur.pauseOnTabHidden && document.hidden && window.GDUniverse.MusicPlayer.isPlaying()) {
        window.GDUniverse.MusicPlayer.pause();
      }
    });
  }

  return { init, unlockAudio, onSettingsChanged, getContext: () => ctx, getMasterGain: () => masterGain, getAnalyser: () => analyser };
})();
