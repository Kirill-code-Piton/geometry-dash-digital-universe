window.GDUniverse = window.GDUniverse || {};
window.GDUniverse.SoundEffects = (function () {
  const lastPlayed = {};
  let activeCount = 0;

  const PRESET_TONES = {
    buttonClick: { freq: 520, endFreq: 340, dur: 0.06, type: 'triangle', cat: 'click' },
    buttonHover: { freq: 680, endFreq: 740, dur: 0.03, type: 'sine', cat: 'hover', vol: 0.25 },
    menuOpen: { freq: 320, endFreq: 560, dur: 0.12, type: 'sine', cat: 'click' },
    menuClose: { freq: 540, endFreq: 300, dur: 0.1, type: 'sine', cat: 'click' },
    tabSwitch: { freq: 440, endFreq: 620, dur: 0.08, type: 'triangle', cat: 'click' },
    toggle: { freq: 480, endFreq: 720, dur: 0.07, type: 'sine', cat: 'click' },
    slider: { freq: 600, endFreq: 630, dur: 0.025, type: 'sine', cat: 'click', vol: 0.2 },
    notification: { freq: 587, endFreq: 880, dur: 0.18, type: 'sine', cat: 'notify' },
    error: { freq: 180, endFreq: 110, dur: 0.22, type: 'sawtooth', cat: 'notify' },
    success: { freq: 523, endFreq: 784, dur: 0.18, type: 'triangle', cat: 'notify' },
    portalOpen: { freq: 220, endFreq: 660, dur: 0.35, type: 'sine', cat: 'world' },
    portalEnter: { freq: 280, endFreq: 880, dur: 0.38, type: 'triangle', cat: 'world' },
    portalExit: { freq: 660, endFreq: 240, dur: 0.3, type: 'sine', cat: 'world' },
    worldTransition: { freq: 190, endFreq: 520, dur: 0.42, type: 'sine', cat: 'world' },
    teleport: { freq: 400, endFreq: 1200, dur: 0.24, type: 'sine', cat: 'world' },
    glitch: { freq: 140, endFreq: 420, dur: 0.14, type: 'square', cat: 'world', vol: 0.35 },
    digitalPulse: { freq: 360, endFreq: 540, dur: 0.16, type: 'sine', cat: 'world' },
    energyCharge: { freq: 220, endFreq: 680, dur: 0.3, type: 'triangle', cat: 'world' },
    energyRelease: { freq: 720, endFreq: 200, dur: 0.26, type: 'triangle', cat: 'world' },
    geoMove: { freq: 300, endFreq: 360, dur: 0.09, type: 'sine', cat: 'world', vol: 0.3 },
    achievementUnlocked: { freq: 523, endFreq: 1046, dur: 0.45, type: 'triangle', cat: 'game' },
    secretFound: { freq: 392, endFreq: 784, dur: 0.4, type: 'sine', cat: 'game' },
    puzzleCompleted: { freq: 440, endFreq: 880, dur: 0.32, type: 'triangle', cat: 'game' },
    itemCollected: { freq: 587, endFreq: 987, dur: 0.22, type: 'sine', cat: 'game' },
    newZoneDiscovered: { freq: 330, endFreq: 660, dur: 0.36, type: 'sine', cat: 'game' },
    levelUnlocked: { freq: 493, endFreq: 740, dur: 0.25, type: 'triangle', cat: 'game' },
    accessGranted: { freq: 440, endFreq: 880, dur: 0.3, type: 'sine', cat: 'game' },
    accessDenied: { freq: 160, endFreq: 120, dur: 0.24, type: 'sawtooth', cat: 'game' },
    commandEnter: { freq: 740, endFreq: 740, dur: 0.04, type: 'square', cat: 'console', vol: 0.25 },
    commandSuccess: { freq: 520, endFreq: 780, dur: 0.12, type: 'triangle', cat: 'console' },
    commandError: { freq: 190, endFreq: 130, dur: 0.18, type: 'sawtooth', cat: 'console' },
    systemStartup: { freq: 261, endFreq: 523, dur: 0.3, type: 'sine', cat: 'console' },
    systemShutdown: { freq: 523, endFreq: 196, dur: 0.3, type: 'sine', cat: 'console' },
    terminalAlert: { freq: 880, endFreq: 660, dur: 0.2, type: 'square', cat: 'console', vol: 0.3 }
  };

  function play(name) {
    const { AudioEngine, AudioSettings } = window.GDUniverse;
    if (!AudioEngine || !AudioSettings) return;
    const s = AudioSettings.get();
    if (!s.audioUnlockedByUser || !s.masterEnabled || !s.sfxEnabled) return;

    const spec = PRESET_TONES[name];
    if (!spec) return;
    if (spec.cat === 'hover' && !s.hoverSfx) return;
    if (spec.cat === 'click' && !s.clickSfx) return;
    if (spec.cat === 'notify' && !s.notifySfx) return;
    if (spec.cat === 'game' && !s.gameSfx) return;

    const now = performance.now();
    if (lastPlayed[name] && now - lastPlayed[name] < 90) return;
    if (activeCount >= s.maxConcurrentSfx) return;
    lastPlayed[name] = now;

    const ctx = AudioEngine.getContext();
    const out = AudioEngine.getMasterGain();
    if (!ctx || !out || ctx.state !== 'running') return;

    try {
      activeCount++;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const vol = Math.min(s.maxVolumeCap, s.sfxVolume * (spec.vol || 0.45));

      osc.type = spec.type;
      osc.frequency.setValueAtTime(spec.freq, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, spec.endFreq), ctx.currentTime + spec.dur);

      gain.gain.setValueAtTime(0.001, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(vol, ctx.currentTime + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + spec.dur);

      osc.connect(gain);
      gain.connect(out);
      osc.start();
      osc.stop(ctx.currentTime + spec.dur + 0.02);
      osc.onended = () => { activeCount = Math.max(0, activeCount - 1); };
    } catch {
      activeCount = Math.max(0, activeCount - 1);
    }
  }

  return { play, NAMES: Object.keys(PRESET_TONES) };
})();
