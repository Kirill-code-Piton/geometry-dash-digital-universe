window.GDUniverse = window.GDUniverse || {};
window.GDUniverse.AudioReactions = (function () {
  function init() {
    const { SoundEffects, WorldPhysics, AudioSettings, AudioLibrary, MusicPlayer } = window.GDUniverse;

    // Реакции на клики и наведение интерфейса
    document.addEventListener('click', (e) => {
      if (e.target.closest('button, a, .level-card, .map-zone-node')) {
        SoundEffects.play('buttonClick');
      }
    });

    document.addEventListener('mouseenter', (e) => {
      if (e.target && e.target.matches && e.target.matches('.glass-card, .map-zone-node, .demon-card')) {
        SoundEffects.play('buttonHover');
      }
    }, true);

    // Интеграция с WorldPhysics при смене зоны
    if (WorldPhysics && !WorldPhysics._audioPatched) {
      const origApply = WorldPhysics.applyProfile;
      WorldPhysics.applyProfile = function (profileId, withTransition = true) {
        origApply(profileId, withTransition);
        if (withTransition) SoundEffects.play('worldTransition');
        const s = AudioSettings.get();
        if (s.autoZoneAudio && !s.singleTrackUniverse && s.audioUnlockedByUser && s.musicEnabled) {
          const zoneTrack = AudioLibrary.getByZone(profileId);
          const cur = MusicPlayer.getCurrentTrack();
          if (zoneTrack && (!cur || cur.id !== zoneTrack.id)) {
            MusicPlayer.playTrack(zoneTrack.id, 0);
          }
        }
      };
      WorldPhysics._audioPatched = true;
    }
  }

  function triggerEvent(eventName) {
    const { SoundEffects } = window.GDUniverse;
    if (SoundEffects) SoundEffects.play(eventName);
  }

  return { init, triggerEvent };
})();
