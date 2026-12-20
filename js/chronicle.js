(function (App) {
  const ACH_STORAGE_KEY = 'ash_and_crown_achievements_v1';

  const ACHIEVEMENTS = [
    {
      id: 'first_gold',
      icon: '🪙',
      title: { tr: 'İlk Servet', en: 'First Gold' },
      description: { tr: '50 altın biriktir.', en: 'Accumulate 50 gold.' },
      check: (state) => state.character.gold >= 50 || state.dynasty.peakGold >= 50
    },
    {
      id: 'master_artisan',
      icon: '⚒️',
      title: { tr: 'Usta Zanaatkâr', en: 'Master Artisan' },
      description: { tr: 'Usta Zanaatkâr mesleğine ulaş.', en: 'Become a Master Artisan.' },
      check: (state) => state.character.professionId === 'master_artisan'
    },
    {
      id: 'landowner',
      icon: '🌾',
      title: { tr: 'Toprak Sahibi', en: 'Landowner' },
      description: { tr: 'İlk mülkünü satın al.', en: 'Purchase your first property.' },
      check: (state) => (state.estates || []).length >= 1
    },
    {
      id: 'grand_estate',
      icon: '🏰',
      title: { tr: 'Hisar Beyi', en: 'Lord of the Keep' },
      description: { tr: 'Bir Malikâne veya Kale sahibi ol.', en: 'Own a Manor or Castle.' },
      check: (state) => (state.estates || []).some((p) => p.typeId === 'manor' || p.typeId === 'castle')
    },
    {
      id: 'noble_blood',
      icon: '🛡️',
      title: { tr: 'Soylu Kan', en: 'Noble Blood' },
      description: { tr: 'Baron veya daha yüksek bir unvan kazan.', en: 'Reach the title of Baron or higher.' },
      check: (state) => {
        const rank = App.nobility.getTitleById(state.character.titleId).rank;
        return rank >= 2;
      }
    },
    {
      id: 'war_hero',
      icon: '⚔️',
      title: { tr: 'Savaş Kahramanı', en: 'War Hero' },
      description: { tr: 'Savaşta Gazi özelliğini kazan.', en: 'Earn the Veteran trait in battle.' },
      check: (state) => state.character.traits.includes('Veteran')
    },
    {
      id: 'monarch_crown',
      icon: '👑',
      title: { tr: 'Taçlı Hükümdar', en: 'Crowned Sovereign' },
      description: { tr: 'Kral veya Kraliçe olarak tahta çık.', en: 'Claim the throne as King or Queen.' },
      check: (state) => state.character.titleId === 'monarch'
    },
    {
      id: 'century_dynasty',
      icon: '📜',
      title: { tr: 'Yüzyıllık Hanedan', en: 'Century Dynasty' },
      description: { tr: 'Hanedanında toplam 100 yılı aş veya 3. nesle ulaş.', en: 'Surpass 100 total dynasty years or reach Generation 3.' },
      check: (state) => (state.dynasty.totalYears || 0) >= 100 || (state.dynasty.generation || 1) >= 3
    },
    {
      id: 'hardcore_climber',
      icon: '🔥',
      title: { tr: 'Çamurdan Şövalyeliğe', en: 'From Mud to Knighthood' },
      description: { tr: 'Zorlu Köylü modunda Şövalye veya üstü unvana ulaş.', en: 'Reach Knight or higher in Hardcore Peasant mode.' },
      check: (state) => state.gameMode === 'hardcore_peasant'
        && App.nobility.getTitleById(state.character.titleId).rank >= 1
    },
    {
      id: 'exile_reclaimed',
      icon: '🦅',
      title: { tr: 'Geri Alınan Soy', en: 'Reclaimed Birthright' },
      description: { tr: 'Sürgün Soylu senaryosunda Baron veya üstü unvan kazan.', en: 'Reclaim Baron title or higher in the Exiled Noble scenario.' },
      check: (state) => state.gameMode === 'exiled_noble'
        && App.nobility.getTitleById(state.character.titleId).rank >= 2
    }
  ];

  function loadUnlockedIds() {
    try {
      const raw = localStorage.getItem(ACH_STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function saveUnlockedIds(ids) {
    try {
      localStorage.setItem(ACH_STORAGE_KEY, JSON.stringify(ids));
    } catch {
      // Ignore storage errors.
    }
  }

  function evaluateAchievements(state) {
    const unlocked = new Set(loadUnlockedIds());
    const newlyUnlocked = [];

    for (const ach of ACHIEVEMENTS) {
      if (unlocked.has(ach.id)) continue;
      if (ach.check(state)) {
        unlocked.add(ach.id);
        newlyUnlocked.push(ach);
      }
    }

    if (newlyUnlocked.length > 0) {
      saveUnlockedIds(Array.from(unlocked));
    }

    return {
      unlockedIds: Array.from(unlocked),
      newlyUnlocked
    };
  }

  App.chronicle = {
    ACHIEVEMENTS,
    loadUnlockedIds,
    evaluateAchievements
  };
})(window.AshAndCrown = window.AshAndCrown || {});
