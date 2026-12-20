(function (App) {
  const MUTE_KEY = 'ash_and_crown_muted_v1';
  let ctx = null;
  let muted = false;

  try {
    muted = localStorage.getItem(MUTE_KEY) === '1';
  } catch {
    muted = false;
  }

  function getContext() {
    if (muted) return null;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!ctx) {
      ctx = new AudioCtx();
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function playTone(freq, duration, type = 'sine', volume = 0.08, delay = 0, freqEnd = null) {
    const audio = getContext();
    if (!audio) return;

    const now = audio.currentTime + delay;
    const osc = audio.createOscillator();
    const gain = audio.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (freqEnd !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), now + duration);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(audio.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function playClick() {
    playTone(210, 0.045, 'triangle', 0.06, 0, 120);
  }

  function playCoin() {
    playTone(1320, 0.09, 'sine', 0.06, 0, 1580);
    playTone(1980, 0.12, 'triangle', 0.045, 0.045, 2240);
  }

  function playEvent() {
    playTone(392, 0.18, 'triangle', 0.07, 0);
    playTone(587.3, 0.28, 'sine', 0.06, 0.09);
  }

  function playAchievement() {
    playTone(523.25, 0.16, 'triangle', 0.07, 0);
    playTone(659.25, 0.18, 'triangle', 0.07, 0.09);
    playTone(783.99, 0.32, 'sine', 0.08, 0.18);
  }

  function playDeath() {
    playTone(146.8, 0.85, 'sine', 0.09, 0, 138);
    playTone(220, 0.65, 'triangle', 0.04, 0.05, 196);
  }

  function isMuted() {
    return muted;
  }

  function toggleMute() {
    muted = !muted;
    try {
      localStorage.setItem(MUTE_KEY, muted ? '1' : '0');
    } catch {
      // Ignore storage errors.
    }
    if (!muted) playClick();
    return muted;
  }

  App.audio = {
    isMuted,
    toggleMute,
    playClick,
    playCoin,
    playEvent,
    playAchievement,
    playDeath
  };
})(window.AshAndCrown = window.AshAndCrown || {});
