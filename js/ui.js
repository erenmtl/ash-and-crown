(function (App) {
  const { t, pickText, getLang } = App.i18n;
  const { AFFLICTIONS, KINGDOMS, gameStore } = App.state;
  const {
    PROPERTIES,
    getPropertyDef,
    getEffectiveIncome,
    getNetYearlyIncome,
    getRepairCost,
    getSellValue
  } = App.estates;
  const { getEventById } = App.events;
  const { YEARLY_ACTIONS } = App.actions;
  const {
    SKILLS,
    CAREER_TRACKS,
    getLifeStage,
    getEligibleEducationTracks,
    getEducationById,
    getTrackById,
    getCurrentRankDef,
    getNextRankDef,
    getLocalizedRankTitle
  } = App.careers;
  const {
    COURT_ACTIONS,
    getTitleById,
    getNextTitle,
    getTitleLabel,
    getCultureTerm,
    hasCourtAccess
  } = App.nobility;
  const {
    TAX_RATES,
    GARRISON_LEVELS,
    DECREES,
    canGovernRealm,
    getRealmFinanceSummary
  } = App.governance;
  const { ACHIEVEMENTS, loadUnlockedIds } = App.chronicle;
  const {
    PERSONALITY_TRAIT_IDS,
    HEIRLOOMS,
    getHeirloomById,
    getCrisisById,
    getTraitBadge
  } = App.world;

  const STAT_KEYS = [
    'gold', 'health', 'happiness', 'fame', 'royalFavor',
    'fatherRel', 'motherRel', 'spouseRel', 'familyRel',
    'literacy', 'combat', 'craftsmanship', 'stewardship'
  ];

  class GameUI {
    constructor(handlers) {
      this.handlers = handlers;
      this.activeTab = 'chronicle';
      this.archiveTab = 'achievements';
      this.selectedOrigin = 'historical';
      this.deathModalStep = 'card';
      this.toastTimer = null;

      this.el = {
        charName: document.getElementById('char-name'),
        charTitle: document.getElementById('char-title'),
        traitBadges: document.getElementById('trait-badges'),
        crisisBanner: document.getElementById('crisis-banner'),
        btnMenu: document.getElementById('btn-menu'),
        btnMute: document.getElementById('btn-mute'),
        btnArchive: document.getElementById('btn-archive'),
        btnNewDynasty: document.getElementById('btn-new-dynasty'),
        btnLang: document.getElementById('btn-lang'),

        titleScreen: document.getElementById('title-screen'),
        btnMenuLang: document.getElementById('btn-menu-lang'),
        menuTitle: document.getElementById('menu-title'),
        menuSubtitle: document.getElementById('menu-subtitle'),
        btnMenuContinue: document.getElementById('btn-menu-continue'),
        lblMenuContinue: document.getElementById('lbl-menu-continue'),
        lblMenuContinueMeta: document.getElementById('lbl-menu-continue-meta'),
        btnMenuNew: document.getElementById('btn-menu-new'),
        lblMenuNew: document.getElementById('lbl-menu-new'),
        btnMenuArchive: document.getElementById('btn-menu-archive'),
        lblMenuArchive: document.getElementById('lbl-menu-archive'),
        btnMenuPrivacy: document.getElementById('btn-menu-privacy'),

        privacyModal: document.getElementById('privacy-modal'),
        privacyTitle: document.getElementById('privacy-title'),
        btnClosePrivacy: document.getElementById('btn-close-privacy'),
        privacyVersion: document.getElementById('privacy-version'),
        privacyBody1: document.getElementById('privacy-body-1'),
        privacyBody2: document.getElementById('privacy-body-2'),
        privacyBody3: document.getElementById('privacy-body-3'),
        btnDeleteAllData: document.getElementById('btn-delete-all-data'),

        confirmModal: document.getElementById('confirm-modal'),
        confirmTitle: document.getElementById('confirm-title'),
        confirmMessage: document.getElementById('confirm-message'),
        btnConfirmCancel: document.getElementById('btn-confirm-cancel'),
        btnConfirmYes: document.getElementById('btn-confirm-yes'),

        originModal: document.getElementById('origin-modal'),
        originTitle: document.getElementById('origin-title'),
        btnCloseOrigin: document.getElementById('btn-close-origin'),
        originOverwriteWarn: document.getElementById('origin-overwrite-warn'),
        originOptions: document.getElementById('origin-options'),
        customOriginForm: document.getElementById('custom-origin-form'),
        lblCustomKingdom: document.getElementById('lbl-custom-kingdom'),
        inputCustomKingdom: document.getElementById('input-custom-kingdom'),
        lblCustomFirst: document.getElementById('lbl-custom-first'),
        inputCustomFirst: document.getElementById('input-custom-first'),
        lblCustomSurname: document.getElementById('lbl-custom-surname'),
        inputCustomSurname: document.getElementById('input-custom-surname'),
        lblCustomNote: document.getElementById('lbl-custom-note'),
        btnConfirmOrigin: document.getElementById('btn-confirm-origin'),
        lblAge: document.getElementById('lbl-age'),
        lblGold: document.getElementById('lbl-gold'),
        lblHealth: document.getElementById('lbl-health'),
        lblHappiness: document.getElementById('lbl-happiness'),
        lblFame: document.getElementById('lbl-fame'),

        statAge: document.getElementById('stat-age'),
        statGold: document.getElementById('stat-gold'),
        statHealthVal: document.getElementById('stat-health-val'),
        statHappinessVal: document.getElementById('stat-happiness-val'),
        statFameVal: document.getElementById('stat-fame-val'),
        barHealth: document.getElementById('bar-health'),
        barHappiness: document.getElementById('bar-happiness'),
        barFame: document.getElementById('bar-fame'),

        hdrCareer: document.getElementById('hdr-career'),
        hdrPursuits: document.getElementById('hdr-pursuits'),
        hdrEstates: document.getElementById('hdr-estates'),
        hdrFamily: document.getElementById('hdr-family'),
        hdrLedger: document.getElementById('hdr-ledger'),
        navChronicle: document.getElementById('nav-chronicle'),
        navCareer: document.getElementById('nav-career'),
        navEstates: document.getElementById('nav-estates'),
        navFamily: document.getElementById('nav-family'),
        navLedger: document.getElementById('nav-ledger'),

        mainStage: document.getElementById('main-stage'),
        eventLog: document.getElementById('event-log'),
        actionsRemaining: document.getElementById('actions-remaining'),
        skillsGrid: document.getElementById('skills-grid'),
        careerSection: document.getElementById('career-section'),
        actionsList: document.getElementById('actions-list'),
        estatesNetBadge: document.getElementById('estates-net-badge'),
        estatesDetails: document.getElementById('estates-details'),
        familyWealthBadge: document.getElementById('family-wealth-badge'),
        familyDetails: document.getElementById('family-details'),
        warBanner: document.getElementById('war-banner'),
        governanceSection: document.getElementById('governance-section'),
        courtSection: document.getElementById('court-section'),
        characterDetails: document.getElementById('character-details'),

        achievementToast: document.getElementById('achievement-toast'),
        toastIcon: document.getElementById('toast-icon'),
        toastEyebrow: document.getElementById('toast-eyebrow'),
        toastTitle: document.getElementById('toast-title'),

        archiveModal: document.getElementById('archive-modal'),
        archiveTitle: document.getElementById('archive-title'),
        btnCloseArchive: document.getElementById('btn-close-archive'),
        tabAchievements: document.getElementById('tab-achievements'),
        tabLineage: document.getElementById('tab-lineage'),
        archiveContent: document.getElementById('archive-content'),

        activeEventBox: document.getElementById('active-event-box'),
        activeEventIcon: document.getElementById('active-event-icon'),
        activeEventTag: document.getElementById('active-event-tag'),
        activeEventTitle: document.getElementById('active-event-title'),
        activeEventDesc: document.getElementById('active-event-desc'),
        lblPausedPill: document.getElementById('lbl-paused-pill'),
        choiceButtons: document.getElementById('choice-buttons'),
        turnControls: document.getElementById('turn-controls'),

        timeDateLabel: document.getElementById('time-date-label'),
        timeStateLabel: document.getElementById('time-state-label'),
        timeProgressFill: document.getElementById('time-progress-fill'),
        btnPlayPause: document.getElementById('btn-play-pause'),
        playPauseIcon: document.getElementById('play-pause-icon'),
        playPauseText: document.getElementById('play-pause-text'),
        btnSpeed1x: document.getElementById('btn-speed-1x'),
        btnSpeed2x: document.getElementById('btn-speed-2x'),
        btnSpeed3x: document.getElementById('btn-speed-3x'),
        btnStepYear: document.getElementById('btn-step-year'),
        btnNewLifeInline: document.getElementById('btn-new-life-inline'),

        deathModal: document.getElementById('death-modal'),
        deathEyebrow: document.getElementById('death-eyebrow'),
        deathTitle: document.getElementById('death-title'),
        deathCause: document.getElementById('death-cause'),
        deathSummary: document.getElementById('death-summary'),
        btnContinueHeir: document.getElementById('btn-continue-heir'),
        btnShareCard: document.getElementById('btn-share-card'),
        btnReturnMenu: document.getElementById('btn-return-menu'),
        btnRestart: document.getElementById('btn-restart'),

        navItems: Array.from(document.querySelectorAll('.nav-item')),
        tabViews: {
          chronicle: document.getElementById('view-chronicle'),
          actions: document.getElementById('view-actions'),
          estates: document.getElementById('view-estates'),
          family: document.getElementById('view-family'),
          character: document.getElementById('view-character')
        }
      };

      this.bindStaticEvents();
    }

    bindStaticEvents() {
      if (this.el.btnMenu) {
        this.el.btnMenu.addEventListener('click', () => this.handlers.onOpenMenu());
      }
      if (this.el.btnMute) {
        this.el.btnMute.addEventListener('click', () => this.handlers.onToggleMute());
      }
      if (this.el.btnMenuLang) {
        this.el.btnMenuLang.addEventListener('click', () => this.handlers.onToggleLang());
      }
      if (this.el.btnMenuContinue) {
        this.el.btnMenuContinue.addEventListener('click', () => this.handlers.onMenuContinue());
      }
      if (this.el.btnMenuNew) {
        this.el.btnMenuNew.addEventListener('click', () => this.openOriginModal());
      }
      if (this.el.btnCloseOrigin) {
        this.el.btnCloseOrigin.addEventListener('click', () => {
          this.el.originModal.hidden = true;
        });
      }
      if (this.el.btnConfirmOrigin) {
        this.el.btnConfirmOrigin.addEventListener('click', () => {
          this.el.originModal.hidden = true;
          const customOpts = this.selectedOrigin === 'custom'
            ? {
              kingdomId: this.el.inputCustomKingdom.value,
              firstName: this.el.inputCustomFirst.value,
              surname: this.el.inputCustomSurname.value
            }
            : null;
          this.handlers.onStartWithOrigin(this.selectedOrigin, customOpts);
        });
      }
      if (this.el.btnContinueHeir) {
        this.el.btnContinueHeir.addEventListener('click', () => {
          this.deathModalStep = this.deathModalStep === 'card' ? 'heirs' : 'card';
          this.renderDeathModal(gameStore.getState());
        });
      }
      if (this.el.btnShareCard) {
        this.el.btnShareCard.addEventListener('click', () => this.handlers.onShareLifeCard());
      }
      if (this.el.btnReturnMenu) {
        this.el.btnReturnMenu.addEventListener('click', () => {
          this.deathModalStep = 'card';
          this.el.deathModal.hidden = true;
          this.handlers.onOpenMenu();
        });
      }
      if (this.el.btnMenuArchive) {
        this.el.btnMenuArchive.addEventListener('click', () => this.openArchive(gameStore.getState()));
      }
      if (this.el.btnMenuPrivacy) {
        this.el.btnMenuPrivacy.addEventListener('click', () => this.openPrivacyModal());
      }
      if (this.el.btnClosePrivacy) {
        this.el.btnClosePrivacy.addEventListener('click', () => {
          this.el.privacyModal.hidden = true;
        });
      }
      if (this.el.btnDeleteAllData) {
        this.el.btnDeleteAllData.addEventListener('click', () => {
          this.showConfirm(t('privacyDeleteConfirm'), () => {
            this.el.privacyModal.hidden = true;
            this.handlers.onDeleteAllData();
          });
        });
      }
      if (this.el.btnConfirmCancel) {
        this.el.btnConfirmCancel.addEventListener('click', () => {
          this.el.confirmModal.hidden = true;
          this.pendingConfirmCb = null;
        });
      }
      if (this.el.btnConfirmYes) {
        this.el.btnConfirmYes.addEventListener('click', () => {
          const cb = this.pendingConfirmCb;
          this.pendingConfirmCb = null;
          this.el.confirmModal.hidden = true;
          if (typeof cb === 'function') cb();
        });
      }
      if (this.el.btnArchive) {
        this.el.btnArchive.addEventListener('click', () => this.openArchive(gameStore.getState()));
      }
      if (this.el.btnCloseArchive) {
        this.el.btnCloseArchive.addEventListener('click', () => {
          this.el.archiveModal.hidden = true;
        });
      }
      if (this.el.tabAchievements) {
        this.el.tabAchievements.addEventListener('click', () => {
          this.archiveTab = 'achievements';
          this.renderArchive(gameStore.getState());
        });
      }
      if (this.el.tabLineage) {
        this.el.tabLineage.addEventListener('click', () => {
          this.archiveTab = 'lineage';
          this.renderArchive(gameStore.getState());
        });
      }
      if (this.el.btnNewDynasty) {
        this.el.btnNewDynasty.addEventListener('click', () => this.handlers.onNewDynasty());
      }
      if (this.el.btnLang) {
        this.el.btnLang.addEventListener('click', () => this.handlers.onToggleLang());
      }
      if (this.el.btnPlayPause) {
        this.el.btnPlayPause.addEventListener('click', () => this.handlers.onTogglePlay());
      }
      if (this.el.btnSpeed1x) {
        this.el.btnSpeed1x.addEventListener('click', () => this.handlers.onSetSpeed(1));
      }
      if (this.el.btnSpeed2x) {
        this.el.btnSpeed2x.addEventListener('click', () => this.handlers.onSetSpeed(2));
      }
      if (this.el.btnSpeed3x) {
        this.el.btnSpeed3x.addEventListener('click', () => this.handlers.onSetSpeed(3));
      }
      if (this.el.btnStepYear) {
        this.el.btnStepYear.addEventListener('click', () => this.handlers.onStepYear());
      }
      if (this.el.btnRestart) {
        this.el.btnRestart.addEventListener('click', () => this.handlers.onRestart());
      }
      if (this.el.btnNewLifeInline) {
        this.el.btnNewLifeInline.addEventListener('click', () => this.openOriginModal());
      }

      for (const btn of this.el.navItems) {
        btn.addEventListener('click', () => {
          const tab = btn.dataset.tab;
          if (tab) this.switchTab(tab);
        });
      }
    }

    switchTab(tabName) {
      this.activeTab = tabName;

      for (const btn of this.el.navItems) {
        const isActive = btn.dataset.tab === tabName;
        btn.classList.toggle('active', isActive);
        if (isActive) {
          btn.setAttribute('aria-current', 'page');
        } else {
          btn.removeAttribute('aria-current');
        }
      }

      for (const [key, section] of Object.entries(this.el.tabViews)) {
        if (!section) continue;
        const show = key === tabName;
        section.hidden = !show;
        section.classList.toggle('active', show);
      }

      if (tabName === 'chronicle') {
        this.scrollLogToBottom();
      } else if (this.el.mainStage) {
        this.el.mainStage.scrollTop = 0;
      }
    }

    renderStaticChrome() {
      document.title = t('appTitle');
      this.el.btnLang.textContent = getLang().toUpperCase();
      if (this.el.btnMenu) this.el.btnMenu.textContent = t('menuBtn');
      if (this.el.btnMenuLang) this.el.btnMenuLang.textContent = getLang() === 'tr' ? 'TR / EN' : 'EN / TR';
      if (this.el.menuTitle) this.el.menuTitle.textContent = t('appTitle');
      if (this.el.menuSubtitle) this.el.menuSubtitle.textContent = t('menuSubtitle');
      if (this.el.lblMenuContinue) this.el.lblMenuContinue.textContent = `👑 ${t('menuContinue')}`;
      if (this.el.lblMenuNew) this.el.lblMenuNew.textContent = `⚔️ ${t('menuNewLife')}`;
      if (this.el.lblMenuArchive) this.el.lblMenuArchive.textContent = `🏆 ${t('menuArchive')}`;
      if (this.el.btnMenuPrivacy) this.el.btnMenuPrivacy.textContent = `🔒 ${t('menuPrivacy')}`;
      if (this.el.privacyTitle) this.el.privacyTitle.textContent = t('privacyTitle');
      if (this.el.btnClosePrivacy) this.el.btnClosePrivacy.textContent = t('closeBtn');
      if (this.el.privacyVersion) this.el.privacyVersion.textContent = t('privacyVersion');
      if (this.el.privacyBody1) this.el.privacyBody1.textContent = t('privacyBody1');
      if (this.el.privacyBody2) this.el.privacyBody2.textContent = t('privacyBody2');
      if (this.el.privacyBody3) this.el.privacyBody3.textContent = t('privacyBody3');
      if (this.el.btnDeleteAllData) this.el.btnDeleteAllData.textContent = `🗑️ ${t('privacyDeleteBtn')}`;
      if (this.el.confirmTitle) this.el.confirmTitle.textContent = t('confirmTitle');
      if (this.el.btnConfirmCancel) this.el.btnConfirmCancel.textContent = t('confirmCancelBtn');
      if (this.el.btnConfirmYes) this.el.btnConfirmYes.textContent = t('confirmYesBtn');
      this.el.lblAge.textContent = t('ageLabel');
      this.el.lblGold.textContent = t('gold');
      this.el.lblHealth.textContent = t('health');
      this.el.lblHappiness.textContent = t('happiness');
      this.el.lblFame.textContent = t('fame');

      this.el.hdrCareer.textContent = t('careerTitle');
      this.el.hdrPursuits.textContent = t('yearlyPursuits');
      this.el.hdrEstates.textContent = t('estatesTitle');
      this.el.hdrFamily.textContent = t('familyTitle');
      this.el.hdrLedger.textContent = t('ledgerTitle');
      this.el.btnNewLifeInline.textContent = t('newLife');
      this.el.lblPausedPill.textContent = t('pausedPill');
      this.el.btnStepYear.textContent = t('stepYear');

      this.el.navChronicle.textContent = t('navChronicle');
      this.el.navCareer.textContent = t('navCareer');
      this.el.navEstates.textContent = t('navEstates');
      this.el.navFamily.textContent = t('navFamily');
      this.el.navLedger.textContent = t('navLedger');

      this.el.deathEyebrow.textContent = t('deathEyebrow');
      this.el.deathTitle.textContent = t('deathTitle');
      this.el.btnRestart.textContent = t('restartBtn');
      this.el.archiveTitle.textContent = t('archiveTitle');
      this.el.btnCloseArchive.textContent = t('closeBtn');
      this.el.toastEyebrow.textContent = t('achievementUnlocked');
      if (this.el.originTitle) this.el.originTitle.textContent = t('originModalTitle');
      if (this.el.btnCloseOrigin) this.el.btnCloseOrigin.textContent = t('closeBtn');
      if (this.el.originOverwriteWarn) this.el.originOverwriteWarn.textContent = t('originOverwriteWarn');
      if (this.el.btnConfirmOrigin) this.el.btnConfirmOrigin.textContent = t('originConfirmBtn');
      if (this.el.lblCustomKingdom) this.el.lblCustomKingdom.textContent = t('customKingdomLabel');
      if (this.el.lblCustomFirst) this.el.lblCustomFirst.textContent = t('customFirstNameLabel');
      if (this.el.inputCustomFirst) this.el.inputCustomFirst.placeholder = t('customFirstNamePh');
      if (this.el.lblCustomSurname) this.el.lblCustomSurname.textContent = t('customSurnameLabel');
      if (this.el.inputCustomSurname) this.el.inputCustomSurname.placeholder = t('customSurnamePh');
      if (this.el.lblCustomNote) this.el.lblCustomNote.textContent = t('customClassNote');
      if (this.el.btnShareCard) this.el.btnShareCard.textContent = `📤 ${t('shareCardBtn')}`;
      if (this.el.btnReturnMenu) this.el.btnReturnMenu.textContent = `🏰 ${t('returnMenuBtn')}`;
      if (this.el.btnMute && App.audio) {
        this.el.btnMute.textContent = App.audio.isMuted() ? '🔇' : '🔊';
      }
    }

    openOriginModal() {
      this.el.originOverwriteWarn.hidden = !gameStore.hasSavedGame();
      this.renderOriginOptions();
      this.el.originModal.hidden = false;
    }

    renderOriginOptions() {
      const modes = [
        { id: 'historical', icon: '🎲' },
        { id: 'hardcore_peasant', icon: '🔥' },
        { id: 'exiled_noble', icon: '🦅' },
        { id: 'custom', icon: '✍️' }
      ];

      const frag = document.createDocumentFragment();
      for (const m of modes) {
        const card = document.createElement('button');
        card.type = 'button';
        card.className = `origin-card${this.selectedOrigin === m.id ? ' selected' : ''}`;

        const top = document.createElement('div');
        top.className = 'origin-card-top';
        const title = document.createElement('span');
        title.className = 'origin-card-title';
        title.textContent = `${m.icon} ${t(`modes.${m.id}.title`)}`;
        const tag = document.createElement('span');
        tag.className = 'family-role-tag';
        tag.textContent = t(`modes.${m.id}.tag`);
        top.append(title, tag);

        const desc = document.createElement('p');
        desc.className = 'origin-card-desc';
        desc.textContent = t(`modes.${m.id}.desc`);

        card.append(top, desc);
        card.addEventListener('click', () => {
          this.selectedOrigin = m.id;
          this.renderOriginOptions();
        });
        frag.appendChild(card);
      }

      this.el.originOptions.innerHTML = '';
      this.el.originOptions.appendChild(frag);

      if (this.el.customOriginForm) {
        const showCustom = this.selectedOrigin === 'custom';
        this.el.customOriginForm.hidden = !showCustom;
        if (showCustom && this.el.inputCustomKingdom) {
          const prevVal = this.el.inputCustomKingdom.value;
          this.el.inputCustomKingdom.innerHTML = '';
          for (const k of KINGDOMS) {
            const opt = document.createElement('option');
            opt.value = k.id;
            opt.textContent = t(`kingdoms.${k.id}`);
            this.el.inputCustomKingdom.appendChild(opt);
          }
          if (prevVal && KINGDOMS.some((k) => k.id === prevVal)) {
            this.el.inputCustomKingdom.value = prevVal;
          }
        }
      }
    }

    showToast(icon, eyebrow, title) {
      if (!this.el.achievementToast) return;
      this.el.toastIcon.textContent = icon || '🏆';
      this.el.toastEyebrow.textContent = eyebrow;
      this.el.toastTitle.textContent = title;
      this.el.achievementToast.hidden = false;
      if (this.toastTimer) clearTimeout(this.toastTimer);
      this.toastTimer = setTimeout(() => {
        this.el.achievementToast.hidden = true;
      }, 3000);
    }

    showAchievementToast(achievement) {
      if (!achievement) return;
      this.showToast(achievement.icon || '🏆', t('achievementUnlocked'), pickText(achievement.title));
    }

    openPrivacyModal() {
      if (!this.el.privacyModal) return;
      this.el.privacyModal.hidden = false;
    }

    showConfirm(message, onConfirm) {
      if (!this.el.confirmModal) return;
      this.el.confirmMessage.textContent = message;
      this.pendingConfirmCb = onConfirm;
      this.el.confirmModal.hidden = false;
    }

    openArchive(state) {
      this.el.archiveModal.hidden = false;
      this.renderArchive(state);
    }

    renderArchive(state) {
      const unlocked = loadUnlockedIds();
      const lineage = (state.dynasty && state.dynasty.lineage) || [];

      this.el.tabAchievements.textContent = t('achievementsTab', {
        n: unlocked.length,
        total: ACHIEVEMENTS.length
      });
      this.el.tabLineage.textContent = t('lineageTab', { n: lineage.length });

      this.el.tabAchievements.classList.toggle('active', this.archiveTab === 'achievements');
      this.el.tabLineage.classList.toggle('active', this.archiveTab === 'lineage');

      const frag = document.createDocumentFragment();

      if (this.archiveTab === 'achievements') {
        for (const ach of ACHIEVEMENTS) {
          const isUnlocked = unlocked.includes(ach.id);
          const card = document.createElement('div');
          card.className = `ach-card${isUnlocked ? ' unlocked' : ''}`;

          const icon = document.createElement('span');
          icon.className = 'ach-icon';
          icon.textContent = isUnlocked ? ach.icon : '🔒';

          const info = document.createElement('div');
          info.className = 'ach-info';
          const h4 = document.createElement('h4');
          h4.textContent = pickText(ach.title);
          const p = document.createElement('p');
          p.textContent = pickText(ach.description);
          info.append(h4, p);

          card.append(icon, info);
          frag.appendChild(card);
        }
      } else if (lineage.length === 0) {
        const note = document.createElement('p');
        note.className = 'empty-note';
        note.textContent = t('noLineageYet');
        frag.appendChild(note);
      } else {
        for (const gen of lineage) {
          const card = document.createElement('article');
          card.className = 'family-card';

          const top = document.createElement('div');
          top.className = 'family-card-top';
          const info = document.createElement('div');
          const h3 = document.createElement('h3');
          h3.className = 'family-name';
          const titleLabel = getTitleLabel(gen.titleId, gen.gender, getLang(), state.kingdomId);
          h3.textContent = `#${gen.generation} • ${gen.name} (${titleLabel})`;
          const meta = document.createElement('p');
          meta.className = 'family-meta';
          meta.textContent = `${t('yearsSuffix', { n: gen.age })} • ${t('peakWealth')}: ${gen.peakGold}g • ${t('deedsCount')}: ${gen.deedsCount}`;
          const cause = document.createElement('p');
          cause.className = 'family-meta';
          cause.textContent = pickText(gen.causeOfDeath);
          info.append(h3, meta, cause);
          top.appendChild(info);
          card.appendChild(top);
          frag.appendChild(card);
        }
      }

      this.el.archiveContent.innerHTML = '';
      this.el.archiveContent.appendChild(frag);
    }

    setMenuVisible(visible, state) {
      if (!this.el.titleScreen) return;
      this.el.titleScreen.hidden = !visible;
      if (visible) {
        this.renderMenu(state);
      }
    }

    renderMenu(state) {
      const hasSave = gameStore.hasSavedGame();
      this.el.btnMenuContinue.disabled = !hasSave;
      if (hasSave && state && state.character) {
        const titleText = getTitleLabel(state.character.titleId, state.character.gender, getLang(), state.kingdomId);
        this.el.lblMenuContinueMeta.textContent = t('menuContinueMeta', {
          name: state.character.name,
          age: state.character.age,
          title: titleText,
          gen: (state.dynasty && state.dynasty.generation) || 1
        });
      } else {
        this.el.lblMenuContinueMeta.textContent = t('menuNoSave');
      }
    }

    render(state, clock = { playing: false, speed: 2, progress: 0 }) {
      this.renderStaticChrome();
      this.renderMenu(state);
      this.renderHeader(state);
      this.renderLog(state);
      this.renderActions(state);
      this.renderEstates(state);
      this.renderFamily(state);
      this.renderCharacter(state);
      this.renderDock(state, clock);
      this.renderDeathModal(state);
      if (!this.el.archiveModal.hidden) {
        this.renderArchive(state);
      }
      if (this.el.originModal && !this.el.originModal.hidden) {
        this.renderOriginOptions();
      }
    }

    renderClock(state, clock) {
      const speedLabel = t(`speedName${clock.speed}`);
      this.el.timeDateLabel.textContent = t('yearMonthLabel', { year: state.year });
      this.el.timeStateLabel.textContent = clock.playing
        ? `${t('flowing')} • ${clock.speed}x (${speedLabel})`
        : `${t('paused')} • ${clock.speed}x`;
      this.el.timeProgressFill.style.width = `${Math.min(100, Math.max(0, clock.progress * 100))}%`;

      this.el.playPauseIcon.textContent = clock.playing ? '⏸' : '▶';
      this.el.playPauseText.textContent = clock.playing ? t('pause') : t('play');

      this.el.btnSpeed1x.classList.toggle('active', clock.speed === 1);
      this.el.btnSpeed2x.classList.toggle('active', clock.speed === 2);
      this.el.btnSpeed3x.classList.toggle('active', clock.speed === 3);

      this.el.btnStepYear.hidden = clock.playing;
    }

    renderHeader(state) {
      const c = state.character;
      const titleDef = getTitleById(c.titleId);
      const titleText = getTitleLabel(c.titleId, c.gender, getLang(), state.kingdomId);
      const kingdomName = t(`kingdoms.${state.kingdomId}`);
      const warMark = state.war && state.war.active ? ' ⚔️' : '';
      const yearText = t('ageMonthBadge', { year: state.year });

      this.el.charName.textContent = `${titleDef.icon} ${c.name}`;
      this.el.charTitle.textContent = `${yearText} • ${titleText} • ${t('royalFavor')}: ${c.royalFavor || 0}% • ${kingdomName}${warMark}`;
      this.el.statAge.textContent = String(c.age);
      this.el.statGold.textContent = String(c.gold);

      // Personality trait badges (up to 3)
      if (this.el.traitBadges) {
        const frag = document.createDocumentFragment();
        const pTraits = c.traits.filter((tid) => PERSONALITY_TRAIT_IDS.includes(tid)).slice(0, 3);
        for (const tid of pTraits) {
          const badge = document.createElement('span');
          badge.className = 'trait-badge';
          badge.textContent = getTraitBadge(tid, getLang()) || t(`traitsMap.${tid}`);
          frag.appendChild(badge);
        }
        this.el.traitBadges.innerHTML = '';
        this.el.traitBadges.appendChild(frag);
      }

      // World Crisis HUD Banner
      if (this.el.crisisBanner) {
        const wc = state.worldCrisis;
        const crisisDef = wc && wc.id ? getCrisisById(wc.id) : null;
        if (crisisDef && wc.yearsRemaining > 0) {
          this.el.crisisBanner.hidden = false;
          this.el.crisisBanner.className = `crisis-banner${crisisDef.tone === 'good' ? ' crisis-good' : ''}`;
          this.el.crisisBanner.innerHTML = '';
          const left = document.createElement('span');
          left.textContent = `${crisisDef.icon} ${pickText(crisisDef.title)}`;
          const right = document.createElement('span');
          right.textContent = t('crisisMonthsLeft', { n: wc.yearsRemaining });
          this.el.crisisBanner.append(left, right);
        } else {
          this.el.crisisBanner.hidden = true;
        }
      }

      this.el.statHealthVal.textContent = c.afflictions.length > 0
        ? `${c.health} ☠`
        : String(c.health);
      this.el.statHappinessVal.textContent = String(c.happiness);
      this.el.statFameVal.textContent = String(c.fame);

      this.el.barHealth.style.width = `${c.health}%`;
      this.el.barHappiness.style.width = `${c.happiness}%`;
      this.el.barFame.style.width = `${c.fame}%`;
    }

    renderLog(state) {
      const fragment = document.createDocumentFragment();
      let lastYear = null;

      for (const entry of state.log) {
        if (entry.year !== lastYear) {
          const divider = document.createElement('div');
          divider.className = 'log-year-divider';
          divider.textContent = `${t('yearLabel')} ${entry.year} • ${t('ageWord')} ${entry.age}`;
          fragment.appendChild(divider);
          lastYear = entry.year;
        }

        const card = document.createElement('article');
        card.className = `log-entry tone-${entry.tone || 'neutral'}`;

        const textEl = document.createElement('p');
        textEl.className = 'log-entry-text';
        const prefix = entry.icon ? `${entry.icon} ` : '';
        textEl.textContent = `${prefix}${pickText(entry.text)}`;
        card.appendChild(textEl);

        if (entry.effects && Object.keys(entry.effects).length > 0) {
          const chips = document.createElement('div');
          chips.className = 'log-effects';

          for (const [stat, delta] of Object.entries(entry.effects)) {
            if (!delta || !STAT_KEYS.includes(stat)) continue;
            const chip = document.createElement('span');
            chip.className = `effect-chip ${delta > 0 ? 'effect-pos' : 'effect-neg'}`;
            chip.textContent = `${delta > 0 ? '+' : ''}${delta} ${t(stat)}`;
            chips.appendChild(chip);
          }

          if (chips.childElementCount > 0) {
            card.appendChild(chips);
          }
        }

        fragment.appendChild(card);
      }

      this.el.eventLog.innerHTML = '';
      this.el.eventLog.appendChild(fragment);

      if (this.activeTab === 'chronicle') {
        this.scrollLogToBottom();
      }
    }

    renderActions(state) {
      this.el.actionsRemaining.textContent = t('pursuitsLeft', {
        n: state.actionsRemaining,
        max: state.actionsPerYear
      });
      const blockedByEvent = Boolean(state.activeEventId) || !state.alive;

      const skillsFrag = document.createDocumentFragment();
      for (const skill of SKILLS) {
        const val = state.character.skills[skill.id] || 0;
        const pill = document.createElement('div');
        pill.className = 'skill-pill';

        const top = document.createElement('div');
        top.className = 'skill-top';
        const lbl = document.createElement('span');
        lbl.textContent = `${skill.icon} ${t(skill.id)}`;
        const num = document.createElement('span');
        num.className = 'skill-val';
        num.textContent = String(val);
        top.append(lbl, num);

        const bar = document.createElement('div');
        bar.className = 'stat-bar';
        const fill = document.createElement('div');
        fill.className = 'stat-bar-fill fill-skill';
        fill.style.width = `${val}%`;
        bar.appendChild(fill);

        pill.append(top, bar);
        skillsFrag.appendChild(pill);
      }
      this.el.skillsGrid.innerHTML = '';
      this.el.skillsGrid.appendChild(skillsFrag);

      const careerFrag = document.createDocumentFragment();
      const age = state.character.age;

      // Active Illnesses / Injuries + Visit Healer
      if (state.character.afflictions.length > 0) {
        const affHeading = document.createElement('h3');
        affHeading.className = 'sub-section-title';
        affHeading.textContent = t('afflictionsHeader');
        careerFrag.appendChild(affHeading);

        for (const affId of state.character.afflictions) {
          const def = AFFLICTIONS[affId];
          if (!def) continue;
          const card = document.createElement('div');
          card.className = 'affliction-card';

          const info = document.createElement('div');
          info.className = 'affliction-info';
          const title = document.createElement('h4');
          title.textContent = `${def.icon} ${t(`afflictions.${affId}`)}`;
          const sub = document.createElement('p');
          sub.textContent = t('healthDrainPerYear', { n: def.drain });
          info.append(title, sub);

          const healBtn = document.createElement('button');
          healBtn.type = 'button';
          healBtn.className = 'btn-heal';
          healBtn.textContent = t('visitHealerBtn', { cost: def.treatCost });
          healBtn.disabled = blockedByEvent || state.character.gold < def.treatCost;
          healBtn.addEventListener('click', () => this.handlers.onTreatAffliction(affId));

          card.append(info, healBtn);
          careerFrag.appendChild(card);
        }
      }

      if (age < 6) {
        const note = document.createElement('p');
        note.className = 'empty-note';
        note.textContent = t('unlockChildNote');
        careerFrag.appendChild(note);
      }

      if (age >= 6 && age <= 17) {
        const heading = document.createElement('h3');
        heading.className = 'sub-section-title';
        heading.textContent = t('educationHeader', {
          tier: t(`wealthTiers.${state.family.wealthTier}`)
        });
        careerFrag.appendChild(heading);

        const tracks = getEligibleEducationTracks(state);
        const activeTrackId = state.character.education.activeId;

        if (tracks.length === 0) {
          const note = document.createElement('p');
          note.className = 'empty-note';
          note.textContent = t('moreTracksNote');
          careerFrag.appendChild(note);
        } else {
          for (const track of tracks) {
            const isActive = activeTrackId === track.id;
            const isCompleted = state.character.education.completed.includes(track.id);
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = `action-card${isActive ? ' active-track' : ''}`;
            btn.disabled = blockedByEvent || isActive;

            const info = document.createElement('div');
            info.className = 'action-info';
            const title = document.createElement('h3');
            title.textContent = `${track.icon || '📜'} ${pickText(track.title)}`;
            const desc = document.createElement('p');
            desc.textContent = pickText(track.description);
            info.append(title, desc);

            const badge = document.createElement('span');
            badge.className = 'action-cost';
            badge.textContent = isActive
              ? `${state.character.education.yearsStudied}/${track.yearsRequired} ${t('yrUnit')}`
              : (isCompleted ? t('doneRepeat') : pickText(track.type));

            btn.append(info, badge);
            btn.addEventListener('click', () => this.handlers.onEnrollEducation(track.id));
            careerFrag.appendChild(btn);
          }
        }
      }

      if (age >= 16) {
        const careerState = state.character.career || { trackId: null, rankIndex: 0, yearsInRank: 0, effort: 50 };
        const activeTrack = careerState.trackId ? getTrackById(careerState.trackId) : null;
        const curRank = activeTrack ? getCurrentRankDef(careerState) : null;
        const nextRank = activeTrack ? getNextRankDef(careerState) : null;

        if (activeTrack && curRank) {
          const curHeading = document.createElement('h3');
          curHeading.className = 'sub-section-title';
          curHeading.textContent = t('activeCareerHeader');
          careerFrag.appendChild(curHeading);

          const card = document.createElement('div');
          card.className = 'favor-card';

          const top = document.createElement('div');
          top.className = 'family-card-top';
          const h3 = document.createElement('h3');
          h3.className = 'family-name';
          h3.textContent = `${activeTrack.icon} ${getLocalizedRankTitle(curRank, state.kingdomId, getLang())}`;
          const wageTag = document.createElement('span');
          wageTag.className = 'family-role-tag';
          wageTag.textContent = t('goldPerYear', { n: curRank.yearlyWage });
          top.append(h3, wageTag);

          const meta = document.createElement('p');
          meta.className = 'family-meta';
          meta.textContent = t('rankProgress', {
            cur: careerState.rankIndex + 1,
            max: activeTrack.ranks.length,
            yrs: careerState.yearsInRank
          });

          const effRow = document.createElement('div');
          effRow.className = 'rel-row';
          const eLbl = document.createElement('span');
          eLbl.textContent = t('workEffortLabel');
          const eVal = document.createElement('span');
          eVal.textContent = `${careerState.effort}%`;
          effRow.append(eLbl, eVal);

          const eBar = document.createElement('div');
          eBar.className = 'stat-bar';
          const eFill = document.createElement('div');
          eFill.className = 'stat-bar-fill fill-skill';
          eFill.style.width = `${careerState.effort}%`;
          eBar.appendChild(eFill);

          const nextInfo = document.createElement('span');
          nextInfo.className = 'req-note';
          nextInfo.textContent = nextRank
            ? `${t('nextRankLabel', { title: getLocalizedRankTitle(nextRank, state.kingdomId, getLang()) })} — ${pickText(nextRank.reqText)}`
            : t('maxRankLabel');

          const workBtn = document.createElement('button');
          workBtn.type = 'button';
          workBtn.className = 'btn-primary';
          workBtn.textContent = `💪 ${t('workHarderBtn')}`;
          workBtn.disabled = blockedByEvent || state.character.workedHardThisYear || state.character.health < 15;
          workBtn.addEventListener('click', () => this.handlers.onWorkHarder());

          card.append(top, meta, effRow, eBar, nextInfo, workBtn);
          careerFrag.appendChild(card);
        }

        const heading = document.createElement('h3');
        heading.className = 'sub-section-title';
        heading.textContent = t('careerTracksHeader');
        careerFrag.appendChild(heading);

        const econNote = document.createElement('p');
        econNote.className = 'family-meta';
        econNote.style.marginBottom = '4px';
        econNote.textContent = t('economySummary');
        careerFrag.appendChild(econNote);

        for (const track of CAREER_TRACKS) {
          const isCurrent = careerState.trackId === track.id;
          const unlocked = track.canJoin(state);
          const entryRank = track.ranks[0];
          const topRank = track.ranks[track.ranks.length - 1];

          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = `action-card${isCurrent ? ' active-track' : ''}`;
          btn.disabled = blockedByEvent || isCurrent || !unlocked;

          const info = document.createElement('div');
          info.className = 'action-info';
          const title = document.createElement('h3');
          title.textContent = `${track.icon} ${pickText(track.title)}`;
          const desc = document.createElement('p');
          desc.textContent = `${getLocalizedRankTitle(entryRank, state.kingdomId, getLang())} → ${getLocalizedRankTitle(topRank, state.kingdomId, getLang())} (${entryRank.yearlyWage}g–${topRank.yearlyWage}g)`;
          const req = document.createElement('span');
          req.className = 'req-note';
          req.textContent = isCurrent ? t('currentProfession') : pickText(track.entryText);
          info.append(title, desc, req);

          const tag = document.createElement('span');
          tag.className = 'action-cost';
          tag.textContent = isCurrent
            ? t('currentProfession')
            : (careerState.trackId ? t('switchTrackBtn') : t('joinTrackBtn'));

          btn.append(info, tag);
          btn.addEventListener('click', () => this.handlers.onJoinCareerTrack(track.id));
          careerFrag.appendChild(btn);
        }
      }

      this.el.careerSection.innerHTML = '';
      this.el.careerSection.appendChild(careerFrag);

      const fragment = document.createDocumentFragment();
      for (const action of YEARLY_ACTIONS) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'action-card';
        const allowed = !blockedByEvent && age >= 12 && state.actionsRemaining > 0 && action.canPerform(state);
        btn.disabled = !allowed;

        const info = document.createElement('div');
        info.className = 'action-info';

        const title = document.createElement('h3');
        title.textContent = `${action.icon || '⚔️'} ${pickText(action.title)}`;

        const desc = document.createElement('p');
        desc.textContent = age < 12 ? t('availableAt12') : pickText(action.description);

        info.append(title, desc);

        const cost = document.createElement('span');
        cost.className = 'action-cost';
        cost.textContent = pickText(action.costLabel);

        btn.append(info, cost);
        btn.addEventListener('click', () => this.handlers.onAction(action.id));
        fragment.appendChild(btn);
      }

      this.el.actionsList.innerHTML = '';
      this.el.actionsList.appendChild(fragment);
    }

    renderEstates(state) {
      const owned = state.estates || [];
      const blocked = Boolean(state.activeEventId) || !state.alive;
      const totalNet = owned.reduce((sum, p) => sum + getNetYearlyIncome(p), 0);
      this.el.estatesNetBadge.textContent = t('netIncomeBadge', { n: totalNet >= 0 ? `+${totalNet}` : totalNet });

      const fragment = document.createDocumentFragment();

      const ownedHeading = document.createElement('h3');
      ownedHeading.className = 'sub-section-title';
      ownedHeading.textContent = t('ownedEstatesHeader', { n: owned.length });
      fragment.appendChild(ownedHeading);

      if (owned.length === 0) {
        const note = document.createElement('p');
        note.className = 'empty-note';
        note.textContent = t('noEstatesNote');
        fragment.appendChild(note);
      } else {
        for (const prop of owned) {
          const def = getPropertyDef(prop.typeId);
          if (!def) continue;

          const card = document.createElement('article');
          card.className = 'estate-card';

          const top = document.createElement('div');
          top.className = 'family-card-top';
          const info = document.createElement('div');
          const nameEl = document.createElement('h3');
          nameEl.className = 'family-name';
          nameEl.textContent = `${def.icon} ${pickText(def.title)}`;

          const inc = getEffectiveIncome(prop);
          const net = getNetYearlyIncome(prop);
          const metaEl = document.createElement('p');
          metaEl.className = 'family-meta';
          metaEl.textContent = t('incomeUpkeepMeta', {
            inc,
            upk: def.upkeep,
            net: net >= 0 ? `+${net}` : net
          });
          info.append(nameEl, metaEl);
          top.appendChild(info);
          card.appendChild(top);

          const condRow = document.createElement('div');
          condRow.className = 'rel-row';
          const condLbl = document.createElement('span');
          condLbl.textContent = t('conditionLabel');
          const condVal = document.createElement('span');
          condVal.textContent = `${prop.condition}%`;
          condRow.append(condLbl, condVal);

          const bar = document.createElement('div');
          bar.className = 'stat-bar';
          const fill = document.createElement('div');
          fill.className = 'stat-bar-fill fill-cond';
          fill.style.width = `${prop.condition}%`;
          bar.appendChild(fill);
          card.append(condRow, bar);

          const btnRow = document.createElement('div');
          btnRow.className = 'estate-btn-row';

          const repairCost = getRepairCost(prop);
          const repairBtn = document.createElement('button');
          repairBtn.type = 'button';
          repairBtn.className = 'btn-estate-action';
          repairBtn.textContent = `🔨 ${t('repairBtn', { cost: repairCost })}`;
          repairBtn.disabled = blocked || prop.condition >= 100 || state.character.gold < repairCost;
          repairBtn.addEventListener('click', () => this.handlers.onRepairProperty(prop.uid));

          const sellVal = getSellValue(prop);
          const sellBtn = document.createElement('button');
          sellBtn.type = 'button';
          sellBtn.className = 'btn-estate-action btn-estate-sell';
          sellBtn.textContent = `🪙 ${t('sellBtn', { val: sellVal })}`;
          sellBtn.disabled = blocked;
          sellBtn.addEventListener('click', () => this.handlers.onSellProperty(prop.uid));

          btnRow.append(repairBtn, sellBtn);
          card.appendChild(btnRow);
          fragment.appendChild(card);
        }
      }

      const marketHeading = document.createElement('h3');
      marketHeading.className = 'sub-section-title';
      marketHeading.textContent = t('estateMarketHeader');
      fragment.appendChild(marketHeading);

      for (const def of PROPERTIES) {
        const unlocked = def.canBuy(state);
        const canAfford = state.character.gold >= def.cost;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'action-card';
        btn.disabled = blocked || !unlocked || !canAfford;

        const info = document.createElement('div');
        info.className = 'action-info';
        const title = document.createElement('h3');
        title.textContent = `${def.icon} ${pickText(def.title)}`;
        const desc = document.createElement('p');
        desc.textContent = `${pickText(def.description)} (${t('incomeUpkeepMeta', {
          inc: def.baseIncome,
          upk: def.upkeep,
          net: `+${def.baseIncome - def.upkeep}`
        })})`;
        const req = document.createElement('span');
        req.className = 'req-note';
        req.textContent = pickText(def.requirementsText);
        info.append(title, desc, req);

        const costTag = document.createElement('span');
        costTag.className = 'action-cost';
        costTag.textContent = t('buyBtn', { cost: def.cost });

        btn.append(info, costTag);
        btn.addEventListener('click', () => this.handlers.onBuyProperty(def.id));
        fragment.appendChild(btn);
      }

      // Family Heirloom Vault & Commissioning
      const ownedHeirlooms = (state.dynasty && state.dynasty.heirlooms) || [];
      const vaultHeading = document.createElement('h3');
      vaultHeading.className = 'sub-section-title';
      vaultHeading.textContent = `🏺 ${t('heirloomVaultHeader', { n: ownedHeirlooms.length })}`;
      fragment.appendChild(vaultHeading);

      if (ownedHeirlooms.length === 0) {
        const note = document.createElement('p');
        note.className = 'empty-note';
        note.textContent = t('noHeirloomsNote');
        fragment.appendChild(note);
      } else {
        for (const hid of ownedHeirlooms) {
          const def = getHeirloomById(hid);
          if (!def) continue;
          const card = document.createElement('div');
          card.className = 'family-card';
          const top = document.createElement('div');
          top.className = 'family-card-top';
          const info = document.createElement('div');
          const h4 = document.createElement('h3');
          h4.className = 'family-name';
          h4.textContent = `${def.icon} ${pickText(def.title)}`;
          const meta = document.createElement('p');
          meta.className = 'family-meta';
          meta.textContent = pickText(def.bonusText);
          info.append(h4, meta);
          const tag = document.createElement('span');
          tag.className = 'family-role-tag';
          tag.textContent = t('heirloomOwnedBadge');
          top.append(info, tag);
          card.appendChild(top);
          fragment.appendChild(card);
        }
      }

      const commHeading = document.createElement('h3');
      commHeading.className = 'sub-section-title';
      commHeading.textContent = t('commissionHeirloomHeader');
      fragment.appendChild(commHeading);

      for (const def of HEIRLOOMS.filter((h) => h.commissionable)) {
        const alreadyOwned = ownedHeirlooms.includes(def.id);
        const canCommission = !blocked && !alreadyOwned && state.character.gold >= def.cost && state.character.fame >= def.minFame;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `action-card${alreadyOwned ? ' active-track' : ''}`;
        btn.disabled = !canCommission;

        const info = document.createElement('div');
        info.className = 'action-info';
        const h3 = document.createElement('h3');
        h3.textContent = `${def.icon} ${pickText(def.title)}`;
        const p = document.createElement('p');
        p.textContent = pickText(def.bonusText);
        const req = document.createElement('span');
        req.className = 'req-note';
        req.textContent = alreadyOwned ? t('heirloomOwnedBadge') : t('heirloomReq', { fame: def.minFame });
        info.append(h3, p, req);

        const cost = document.createElement('span');
        cost.className = 'action-cost';
        cost.textContent = alreadyOwned ? t('heirloomOwnedBadge') : t('commissionBtn', { cost: def.cost });

        btn.append(info, cost);
        btn.addEventListener('click', () => this.handlers.onCommissionHeirloom(def.id));
        fragment.appendChild(btn);
      }

      this.el.estatesDetails.innerHTML = '';
      this.el.estatesDetails.appendChild(fragment);
    }

    renderFamily(state) {
      const fam = state.family;
      const c = state.character;
      const blocked = Boolean(state.activeEventId) || !state.alive;
      const tierLabel = t(`wealthTiers.${fam.wealthTier}`);
      this.el.familyWealthBadge.textContent = `${tierLabel} ${t('tierSuffix')}`;

      const fragment = document.createDocumentFragment();

      const housePanel = document.createElement('div');
      housePanel.className = 'parchment-panel';
      const houseRows = [
        [t('houseName'), t('housePrefix', { surname: fam.surname })],
        [t('generation'), `#${state.dynasty.generation}`],
        [t('kingdom'), t(`kingdoms.${state.kingdomId}`)],
        [t('region'), state.region],
        [t('wealthTier'), tierLabel]
      ];
      for (const [kText, vText] of houseRows) {
        const row = document.createElement('div');
        row.className = 'ledger-row';
        const k = document.createElement('span');
        k.className = 'ledger-key';
        k.textContent = kText;
        const v = document.createElement('span');
        v.className = 'ledger-val';
        v.textContent = vText;
        row.append(k, v);
        housePanel.appendChild(row);
      }
      fragment.appendChild(housePanel);

      // Marriage & Spouse Section
      const marHeading = document.createElement('h3');
      marHeading.className = 'sub-section-title';
      marHeading.textContent = t('marriageHeader');
      fragment.appendChild(marHeading);

      if (fam.spouse && fam.spouse.alive) {
        fragment.appendChild(this.createPersonCard(fam.spouse, fam.spouse.trait));

        const tryBtn = document.createElement('button');
        tryBtn.type = 'button';
        tryBtn.className = 'btn-primary';
        const canTry = !blocked && !fam.triedForChildThisYear && c.age >= 18 && c.age <= 52 && fam.spouse.age <= 48;
        tryBtn.disabled = !canTry;
        tryBtn.textContent = fam.triedForChildThisYear ? `👶 ${t('tryChildDone')}` : `👶 ${t('tryChildBtn')}`;
        tryBtn.addEventListener('click', () => this.handlers.onTryForChild());
        fragment.appendChild(tryBtn);
      } else {
        if (fam.spouse && !fam.spouse.alive) {
          fragment.appendChild(this.createPersonCard(fam.spouse, fam.spouse.trait));
        }

        if (c.age < 18) {
          const note = document.createElement('p');
          note.className = 'empty-note';
          note.textContent = t('marriageAgeNote');
          fragment.appendChild(note);
        } else {
          const findBtn = document.createElement('button');
          findBtn.type = 'button';
          findBtn.className = 'btn-primary';
          findBtn.disabled = blocked;
          findBtn.textContent = fam.spouseCandidates.length > 0
            ? `💍 ${t('refreshSpouseBtn')}`
            : `💍 ${t('findSpouseBtn')}`;
          findBtn.addEventListener('click', () => this.handlers.onFindSpouse());
          fragment.appendChild(findBtn);

          for (const cand of fam.spouseCandidates) {
            const card = document.createElement('div');
            card.className = 'candidate-card';

            const info = document.createElement('div');
            info.className = 'candidate-info';
            const nameEl = document.createElement('h4');
            nameEl.textContent = cand.name;
            const meta = document.createElement('p');
            meta.className = 'candidate-meta';
            meta.textContent = `${cand.age} ${t('ageWord')} • ${t(`parentProfessions.${cand.professionKey}`)} • ${t(`traitsMap.${cand.trait}`)}`;
            const dowryEl = document.createElement('p');
            dowryEl.className = 'candidate-dowry';
            dowryEl.textContent = cand.dowry >= 0
              ? `${t('dowryGain', { n: cand.dowry })} • ${t('relationship')}: ${cand.relationship}`
              : `${t('dowryCost', { n: Math.abs(cand.dowry) })} • ${t('relationship')}: ${cand.relationship}`;
            info.append(nameEl, meta, dowryEl);

            const marryBtn = document.createElement('button');
            marryBtn.type = 'button';
            marryBtn.className = 'btn-marry';
            marryBtn.textContent = t('marryBtn');
            const canAfford = cand.dowry >= 0 || c.gold >= Math.abs(cand.dowry);
            marryBtn.disabled = blocked || !canAfford;
            marryBtn.addEventListener('click', () => this.handlers.onMarry(cand.id));

            card.append(info, marryBtn);
            fragment.appendChild(card);
          }
        }
      }

      // Children Section
      const childHeading = document.createElement('h3');
      childHeading.className = 'sub-section-title';
      childHeading.textContent = t('childrenHeader', { n: fam.children.length });
      fragment.appendChild(childHeading);

      if (fam.children.length === 0) {
        const note = document.createElement('p');
        note.className = 'empty-note';
        note.textContent = t('noChildrenYet');
        fragment.appendChild(note);
      } else {
        for (const child of fam.children) {
          const card = document.createElement('article');
          card.className = `family-card${child.alive ? '' : ' deceased'}`;

          const top = document.createElement('div');
          top.className = 'family-card-top';
          const info = document.createElement('div');
          const nameEl = document.createElement('h3');
          nameEl.className = 'family-name';
          nameEl.textContent = child.name;

          const genderLabel = child.gender === 'M' ? t('genderM') : t('genderF');
          const metaEl = document.createElement('p');
          metaEl.className = 'family-meta';
          metaEl.textContent = `${child.age} ${t('ageWord')} • ${genderLabel} • ${t(`traitsMap.${child.trait}`)}`;
          info.append(nameEl, metaEl);

          const roleTag = document.createElement('span');
          roleTag.className = 'family-role-tag';
          roleTag.textContent = child.gender === 'M' ? '👦' : '👧';

          top.append(info, roleTag);
          card.appendChild(top);
          fragment.appendChild(card);
        }
      }

      // Parents Section
      const parHeading = document.createElement('h3');
      parHeading.className = 'sub-section-title';
      parHeading.textContent = t('parentsHeader');
      fragment.appendChild(parHeading);

      for (const parent of [fam.father, fam.mother].filter(Boolean)) {
        fragment.appendChild(this.createPersonCard(parent));
      }

      this.el.familyDetails.innerHTML = '';
      this.el.familyDetails.appendChild(fragment);
    }

    createPersonCard(person, traitKey = null) {
      const card = document.createElement('article');
      card.className = `family-card${person.alive ? '' : ' deceased'}`;

      const top = document.createElement('div');
      top.className = 'family-card-top';

      const info = document.createElement('div');
      const nameEl = document.createElement('h3');
      nameEl.className = 'family-name';
      nameEl.textContent = person.name;

      const profLabel = t(`parentProfessions.${person.professionKey}`);
      const traitSuffix = traitKey ? ` • ${t(`traitsMap.${traitKey}`)}` : '';
      const metaEl = document.createElement('p');
      metaEl.className = 'family-meta';
      metaEl.textContent = person.alive
        ? `${t('aliveMeta', { age: person.age, prof: profLabel })}${traitSuffix}`
        : t('deceasedMeta', { age: person.age, prof: profLabel });

      info.append(nameEl, metaEl);

      const roleTag = document.createElement('span');
      roleTag.className = 'family-role-tag';
      roleTag.textContent = t(person.roleKey);

      top.append(info, roleTag);
      card.appendChild(top);

      const relRow = document.createElement('div');
      relRow.className = 'rel-row';
      const relLabel = document.createElement('span');
      relLabel.textContent = t('relationship');
      const relVal = document.createElement('span');
      relVal.textContent = `${person.relationship} / 100`;
      relRow.append(relLabel, relVal);

      const bar = document.createElement('div');
      bar.className = 'stat-bar';
      const fill = document.createElement('div');
      fill.className = 'stat-bar-fill fill-rel';
      fill.style.width = `${person.relationship}%`;
      bar.appendChild(fill);

      card.append(relRow, bar);
      return card;
    }

    renderCharacter(state) {
      const c = state.character;
      const blocked = Boolean(state.activeEventId) || !state.alive;

      // War Banner
      if (state.war && state.war.active) {
        this.el.warBanner.hidden = false;
        const enemyName = t(`kingdoms.${state.war.enemyKingdomId}`);
        this.el.warBanner.innerHTML = '';
        const h4 = document.createElement('h4');
        h4.textContent = t('warBannerTitle', { enemy: enemyName });
        const p = document.createElement('p');
        p.textContent = t('warBannerSub');
        this.el.warBanner.append(h4, p);
      } else {
        this.el.warBanner.hidden = true;
      }

      // Title-Based Realm & Fief Governance (Baron+)
      const govFrag = document.createDocumentFragment();
      const govHeading = document.createElement('h3');
      govHeading.className = 'sub-section-title';
      govHeading.textContent = `🏛️ ${t('realmGovTitle')}`;
      govFrag.appendChild(govHeading);

      if (!canGovernRealm(state)) {
        const lockNote = document.createElement('p');
        lockNote.className = 'empty-note';
        lockNote.textContent = t('realmLockedNote');
        govFrag.appendChild(lockNote);
      } else {
        const realm = state.realm;
        const fin = getRealmFinanceSummary(state);
        const rank = getTitleById(c.titleId).rank;

        const govCard = document.createElement('div');
        govCard.className = 'favor-card';

        const finMeta = document.createElement('p');
        finMeta.className = 'family-meta';
        finMeta.textContent = t('realmNetMeta', {
          tax: fin.taxIncome,
          upk: fin.upkeep,
          net: fin.net >= 0 ? `+${fin.net}` : fin.net
        });
        govCard.appendChild(finMeta);

        const unrestRow = document.createElement('div');
        unrestRow.className = 'rel-row';
        const uLbl = document.createElement('span');
        uLbl.textContent = t('unrestLabel');
        const uVal = document.createElement('span');
        uVal.textContent = `${realm.unrest}%`;
        unrestRow.append(uLbl, uVal);

        const uBar = document.createElement('div');
        uBar.className = 'stat-bar';
        const uFill = document.createElement('div');
        uFill.className = 'stat-bar-fill fill-unrest';
        uFill.style.width = `${realm.unrest}%`;
        uBar.appendChild(uFill);
        govCard.append(unrestRow, uBar);

        const taxLbl = document.createElement('span');
        taxLbl.className = 'ledger-key';
        taxLbl.style.fontSize = '0.74rem';
        taxLbl.textContent = t('taxRateLabel');
        const taxGroup = document.createElement('div');
        taxGroup.className = 'seg-group';
        for (const rate of TAX_RATES) {
          const b = document.createElement('button');
          b.type = 'button';
          b.className = `btn-seg${realm.taxRate === rate.id ? ' active' : ''}`;
          b.disabled = blocked;
          b.textContent = pickText(rate.label);
          b.addEventListener('click', () => this.handlers.onSetTaxRate(rate.id));
          taxGroup.appendChild(b);
        }
        govCard.append(taxLbl, taxGroup);

        const garLbl = document.createElement('span');
        garLbl.className = 'ledger-key';
        garLbl.style.fontSize = '0.74rem';
        garLbl.textContent = t('garrisonLabel');
        const garGroup = document.createElement('div');
        garGroup.className = 'seg-group';
        for (const g of GARRISON_LEVELS) {
          const b = document.createElement('button');
          b.type = 'button';
          b.className = `btn-seg${realm.garrison === g.id ? ' active' : ''}`;
          b.disabled = blocked;
          b.textContent = `${pickText(g.label)} (${g.upkeep}g)`;
          b.addEventListener('click', () => this.handlers.onSetGarrison(g.id));
          garGroup.appendChild(b);
        }
        govCard.append(garLbl, garGroup);
        govFrag.appendChild(govCard);

        const decHeading = document.createElement('h3');
        decHeading.className = 'sub-section-title';
        decHeading.textContent = t('decreesHeader');
        govFrag.appendChild(decHeading);

        for (const dec of DECREES) {
          const cd = (realm.decreeCooldowns && realm.decreeCooldowns[dec.id]) || 0;
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'action-card';
          btn.disabled = blocked || rank < dec.minRank || cd > 0 || c.gold < dec.cost;

          const info = document.createElement('div');
          info.className = 'action-info';
          const h3 = document.createElement('h3');
          h3.textContent = `${dec.icon} ${pickText(dec.title)}`;
          const p = document.createElement('p');
          p.textContent = pickText(dec.description);
          info.append(h3, p);

          const tag = document.createElement('span');
          tag.className = 'action-cost';
          tag.textContent = cd > 0 ? t('cooldownLabel', { n: cd }) : `${dec.cost}g`;

          btn.append(info, tag);
          btn.addEventListener('click', () => this.handlers.onIssueDecree(dec.id));
          govFrag.appendChild(btn);
        }
      }

      this.el.governanceSection.innerHTML = '';
      this.el.governanceSection.appendChild(govFrag);

      // Title, Royal Favor, Petition & Court Actions
      const courtFrag = document.createDocumentFragment();
      const titleDef = getTitleById(c.titleId);
      const titleText = getTitleLabel(c.titleId, c.gender, getLang(), state.kingdomId);
      const nextTitle = getNextTitle(c.titleId);

      const favorCard = document.createElement('div');
      favorCard.className = 'favor-card';

      const topRow = document.createElement('div');
      topRow.className = 'family-card-top';
      const titleH3 = document.createElement('h3');
      titleH3.className = 'family-name';
      titleH3.textContent = `${titleDef.icon} ${titleText}`;
      const favorTag = document.createElement('span');
      favorTag.className = 'family-role-tag';
      favorTag.textContent = `${t('royalFavor')}: ${c.royalFavor || 0}%`;
      topRow.append(titleH3, favorTag);

      const favorBar = document.createElement('div');
      favorBar.className = 'stat-bar';
      const favorFill = document.createElement('div');
      favorFill.className = 'stat-bar-fill fill-favor';
      favorFill.style.width = `${Math.max(0, Math.min(100, c.royalFavor || 0))}%`;
      favorBar.appendChild(favorFill);

      favorCard.append(topRow, favorBar);

      if (nextTitle) {
        const nextName = getTitleLabel(nextTitle.id, c.gender, getLang(), state.kingdomId);
        const petBtn = document.createElement('button');
        petBtn.type = 'button';
        petBtn.className = 'btn-primary';
        petBtn.textContent = `${nextTitle.icon} ${t('petitionNextBtn', { title: nextName, cost: nextTitle.petitionCost })}`;
        petBtn.disabled = blocked || !nextTitle.canPetition(state);
        petBtn.addEventListener('click', () => this.handlers.onPetitionTitle());

        const reqP = document.createElement('span');
        reqP.className = 'req-note';
        reqP.textContent = pickText(nextTitle.requirementsText);

        favorCard.append(petBtn, reqP);
      } else {
        const maxNote = document.createElement('p');
        maxNote.className = 'family-meta';
        maxNote.textContent = t('maxTitleNote');
        favorCard.appendChild(maxNote);
      }

      courtFrag.appendChild(favorCard);

      const courtHeading = document.createElement('h3');
      courtHeading.className = 'sub-section-title';
      courtHeading.textContent = t('courtSectionTitle');
      courtFrag.appendChild(courtHeading);

      if (!hasCourtAccess(state)) {
        const lockNote = document.createElement('p');
        lockNote.className = 'empty-note';
        lockNote.textContent = t('courtLockedNote');
        courtFrag.appendChild(lockNote);
      } else {
        if (c.courtActionUsedThisYear) {
          const usedNote = document.createElement('p');
          usedNote.className = 'empty-note';
          usedNote.textContent = t('courtUsedNote');
          courtFrag.appendChild(usedNote);
        }
        for (const action of COURT_ACTIONS) {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'action-card';
          btn.disabled = blocked || c.courtActionUsedThisYear || !action.canPerform(state);

          const info = document.createElement('div');
          info.className = 'action-info';
          const h3 = document.createElement('h3');
          h3.textContent = `${action.icon} ${pickText(action.title)}`;
          const p = document.createElement('p');
          p.textContent = pickText(action.description);
          info.append(h3, p);

          const cost = document.createElement('span');
          cost.className = 'action-cost';
          cost.textContent = pickText(action.costLabel);

          btn.append(info, cost);
          btn.addEventListener('click', () => this.handlers.onCourtAction(action.id));
          courtFrag.appendChild(btn);
        }
      }

      this.el.courtSection.innerHTML = '';
      this.el.courtSection.appendChild(courtFrag);

      // Character Ledger Rows
      const curRank = c.career ? getCurrentRankDef(c.career) : null;
      const activeEd = c.education.activeId ? getEducationById(c.education.activeId) : null;
      const traitText = c.traits.length > 0
        ? c.traits.map((tr) => t(`traitsMap.${tr}`)).join(', ')
        : t('noneYet');

      const professionText = curRank
        ? `${getLocalizedRankTitle(curRank, state.kingdomId, getLang())} (${t('goldPerYear', { n: curRank.yearlyWage })})`
        : (activeEd ? pickText(activeEd.title) : t('unemployed'));

      const bs = state.birthSummary || { combinedPct: 11.25 };
      const modeId = state.gameMode || 'historical';
      const templeTerm = getCultureTerm(state.kingdomId, 'temple', getLang());
      const schoolTerm = getCultureTerm(state.kingdomId, 'school', getLang());
      const taxTerm = getCultureTerm(state.kingdomId, 'tax', getLang());
      const rows = [
        [t('name'), c.name],
        [t('gameModeLabel'), t(`modes.${modeId}.title`)],
        [t('titleLabel'), titleText],
        [t('birthRarityLabel'), t('birthRarityVal', {
          pct: bs.combinedPct,
          kingdom: t(`kingdoms.${state.kingdomId}`),
          tier: t(`wealthTiers.${state.family.wealthTier}`)
        })],
        [t('alliancesLabel'), String(c.alliances || 0)],
        [t('lifeStage'), t(`stages.${getLifeStage(c.age).id}`)],
        [t('kingdom'), t(`kingdoms.${state.kingdomId}`)],
        [t('region'), state.region],
        [t('profession'), professionText],
        [t('familyWealth'), t(`wealthTiers.${state.family.wealthTier}`)],
        [t('season'), `${t(`seasons.${state.seasonId}`)} (${schoolTerm} • ${templeTerm} • ${taxTerm})`],
        [t('traits'), traitText]
      ];

      this.el.characterDetails.innerHTML = '';
      for (const [label, value] of rows) {
        const row = document.createElement('div');
        row.className = 'ledger-row';

        const k = document.createElement('span');
        k.className = 'ledger-key';
        k.textContent = label;

        const v = document.createElement('span');
        v.className = 'ledger-val';
        v.textContent = value;

        row.append(k, v);
        this.el.characterDetails.appendChild(row);
      }
    }

    renderDock(state, clock) {
      const activeEvent = state.activeEventId ? getEventById(state.activeEventId) : null;

      if (!state.alive) {
        this.el.activeEventBox.hidden = true;
        this.el.turnControls.hidden = true;
        return;
      }

      if (activeEvent) {
        this.el.activeEventBox.hidden = false;
        this.el.turnControls.hidden = true;

        this.el.activeEventIcon.textContent = activeEvent.icon || '📜';
        this.el.activeEventTag.textContent = pickText(activeEvent.tag);
        this.el.activeEventTitle.textContent = pickText(activeEvent.title);
        this.el.activeEventDesc.textContent = pickText(activeEvent.description);

        const fragment = document.createDocumentFragment();
        for (const choice of activeEvent.choices) {
          if (choice.requiresTrait && !state.character.traits.includes(choice.requiresTrait)) {
            continue;
          }
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = `btn-choice${choice.requiresTrait ? ' trait-choice' : ''}`;
          const canChoose = choice.canChoose ? choice.canChoose(state) : true;
          btn.disabled = !canChoose;

          const label = document.createElement('span');
          label.className = 'choice-label';
          const traitPrefix = choice.requiresTrait
            ? `${t('traitBonusTag', { trait: t(`traitsMap.${choice.requiresTrait}`) })} `
            : '';
          label.textContent = `${traitPrefix}${pickText(choice.label)}`;

          const hint = document.createElement('span');
          hint.className = 'choice-hint';
          hint.textContent = pickText(choice.hint);

          btn.append(label, hint);
          btn.addEventListener('click', () => this.handlers.onChoice(activeEvent.id, choice.id));
          fragment.appendChild(btn);
        }

        this.el.choiceButtons.innerHTML = '';
        this.el.choiceButtons.appendChild(fragment);
      } else {
        this.el.activeEventBox.hidden = true;
        this.el.turnControls.hidden = false;
        this.renderClock(state, clock);
      }
    }

    renderDeathModal(state) {
      if (state.alive) {
        this.el.deathModal.hidden = true;
        this.deathModalStep = 'card';
        return;
      }

      const c = state.character;
      const survivingHeirs = state.family.children.filter((ch) => ch.alive);
      const highestTitle = getTitleLabel(c.highestTitleId || c.titleId, c.gender, getLang(), state.kingdomId);
      const birthClassLabel = t(`wealthTiers.${c.birthClass || state.family.wealthTier}`);
      const finalClassLabel = t(`wealthTiers.${c.socialClass}`);
      const kingdomLabel = t(`kingdoms.${state.kingdomId}`);

      this.el.deathModal.hidden = false;
      this.el.deathEyebrow.textContent = t('memorialEyebrow');
      this.el.deathTitle.textContent = `${c.name} (${highestTitle})`;
      this.el.deathCause.textContent = state.causeOfDeath
        ? pickText(state.causeOfDeath)
        : t('deathDefault');

      this.el.deathSummary.innerHTML = '';

      if (this.deathModalStep === 'heirs' && survivingHeirs.length > 0) {
        const heading = document.createElement('p');
        heading.className = 'heir-heading';
        heading.textContent = t('chooseHeirTitle');
        this.el.deathSummary.appendChild(heading);

        const list = document.createElement('div');
        list.className = 'heir-list';
        const inheritedGold = gameStore.getInheritedGold();

        for (const heir of survivingHeirs) {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'btn-heir';

          const nameSpan = document.createElement('span');
          nameSpan.className = 'btn-heir-name';
          nameSpan.textContent = `👑 ${t('continueAsHeir', { name: heir.name })}`;

          const metaSpan = document.createElement('span');
          metaSpan.className = 'btn-heir-meta';
          metaSpan.textContent = t('heirMeta', {
            age: heir.age,
            gender: heir.gender === 'M' ? t('genderM') : t('genderF'),
            gold: inheritedGold
          });

          btn.append(nameSpan, metaSpan);
          btn.addEventListener('click', () => {
            this.deathModalStep = 'card';
            this.handlers.onSelectHeir(heir.id);
          });
          list.appendChild(btn);
        }

        this.el.deathSummary.appendChild(list);
        this.el.btnContinueHeir.hidden = false;
        this.el.btnContinueHeir.textContent = `← ${t('backToCardBtn')}`;
        return;
      }

      // Life Chronicle Card view
      const summaryRows = [
        [t('highestTitleLabel'), highestTitle],
        [t('kingdom'), kingdomLabel],
        [t('finalAge'), t('yearsSuffix', { n: c.age })],
        [t('classJourneyLabel'), `${birthClassLabel} → ${finalClassLabel}`],
        [t('peakWealth'), t('goldSuffix', { n: state.dynasty.peakGold })],
        [t('estatesCountLabel'), String((state.estates || []).length)],
        [t('generationLabel'), `#${state.dynasty.generation}`],
        [t('traits'), c.traits.length > 0 ? c.traits.map((tr) => t(`traitsMap.${tr}`)).join(', ') : t('noneYet')]
      ];

      for (const [label, value] of summaryRows) {
        const row = document.createElement('div');
        row.className = 'ledger-row';

        const k = document.createElement('span');
        k.className = 'ledger-key';
        k.textContent = label;

        const v = document.createElement('span');
        v.className = 'ledger-val';
        v.textContent = value;

        row.append(k, v);
        this.el.deathSummary.appendChild(row);
      }

      const highlights = [
        t('highlightBorn', { kingdom: kingdomLabel, tier: birthClassLabel })
      ];
      if (state.family.children.length > 0) {
        highlights.push(t('highlightChildren', { n: state.family.children.length }));
      }
      if ((state.estates || []).length > 0) {
        highlights.push(t('highlightEstates', { n: state.estates.length }));
      }
      if (((state.dynasty && state.dynasty.heirlooms) || []).length > 0) {
        highlights.push(t('highlightHeirlooms', { n: state.dynasty.heirlooms.length }));
      }
      if (highlights.length < 3) {
        highlights.push(t('highlightFame', { fame: c.fame }));
      }

      const hlBox = document.createElement('div');
      hlBox.className = 'death-highlights';
      const hlTitle = document.createElement('p');
      hlTitle.className = 'heir-heading';
      hlTitle.textContent = `📜 ${t('highlightsLabel')}`;
      const ul = document.createElement('ul');
      for (const item of highlights.slice(0, 3)) {
        const li = document.createElement('li');
        li.textContent = `• ${item}`;
        ul.appendChild(li);
      }
      hlBox.append(hlTitle, ul);
      this.el.deathSummary.appendChild(hlBox);

      if (survivingHeirs.length > 0) {
        this.el.btnContinueHeir.hidden = false;
        this.el.btnContinueHeir.textContent = `👑 ${t('continueHeirBtn')}`;
      } else {
        this.el.btnContinueHeir.hidden = true;
      }
    }

    scrollLogToBottom() {
      requestAnimationFrame(() => {
        if (this.el.mainStage) {
          this.el.mainStage.scrollTop = this.el.mainStage.scrollHeight;
        }
      });
    }
  }

  App.ui = { GameUI };
})(window.AshAndCrown = window.AshAndCrown || {});
