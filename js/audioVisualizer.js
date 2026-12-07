window.GDUniverse = window.GDUniverse || {};
window.GDUniverse.AudioVisualizer = (function () {
  let wrap, canvas, ctx, rafId = null, frameCounter = 0;

  function init() {
    if (!document.getElementById('audioVisualizerWrap')) {
      wrap = document.createElement('div');
      wrap.id = 'audioVisualizerWrap';
      wrap.className = 'audio-visualizer-wrap';
      canvas = document.createElement('canvas');
      canvas.className = 'audio-visualizer-canvas';
      canvas.width = 320;
      canvas.height = 84;
      wrap.appendChild(canvas);
      document.body.appendChild(wrap);
    } else {
      wrap = document.getElementById('audioVisualizerWrap');
      canvas = wrap.querySelector('canvas');
    }
    ctx = canvas.getContext('2d');
    applySettings();
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) start();
  }

  function applySettings() {
    if (!wrap) return;
    const s = window.GDUniverse.AudioSettings.get();
    wrap.classList.toggle('is-hidden', !s.visualizerEnabled || !s.masterEnabled || s.lowLoadMode);
    wrap.classList.remove('pos-top', 'pos-hero');
    if (s.visualizerPosition === 'top') wrap.classList.add('pos-top');
    else if (s.visualizerPosition === 'hero') wrap.classList.add('pos-hero');
  }

  function start() {
    if (rafId) cancelAnimationFrame(rafId);
    const draw = () => {
      const { AudioEngine, AudioSettings } = window.GDUniverse;
      const s = AudioSettings.get();
      const drawEvery = Math.max(1, Math.round(1 / Math.max(.25, Math.min(2, s.visualizerSpeed || 1))));
      frameCounter++;
      if (frameCounter % drawEvery === 0 && ctx && s.visualizerEnabled && s.masterEnabled && !s.lowLoadMode) {
        const analyser = AudioEngine.getAnalyser();
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        if (analyser) {
          const data = new Uint8Array(analyser.frequencyBinCount);
          if (s.visualizerType === 'wave') {
            analyser.getByteTimeDomainData(data);
            ctx.strokeStyle = s.visualizerColor || '#00f0ff';
            ctx.lineWidth = 2;
            ctx.beginPath();
            const slice = canvas.width / data.length;
            for (let i = 0; i < data.length; i++) {
              const y = (data[i] / 128.0) * (canvas.height / 2);
              if (i === 0) ctx.moveTo(0, y);
              else ctx.lineTo(i * slice, y);
            }
            ctx.stroke();
          } else if (s.visualizerType === 'circular') {
            analyser.getByteFrequencyData(data);
            const cx = canvas.width / 2, cy = canvas.height / 2, r = 20;
            ctx.strokeStyle = s.visualizerColor || '#00f0ff';
            for (let i = 0; i < 24; i++) {
              const ang = (i / 24) * Math.PI * 2;
              const val = (data[i] / 255) * 18 * s.visualizerIntensity;
              ctx.beginPath();
              ctx.moveTo(cx + Math.cos(ang) * r, cy + Math.sin(ang) * r);
              ctx.lineTo(cx + Math.cos(ang) * (r + val), cy + Math.sin(ang) * (r + val));
              ctx.stroke();
            }
          } else {
            analyser.getByteFrequencyData(data);
            const bars = 28;
            const barW = canvas.width / bars;
            ctx.fillStyle = s.visualizerColor || '#00f0ff';
            for (let i = 0; i < bars; i++) {
              const h = Math.max(3, (data[i * 2] / 255) * canvas.height * s.visualizerIntensity);
              ctx.fillRect(i * barW + 2, canvas.height - h, barW - 4, h);
            }
          }
        }
      }
      rafId = requestAnimationFrame(draw);
    };
    rafId = requestAnimationFrame(draw);
  }

  return { init, applySettings };
})();
