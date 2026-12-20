(function (App) {
  const { gameStore } = App.state;
  const {
    getEventById,
    shouldTriggerYearlyEvent,
    pickRandomEvent,
    getAnnualPassiveChanges
  } = App.events;
  const { getActionById } = App.actions;
  const { GameUI } = App.ui;
  const { toggleLang, t, pickText, getLang } = App.i18n;
  const { getTitleLabel } = App.nobility;
  const audio = App.audio;

  const SPEED_DURATION_MS = {
    1: 4000, // Slow: 1 year / 4.0s
    2: 2200, // Normal: 1 year / 2.2s
    3: 1100  // Fast: 1 year / 1.1s
  };

  const clock = {
    playing: false,
    speed: 2,
    elapsedMs: 0,
    progress: 0,
    pausedByEvent: false,
    lastFrameTs: null,
    rafId: null
  };

  let ui = null;

  function getYearDurationMs() {
    return SPEED_DURATION_MS[clock.speed] || SPEED_DURATION_MS[2];
  }

  function startLoop() {
    if (clock.rafId !== null) return;
    clock.lastFrameTs = performance.now();
    clock.rafId = requestAnimationFrame(onFrame);
  }

  function stopLoop() {
    if (clock.rafId !== null) {
      cancelAnimationFrame(clock.rafId);
      clock.rafId = null;
    }
    clock.lastFrameTs = null;
  }

  function onFrame(now) {
    clock.rafId = null;
    const state = gameStore.getState();

    if (!clock.playing || !state.alive || state.activeEventId) {
      clock.lastFrameTs = null;
      if (ui) ui.renderClock(state, clock);
      return;
    }

    const dt = Math.min(250, now - (clock.lastFrameTs || now));
    clock.lastFrameTs = now;
    clock.elapsedMs += dt;

    const duration = getYearDurationMs();
    if (clock.elapsedMs >= duration) {
      clock.elapsedMs = 0;
      clock.progress = 0;
      stepYear();
    } else {
      clock.progress = clock.elapsedMs / duration;
      if (ui) ui.renderClock(state, clock);
    }

    if (clock.playing && gameStore.getState().alive && !gameStore.getState().activeEventId) {
      clock.rafId = requestAnimationFrame(onFrame);
    }
  }

  function stepYear() {
    const state = gameStore.getState();
    if (!state.alive || state.activeEventId) return;

    gameStore.advanceYear();

    const updated = gameStore.getState();
    const passiveEffects = getAnnualPassiveChanges(updated);
    const applied = gameStore.applyEffects(passiveEffects);

    const seasonTr = {
      bountiful: 'Bereketli Hasat',
      winter: 'Çetin Kış',
      skirmish: 'Sınır Çatışmaları',
      tax: 'Kraliyet Vergisi',
      prosperity: 'Huzurlu Refah'
    }[updated.seasonId] || updated.seasonId;

    const seasonEn = {
      bountiful: 'Bountiful Harvest',
      winter: 'Harsh Winter',
      skirmish: 'Border Skirmishes',
      tax: 'Royal Tax Levy',
      prosperity: 'Quiet Prosperity'
    }[updated.seasonId] || updated.seasonId;

    gameStore.addLog({
      tr: `Yeni bir yıl doğdu (${seasonTr}).`,
      en: `A new year dawns (${seasonEn}).`
    }, { effects: applied, tone: 'neutral', icon: '⏳' });

    if (gameStore.checkMortality()) {
      clock.playing = false;
      clock.pausedByEvent = false;
      stopLoop();
      audio.playDeath();
      gameStore.notify();
      return;
    }

    if (shouldTriggerYearlyEvent(gameStore.getState())) {
      const nextEvent = pickRandomEvent(gameStore.getState());
      if (nextEvent) {
        clock.pausedByEvent = clock.playing;
        clock.playing = false;
        stopLoop();
        gameStore.setActiveEvent(nextEvent.id);
        audio.playEvent();
      }
    }

    gameStore.notify();
  }

  function handleTogglePlay() {
    const state = gameStore.getState();
    if (!state.alive || state.activeEventId) return;

    clock.playing = !clock.playing;
    clock.pausedByEvent = false;

    if (clock.playing) {
      startLoop();
    } else {
      stopLoop();
    }

    ui.renderClock(state, clock);
  }

  function handleSetSpeed(speed) {
    if (speed !== 1 && speed !== 2 && speed !== 3) return;
    clock.speed = speed;
    clock.elapsedMs = Math.min(clock.elapsedMs, getYearDurationMs() - 1);
    ui.renderClock(gameStore.getState(), clock);
  }

  function handleStepYear() {
    const state = gameStore.getState();
    if (!state.alive || state.activeEventId || clock.playing) return;
    clock.elapsedMs = 0;
    clock.progress = 0;
    stepYear();
  }

  function handleToggleLang() {
    toggleLang();
    ui.render(gameStore.getState(), clock);
  }

  function handleChoice(eventId, choiceId) {
    const state = gameStore.getState();
    if (!state.alive || state.activeEventId !== eventId) return;

    const event = getEventById(eventId);
    if (!event) {
      gameStore.setActiveEvent(null);
      gameStore.notify();
      return;
    }

    const choice = event.choices.find((c) => c.id === choiceId);
    if (!choice) return;
    if (choice.canChoose && !choice.canChoose(state)) return;

    const outcome = choice.resolve(state);
    const applied = gameStore.applyEffects(outcome.effects || {});
    gameStore.addLog(outcome.text, {
      effects: applied,
      tone: outcome.tone || 'neutral',
      icon: event.icon || '📜'
    });

    gameStore.setActiveEvent(null);
    const died = gameStore.checkMortality();
    if (died) {
      audio.playDeath();
    } else if (applied.gold && applied.gold !== 0) {
      audio.playCoin();
    } else {
      audio.playClick();
    }
    gameStore.notify();

    if (!died && clock.pausedByEvent) {
      clock.pausedByEvent = false;
      clock.playing = true;
      startLoop();
      ui.renderClock(gameStore.getState(), clock);
    }
  }

  function handleAction(actionId) {
    const state = gameStore.getState();
    if (!state.alive || state.activeEventId || state.actionsRemaining <= 0) return;

    const action = getActionById(actionId);
    if (!action || !action.canPerform(state)) return;

    if (!gameStore.consumeAction()) return;

    const outcome = action.execute(state);
    const applied = gameStore.applyEffects(outcome.effects || {});
    gameStore.addLog(outcome.text, {
      effects: applied,
      tone: outcome.tone || 'neutral',
      icon: action.icon || '⚔️'
    });

    if (gameStore.checkMortality()) {
      clock.playing = false;
      stopLoop();
    }

    gameStore.notify();
  }

  function handleEnrollEducation(trackId) {
    const state = gameStore.getState();
    if (!state.alive || state.activeEventId) return;
    if (gameStore.enrollEducation(trackId)) {
      gameStore.notify();
    }
  }

  function handleJoinCareerTrack(trackId) {
    const state = gameStore.getState();
    if (!state.alive || state.activeEventId) return;
    if (gameStore.joinCareerTrack(trackId)) {
      gameStore.notify();
    }
  }

  function handleWorkHarder() {
    const state = gameStore.getState();
    if (!state.alive || state.activeEventId) return;
    if (gameStore.workHarder()) {
      gameStore.notify();
    }
  }

  function handleFindSpouse() {
    const state = gameStore.getState();
    if (!state.alive || state.activeEventId) return;
    if (gameStore.generateSpouseCandidates()) {
      gameStore.notify();
    }
  }

  function handleMarry(candidateId) {
    const state = gameStore.getState();
    if (!state.alive || state.activeEventId) return;
    if (gameStore.marryCandidate(candidateId)) {
      gameStore.notify();
    }
  }

  function handleTryForChild() {
    const state = gameStore.getState();
    if (!state.alive || state.activeEventId) return;
    if (gameStore.tryForChild()) {
      gameStore.notify();
    }
  }

  function handleTreatAffliction(afflictionId) {
    const state = gameStore.getState();
    if (!state.alive || state.activeEventId) return;
    if (gameStore.treatAffliction(afflictionId)) {
      gameStore.notify();
    }
  }

  function handleBuyProperty(typeId) {
    const state = gameStore.getState();
    if (!state.alive || state.activeEventId) return;
    if (gameStore.buyProperty(typeId)) {
      audio.playCoin();
      gameStore.notify();
    }
  }

  function handleRepairProperty(uid) {
    const state = gameStore.getState();
    if (!state.alive || state.activeEventId) return;
    if (gameStore.repairProperty(uid)) {
      audio.playCoin();
      gameStore.notify();
    }
  }

  function handleSellProperty(uid) {
    const state = gameStore.getState();
    if (!state.alive || state.activeEventId) return;
    if (gameStore.sellProperty(uid)) {
      audio.playCoin();
      gameStore.notify();
    }
  }

  function handleCommissionHeirloom(heirloomId) {
    const state = gameStore.getState();
    if (!state.alive || state.activeEventId) return;
    if (gameStore.commissionHeirloom(heirloomId)) {
      audio.playAchievement();
      gameStore.notify();
    }
  }

  function handlePetitionTitle() {
    const state = gameStore.getState();
    if (!state.alive || state.activeEventId) return;
    if (gameStore.petitionNextTitle()) {
      gameStore.notify();
    }
  }

  function handleCourtAction(actionId) {
    const state = gameStore.getState();
    if (!state.alive || state.activeEventId) return;
    if (gameStore.performCourtAction(actionId)) {
      if (!gameStore.getState().alive) {
        clock.playing = false;
        stopLoop();
      }
      gameStore.notify();
    }
  }

  function handleSetTaxRate(rateId) {
    const state = gameStore.getState();
    if (!state.alive || state.activeEventId) return;
    if (gameStore.setTaxRate(rateId)) {
      gameStore.notify();
    }
  }

  function handleSetGarrison(levelId) {
    const state = gameStore.getState();
    if (!state.alive || state.activeEventId) return;
    if (gameStore.setGarrison(levelId)) {
      gameStore.notify();
    }
  }

  function handleIssueDecree(decreeId) {
    const state = gameStore.getState();
    if (!state.alive || state.activeEventId) return;
    if (gameStore.issueDecree(decreeId)) {
      gameStore.notify();
    }
  }

  function handleNewDynasty() {
    ui.showConfirm(t('newDynastyConfirm'), () => {
      handleRestart();
    });
  }

  function handleDeleteAllData() {
    stopLoop();
    clock.playing = false;
    clock.pausedByEvent = false;
    try {
      localStorage.removeItem('ash_and_crown_save_v5');
      localStorage.removeItem('ash_and_crown_achievements_v1');
      localStorage.removeItem('ash_and_crown_muted_v1');
      localStorage.removeItem('ash_and_crown_lang_v1');
    } catch {
      // Ignore storage errors.
    }
    gameStore.hasSave = false;
    gameStore.state = App.state.createInitialState('historical');
    ui.render(gameStore.getState(), clock);
    ui.setMenuVisible(true, gameStore.getState());
    ui.showToast('🗑️', t('confirmTitle'), t('privacyDeletedToast'));
  }

  function handleToggleMute() {
    audio.toggleMute();
    ui.renderStaticChrome();
  }

  function handleShareLifeCard() {
    const state = gameStore.getState();
    const c = state.character;
    const title = getTitleLabel(c.highestTitleId || c.titleId, c.gender, getLang(), state.kingdomId);
    const text = t('shareTemplate', {
      name: c.name,
      title,
      kingdom: t(`kingdoms.${state.kingdomId}`),
      gen: (state.dynasty && state.dynasty.generation) || 1,
      age: c.age,
      gold: (state.dynasty && state.dynasty.peakGold) || c.gold,
      cause: state.causeOfDeath ? pickText(state.causeOfDeath) : t('deathDefault')
    });

    audio.playClick();

    if (navigator.share) {
      navigator.share({ title: t('appTitle'), text }).catch(() => {});
      return;
    }

    const notifyCopied = () => {
      ui.showToast('📋', t('copiedToastEyebrow'), t('copiedToastTitle'));
    };

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(notifyCopied).catch(() => {});
    } else {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand('copy');
        notifyCopied();
      } catch {
        // Ignore clipboard errors.
      }
      document.body.removeChild(ta);
    }
  }

  function handleOpenMenu() {
    audio.playClick();
    clock.playing = false;
    clock.pausedByEvent = false;
    stopLoop();
    const state = gameStore.getState();
    ui.renderClock(state, clock);
    ui.setMenuVisible(true, state);
  }

  function handleMenuContinue() {
    if (!gameStore.hasSavedGame()) return;
    const state = gameStore.getState();
    ui.setMenuVisible(false, state);
    if (state.alive && !state.activeEventId) {
      clock.playing = true;
      startLoop();
    } else {
      clock.playing = false;
      clock.pausedByEvent = Boolean(state.activeEventId);
    }
    ui.render(state, clock);
  }

  function handleStartWithOrigin(mode, customOpts = null) {
    ui.setMenuVisible(false, gameStore.getState());
    handleRestart(mode, customOpts);
  }

  function handleSelectHeir(childId) {
    stopLoop();
    clock.elapsedMs = 0;
    clock.progress = 0;
    clock.pausedByEvent = false;
    if (gameStore.continueAsHeir(childId)) {
      clock.playing = true;
      ui.switchTab('chronicle');
      startLoop();
    }
  }

  function handleRestart(mode = 'historical', customOpts = null) {
    stopLoop();
    clock.elapsedMs = 0;
    clock.progress = 0;
    clock.pausedByEvent = false;
    clock.playing = true;

    gameStore.reset(mode, customOpts);
    ui.switchTab('chronicle');
    startLoop();
  }

  function init() {
    const initialState = gameStore.getState();
    if (initialState.activeEventId && !getEventById(initialState.activeEventId)) {
      gameStore.setActiveEvent(null);
    }

    ui = new GameUI({
      onOpenMenu: handleOpenMenu,
      onToggleMute: handleToggleMute,
      onShareLifeCard: handleShareLifeCard,
      onMenuContinue: handleMenuContinue,
      onStartWithOrigin: handleStartWithOrigin,
      onToggleLang: handleToggleLang,
      onTogglePlay: handleTogglePlay,
      onSetSpeed: handleSetSpeed,
      onStepYear: handleStepYear,
      onChoice: handleChoice,
      onAction: handleAction,
      onEnrollEducation: handleEnrollEducation,
      onJoinCareerTrack: handleJoinCareerTrack,
      onWorkHarder: handleWorkHarder,
      onFindSpouse: handleFindSpouse,
      onMarry: handleMarry,
      onTryForChild: handleTryForChild,
      onTreatAffliction: handleTreatAffliction,
      onBuyProperty: handleBuyProperty,
      onRepairProperty: handleRepairProperty,
      onSellProperty: handleSellProperty,
      onCommissionHeirloom: handleCommissionHeirloom,
      onPetitionTitle: handlePetitionTitle,
      onCourtAction: handleCourtAction,
      onSetTaxRate: handleSetTaxRate,
      onSetGarrison: handleSetGarrison,
      onIssueDecree: handleIssueDecree,
      onNewDynasty: handleNewDynasty,
      onDeleteAllData: handleDeleteAllData,
      onSelectHeir: handleSelectHeir,
      onRestart: handleRestart
    });

    gameStore.subscribe((state, newlyUnlocked = []) => {
      ui.render(state, clock);
      if (newlyUnlocked && newlyUnlocked.length > 0) {
        audio.playAchievement();
        ui.showAchievementToast(newlyUnlocked[0]);
      }
    });

    if (
      'serviceWorker' in navigator
      && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')
    ) {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    }

    const currentState = gameStore.getState();
    clock.playing = false;
    clock.pausedByEvent = false;
    stopLoop();
    ui.render(currentState, clock);
    ui.setMenuVisible(true, currentState);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(window.AshAndCrown = window.AshAndCrown || {});
