(function (App) {
  const PERSONALITY_TRAITS = {
    Generous: { id: 'Generous', icon: '🤝', label: { tr: 'Cömert', en: 'Generous' } },
    Ruthless: { id: 'Ruthless', icon: '🗡️', label: { tr: 'Acımasız', en: 'Ruthless' } },
    Cunning: { id: 'Cunning', icon: '🦊', label: { tr: 'Kurnaz', en: 'Cunning' } },
    Pious: { id: 'Pious', icon: '⛪', label: { tr: 'Dindar', en: 'Pious' } },
    Brave: { id: 'Brave', icon: '🦁', label: { tr: 'Cesur', en: 'Brave' } },
    Greedy: { id: 'Greedy', icon: '💰', label: { tr: 'Açgözlü', en: 'Greedy' } }
  };

  const PERSONALITY_TRAIT_IDS = Object.keys(PERSONALITY_TRAITS);
  const MAX_PERSONALITY_TRAITS = 3;

  const HEIRLOOMS = [
    {
      id: 'ancestral_sword',
      icon: '⚔️',
      commissionable: true,
      cost: 140,
      minFame: 20,
      title: { tr: 'Ata Kılıcı', en: 'Ancestral Sword' },
      bonusText: { tr: 'Yılda +1 Savaşçılık & savaşlarda zafer avantajı', en: '+1 yearly Combat & stronger war odds' }
    },
    {
      id: 'signet_ring',
      icon: '💍',
      commissionable: true,
      cost: 160,
      minFame: 25,
      title: { tr: 'Hane Mühür Yüzüğü', en: 'House Signet Ring' },
      bonusText: { tr: 'Yılda +2 Şöhret & +2 Saray Lütfu', en: '+2 yearly Fame & +2 Royal Favor' }
    },
    {
      id: 'healers_amulet',
      icon: '🧿',
      commissionable: true,
      cost: 130,
      minFame: 15,
      title: { tr: 'Şifacı Tılsımı', en: 'Healer’s Amulet' },
      bonusText: { tr: 'Yılda +3 Sağlık & salgınlara karşı direnç', en: '+3 yearly Health & plague resistance' }
    },
    {
      id: 'merchant_ledger',
      icon: '📒',
      commissionable: true,
      cost: 150,
      minFame: 20,
      title: { tr: 'Yaldızlı Tüccar Defteri', en: 'Gilded Merchant Ledger' },
      bonusText: { tr: 'Maaş ve mülk gelirlerine +%15 kalıcı bonus', en: '+15% passive bonus to wages & estate income' }
    },
    {
      id: 'war_banner',
      icon: '🚩',
      commissionable: false,
      cost: 0,
      minFame: 0,
      title: { tr: 'Ele Geçirilen Savaş Sancağı', en: 'Captured War Banner' },
      bonusText: { tr: 'Nadir savaş ganimeti • Yılda +3 Şöhret', en: 'Rare war relic • +3 yearly Fame' }
    }
  ];

  const WORLD_CRISES = [
    {
      id: 'famine',
      icon: '🌾',
      tone: 'bad',
      title: { tr: 'Büyük Kıtlık', en: 'Great Famine' },
      effectText: { tr: 'Geçim masrafı yüksek, gıda fiyatları arttı', en: 'Living costs spiked, food prices soared' }
    },
    {
      id: 'plague',
      icon: '☠️',
      tone: 'bad',
      title: { tr: 'Kara Veba Salgını', en: 'Black Plague' },
      effectText: { tr: 'Yüksek hastalık riski, ticaret ve gelirler düştü', en: 'High plague risk, wages & trade reduced' }
    },
    {
      id: 'harsh_winter',
      icon: '❄️',
      tone: 'bad',
      title: { tr: 'Dondurucu Kış', en: 'Endless Winter' },
      effectText: { tr: 'Artan geçim gideri, soğuk ve yapı aşınması', en: 'Higher upkeep, harsh cold & estate wear' }
    },
    {
      id: 'golden_age',
      icon: '✨',
      tone: 'good',
      title: { tr: 'Altın Çağ', en: 'Golden Age' },
      effectText: { tr: 'Maaşlar ve ticaret kârları +%25 arttı', en: 'Wages & trade profits boosted by +25%' }
    }
  ];

  function getHeirloomById(id) {
    return HEIRLOOMS.find((h) => h.id === id) || null;
  }

  function getCrisisById(id) {
    return WORLD_CRISES.find((c) => c.id === id) || null;
  }

  function getTraitBadge(traitId, lang) {
    const def = PERSONALITY_TRAITS[traitId];
    if (!def) return null;
    return `${def.icon} ${def.label[lang] || def.label.tr}`;
  }

  App.world = {
    PERSONALITY_TRAITS,
    PERSONALITY_TRAIT_IDS,
    MAX_PERSONALITY_TRAITS,
    HEIRLOOMS,
    WORLD_CRISES,
    getHeirloomById,
    getCrisisById,
    getTraitBadge
  };
})(window.AshAndCrown = window.AshAndCrown || {});
