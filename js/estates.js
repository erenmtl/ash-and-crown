(function (App) {
  const PROPERTIES = [
    {
      id: 'field',
      icon: '🌾',
      title: { tr: 'Küçük Tarla', en: 'Small Plot / Field' },
      description: {
        tr: 'Tahıl ve sebze ekilen verimli bir dönüm toprak.',
        en: 'A fertile plot of arable land yielding grain and produce.'
      },
      cost: 25,
      baseIncome: 8,
      upkeep: 2,
      requirementsText: { tr: 'Gereksinim yok', en: 'No requirements' },
      canBuy: () => true
    },
    {
      id: 'cottage',
      icon: '🛖',
      title: { tr: 'Köylü Kulübesi', en: 'Peasant Cottage' },
      description: {
        tr: 'Kiraya verilebilen saz damlı taş kulübe.',
        en: 'A thatched stone cottage that can be leased to local tenants.'
      },
      cost: 55,
      baseIncome: 16,
      upkeep: 4,
      requirementsText: { tr: 'Gereksinim yok', en: 'No requirements' },
      canBuy: () => true
    },
    {
      id: 'tavern',
      icon: '🍺',
      title: { tr: 'Han / Dükkân', en: 'Tavern / Shop' },
      description: {
        tr: 'Yolcuların ve kasabalıların uğradığı işlek bir işletme.',
        en: 'A bustling establishment drawing travelers and townsfolk.'
      },
      cost: 85,
      baseIncome: 26,
      upkeep: 7,
      requirementsText: { tr: 'Şöhret 5+ veya Tüccar/Soylu', en: 'Fame 5+ or Merchant/Noble' },
      canBuy: (state) => state.character.fame >= 5
        || state.family.wealthTier === 'Merchant'
        || state.family.wealthTier === 'Noble'
    },
    {
      id: 'mill',
      icon: '⚙️',
      title: { tr: 'Su Değirmeni', en: 'Watermill' },
      description: {
        tr: 'Bölgedeki tüm çiftçilerin un öğüttüğü kârlı bir değirmen.',
        en: 'A lucrative mill grinding flour for every farmer in the shire.'
      },
      cost: 210,
      baseIncome: 58,
      upkeep: 14,
      requirementsText: { tr: 'Şöhret 20+ veya Zanaatkâr+', en: 'Fame 20+ or Artisan+' },
      canBuy: (state) => state.character.fame >= 20
        || ['Artisan', 'Merchant', 'Noble'].includes(state.family.wealthTier)
    },
    {
      id: 'manor',
      icon: '🏛️',
      title: { tr: 'Malikâne', en: 'Manor Estate' },
      description: {
        tr: 'Geniş araziler, hizmetkârlar ve düzenli kiralar sunan soylu konağı.',
        en: 'A noble estate with tenant lands, retainers, and steady rents.'
      },
      cost: 420,
      baseIncome: 115,
      upkeep: 28,
      requirementsText: { tr: 'Şöhret 35+ veya Soylu / Şövalye', en: 'Fame 35+ or Noble / Knight' },
      canBuy: (state) => state.character.fame >= 35
        || state.family.wealthTier === 'Noble'
        || App.nobility.getTitleById(state.character.titleId).rank >= 1
        || ['knight_captain', 'bishop_chancellor', 'merchant_prince', 'guildmaster'].includes(state.character.professionId)
    },
    {
      id: 'castle',
      icon: '🏰',
      title: { tr: 'Kale / Hisar', en: 'Castle / Keep' },
      description: {
        tr: 'Bölgeye hükmeden surlu taş kale; muazzam gelir ve prestij sağlar.',
        en: 'A fortified stone keep commanding the shire with vast taxes and prestige.'
      },
      cost: 900,
      baseIncome: 240,
      upkeep: 65,
      requirementsText: { tr: 'Şöhret 65+ veya Soylu / Kraliyet Danışmanı', en: 'Fame 65+ or Noble / Royal Advisor' },
      canBuy: (state) => state.character.fame >= 65
        || state.family.wealthTier === 'Noble'
        || App.nobility.getTitleById(state.character.titleId).rank >= 2
        || ['bishop_chancellor', 'merchant_prince'].includes(state.character.professionId)
    }
  ];

  function getPropertyDef(typeId) {
    return PROPERTIES.find((p) => p.id === typeId) || null;
  }

  function getEffectiveIncome(prop) {
    const def = getPropertyDef(prop.typeId);
    if (!def) return 0;
    const condFactor = 0.3 + 0.7 * (Math.max(0, Math.min(100, prop.condition)) / 100);
    return Math.round(def.baseIncome * condFactor);
  }

  function getNetYearlyIncome(prop) {
    const def = getPropertyDef(prop.typeId);
    if (!def) return 0;
    return getEffectiveIncome(prop) - def.upkeep;
  }

  function getRepairCost(prop) {
    const def = getPropertyDef(prop.typeId);
    if (!def || prop.condition >= 100) return 0;
    const missing = (100 - prop.condition) / 100;
    return Math.max(4, Math.ceil(def.cost * 0.35 * missing));
  }

  function getSellValue(prop) {
    const def = getPropertyDef(prop.typeId);
    if (!def) return 0;
    const condFactor = 0.45 + 0.4 * (Math.max(0, Math.min(100, prop.condition)) / 100);
    return Math.max(5, Math.round(def.cost * condFactor));
  }

  App.estates = {
    PROPERTIES,
    getPropertyDef,
    getEffectiveIncome,
    getNetYearlyIncome,
    getRepairCost,
    getSellValue
  };
})(window.AshAndCrown = window.AshAndCrown || {});
