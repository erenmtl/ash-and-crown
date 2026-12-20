(function (App) {
  const BASE_TAX_BY_RANK = {
    2: 26,  // Baron
    3: 56,  // Count
    4: 112, // Duke
    5: 220  // King / Queen
  };

  const TAX_RATES = [
    { id: 'low', multiplier: 0.7, unrestDelta: -5, label: { tr: 'Düşük', en: 'Low' } },
    { id: 'medium', multiplier: 1.0, unrestDelta: 1, label: { tr: 'Orta', en: 'Medium' } },
    { id: 'high', multiplier: 1.45, unrestDelta: 9, label: { tr: 'Yüksek', en: 'High' } }
  ];

  const GARRISON_LEVELS = [
    { id: 'small', upkeep: 10, unrestDelta: -1, warBonus: 5, label: { tr: 'Küçük', en: 'Small' } },
    { id: 'medium', upkeep: 28, unrestDelta: -4, warBonus: 14, label: { tr: 'Orta', en: 'Medium' } },
    { id: 'large', upkeep: 60, unrestDelta: -8, warBonus: 26, label: { tr: 'Büyük', en: 'Large' } }
  ];

  const DECREES = [
    {
      id: 'hold_tournament',
      icon: '🏇',
      minRank: 2,
      cost: 45,
      cooldown: 3,
      title: { tr: 'Turnuva Düzenle', en: 'Hold Tournament' },
      description: {
        tr: 'Halkı eğlendirip huzursuzluğu azaltır; Şöhret ve Saray Lütfu kazandırır.',
        en: 'Entertain the realm to lower unrest and boost Fame & Royal Favor.'
      },
      execute: () => ({
        text: {
          tr: 'Görkemli turnuvan diyarın dört bir yanında coşkuyla karşılandı.',
          en: 'Your grand tournament delights the populace and wins praise at court.'
        },
        unrestDelta: -14,
        effects: { gold: -45, fame: 10, royalFavor: 6, happiness: 8 },
        tone: 'fame'
      })
    },
    {
      id: 'repair_roads',
      icon: '🛣️',
      minRank: 2,
      cost: 35,
      cooldown: 3,
      title: { tr: 'Yolları Onar', en: 'Repair Roads' },
      description: {
        tr: 'Ticareti canlandırır, huzursuzluğu düşürür ve İdare becerisi kazandırır.',
        en: 'Boosts trade, eases unrest, and improves Stewardship.'
      },
      execute: () => ({
        text: {
          tr: 'Onarılan taş yollar kervanları hızlandırdı; tüccarlar vergilerini memnuniyetle ödedi.',
          en: 'Repaired stone roads speed caravans across your fief; merchants cheer your rule.'
        },
        unrestDelta: -8,
        effects: { gold: -35, fame: 5, skills: { stewardship: 4 } },
        tone: 'good'
      })
    },
    {
      id: 'crackdown_bandits',
      icon: '⚔️',
      minRank: 3,
      cost: 40,
      cooldown: 3,
      title: { tr: 'Haydutlara Baskın', en: 'Crack Down on Bandits' },
      description: {
        tr: 'Kont+ fermanı: Kırsalı haydutlardan temizler, huzursuzluğu ciddi oranda düşürür.',
        en: 'Count+ decree: Clears brigands from the shire and sharply reduces unrest.'
      },
      execute: () => ({
        text: {
          tr: 'Garnizonun ormandaki haydut inlerini dağıttı; köylerde güven yeniden sağlandı.',
          en: 'Your garrison clears out forest brigands, restoring peace to the villages.'
        },
        unrestDelta: -16,
        effects: { gold: -40, fame: 8, royalFavor: 6, skills: { combat: 3 } },
        tone: 'good'
      })
    },
    {
      id: 'enforce_faith',
      icon: '⛪',
      minRank: 4,
      cost: 50,
      cooldown: 4,
      title: { tr: 'İnancı Pekiştir', en: 'Enforce Faith' },
      description: {
        tr: 'Dük+ fermanı: Kiliseleri destekleyerek yüksek Saray Lütfu ve huzur sağlar.',
        en: 'Duke+ decree: Patronize churches for high Royal Favor and calm.'
      },
      execute: () => ({
        text: {
          tr: 'Ruhban sınıfı fermanını kutsadı; sarayda ve halk arasında saygınlığın arttı.',
          en: 'The clergy bless your decree, elevating your standing across court and parish.'
        },
        unrestDelta: -12,
        effects: { gold: -50, royalFavor: 12, fame: 8, happiness: 6 },
        tone: 'fame'
      })
    }
  ];

  function canGovernRealm(state) {
    return App.nobility.getTitleById(state.character.titleId).rank >= 2;
  }

  function getTaxRateDef(id) {
    return TAX_RATES.find((r) => r.id === id) || TAX_RATES[1];
  }

  function getGarrisonDef(id) {
    return GARRISON_LEVELS.find((g) => g.id === id) || GARRISON_LEVELS[0];
  }

  function getDecreeById(id) {
    return DECREES.find((d) => d.id === id) || null;
  }

  function getRealmFinanceSummary(state) {
    const rank = App.nobility.getTitleById(state.character.titleId).rank;
    const baseTax = BASE_TAX_BY_RANK[rank] || 0;
    const taxDef = getTaxRateDef(state.realm.taxRate);
    const garDef = getGarrisonDef(state.realm.garrison);
    const taxIncome = Math.round(baseTax * taxDef.multiplier);
    const upkeep = garDef.upkeep;
    return {
      taxIncome,
      upkeep,
      net: taxIncome - upkeep,
      unrestDelta: taxDef.unrestDelta + garDef.unrestDelta
    };
  }

  App.governance = {
    TAX_RATES,
    GARRISON_LEVELS,
    DECREES,
    canGovernRealm,
    getTaxRateDef,
    getGarrisonDef,
    getDecreeById,
    getRealmFinanceSummary
  };
})(window.AshAndCrown = window.AshAndCrown || {});
