(function (App) {
  const TITLES = [
    {
      id: 'commoner',
      rank: 0,
      icon: '🌾',
      labelM: { tr: 'Halktan', en: 'Commoner' },
      labelF: { tr: 'Halktan', en: 'Commoner' },
      petitionCost: 0,
      requirementsText: { tr: 'Başlangıç unvanı', en: 'Starting title' },
      canPetition: () => false
    },
    {
      id: 'knight',
      rank: 1,
      icon: '⚔️',
      labelM: { tr: 'Şövalye', en: 'Knight' },
      labelF: { tr: 'Leydi Şövalye', en: 'Dame' },
      petitionCost: 180,
      requirementsText: {
        tr: '20+ Yaş, 3+ yıl meslek, Şöhret 35+, Lütuf 30+, Savaş/İdare 25+, 180g',
        en: 'Age 20+, 3+ yrs work, Fame 35+, Favor 30+, Combat/Steward 25+, 180g'
      },
      canPetition: (state) => {
        const c = state.character;
        const exp = (c.career && c.career.totalYearsWorked) || 0;
        return c.age >= 20
          && exp >= 3
          && c.fame >= 35
          && c.royalFavor >= 30
          && (c.skills.combat >= 25 || c.skills.stewardship >= 25)
          && c.gold >= 180;
      }
    },
    {
      id: 'baron',
      rank: 2,
      icon: '🛡️',
      labelM: { tr: 'Baron', en: 'Baron' },
      labelF: { tr: 'Barones', en: 'Baroness' },
      petitionCost: 450,
      requirementsText: {
        tr: '25+ Yaş, 5+ yıl meslek, Şöhret 55+, Lütuf 50+, 2+ Mülk, 450g',
        en: 'Age 25+, 5+ yrs work, Fame 55+, Favor 50+, 2+ Estates, 450g'
      },
      canPetition: (state) => {
        const c = state.character;
        const exp = (c.career && c.career.totalYearsWorked) || 0;
        return c.age >= 25
          && exp >= 5
          && c.fame >= 55
          && c.royalFavor >= 50
          && (state.estates || []).length >= 2
          && c.gold >= 450;
      }
    },
    {
      id: 'count',
      rank: 3,
      icon: '⚜️',
      labelM: { tr: 'Kont', en: 'Count' },
      labelF: { tr: 'Kontes', en: 'Countess' },
      petitionCost: 950,
      requirementsText: {
        tr: '30+ Yaş, 8+ yıl meslek, Şöhret 72+, Lütuf 68+, Malikâne/Kale, 950g',
        en: 'Age 30+, 8+ yrs work, Fame 72+, Favor 68+, Manor/Castle, 950g'
      },
      canPetition: (state) => {
        const c = state.character;
        const exp = (c.career && c.career.totalYearsWorked) || 0;
        const hasGrand = (state.estates || []).some((p) => p.typeId === 'manor' || p.typeId === 'castle');
        return c.age >= 30
          && exp >= 8
          && c.fame >= 72
          && c.royalFavor >= 68
          && hasGrand
          && c.gold >= 950;
      }
    },
    {
      id: 'duke',
      rank: 4,
      icon: '🦅',
      labelM: { tr: 'Dük', en: 'Duke' },
      labelF: { tr: 'Düşes', en: 'Duchess' },
      petitionCost: 2000,
      requirementsText: {
        tr: '36+ Yaş, 12+ yıl meslek, Şöhret 86+, Lütuf 82+, Kale & 2+ Mülk, 2000g',
        en: 'Age 36+, 12+ yrs work, Fame 86+, Favor 82+, Castle & 2+ Estates, 2000g'
      },
      canPetition: (state) => {
        const c = state.character;
        const exp = (c.career && c.career.totalYearsWorked) || 0;
        const hasCastle = (state.estates || []).some((p) => p.typeId === 'castle');
        return c.age >= 36
          && exp >= 12
          && c.fame >= 86
          && c.royalFavor >= 82
          && hasCastle
          && (state.estates || []).length >= 2
          && c.gold >= 2000;
      }
    },
    {
      id: 'monarch',
      rank: 5,
      icon: '👑',
      labelM: { tr: 'Kral', en: 'King' },
      labelF: { tr: 'Kraliçe', en: 'Queen' },
      petitionCost: 4500,
      requirementsText: {
        tr: '40+ Yaş, 15+ yıl, Şöhret 96+, Lütuf 92+, Kale, 4500g (veya Darbe)',
        en: 'Age 40+, 15+ yrs, Fame 96+, Favor 92+, Castle, 4500g (or Coup)'
      },
      canPetition: (state) => {
        const c = state.character;
        const exp = (c.career && c.career.totalYearsWorked) || 0;
        const hasCastle = (state.estates || []).some((p) => p.typeId === 'castle');
        return c.age >= 40
          && exp >= 15
          && c.fame >= 96
          && c.royalFavor >= 92
          && hasCastle
          && c.gold >= 4500;
      }
    }
  ];

  const CULTURE_BY_KINGDOM = {
    rum_anatolia: 'turkic_islamic',
    mamluk: 'turkic_islamic',
    ilkhanate: 'turkic_islamic',
    delhi: 'turkic_islamic',
    golden_horde: 'steppe',
    china: 'east_asian',
    byzantine: 'orthodox',
    rus: 'orthodox',
    hre: 'european',
    france: 'european',
    italy: 'european',
    castile: 'european',
    england: 'european'
  };

  const CULTURE_TITLES = {
    turkic_islamic: {
      commoner: { m: { tr: 'Halktan / Reaya', en: 'Commoner' }, f: { tr: 'Halktan / Reaya', en: 'Commoner' } },
      knight: { m: { tr: 'Yiğit / Sipahi', en: 'Sipahi / Ghazi' }, f: { tr: 'Hatun / Sipahi', en: 'Khatun' } },
      baron: { m: { tr: 'Subaşı', en: 'Subashi' }, f: { tr: 'Subaşı Hatun', en: 'Lady Subashi' } },
      count: { m: { tr: 'Bey', en: 'Bey' }, f: { tr: 'Begüm', en: 'Begum' } },
      duke: { m: { tr: 'Atabeg / Vezir', en: 'Atabeg / Vizier' }, f: { tr: 'Valide / Vezire', en: 'Grand Begum' } },
      monarch: { m: { tr: 'Sultan', en: 'Sultan' }, f: { tr: 'Sultan Hatun', en: 'Sultana' } }
    },
    steppe: {
      commoner: { m: { tr: 'Bozkır Göçeri', en: 'Steppe Nomad' }, f: { tr: 'Bozkır Göçeri', en: 'Steppe Nomad' } },
      knight: { m: { tr: 'Bahadır', en: 'Baghatur' }, f: { tr: 'Alp Hatun', en: 'Steppe Rider' } },
      baron: { m: { tr: 'Yüzbaşı / Noyan', en: 'Noyan' }, f: { tr: 'Noyan Hatun', en: 'Lady Noyan' } },
      count: { m: { tr: 'Tümen Beyi', en: 'Bey' }, f: { tr: 'Hatun', en: 'Khatun' } },
      duke: { m: { tr: 'Ulus Beyi / Atabeg', en: 'Atabeg / Emir' }, f: { tr: 'Ulu Hatun', en: 'Grand Khatun' } },
      monarch: { m: { tr: 'Han', en: 'Khan' }, f: { tr: 'Hanım Sultan', en: 'Khatun' } }
    },
    east_asian: {
      commoner: { m: { tr: 'Halktan', en: 'Commoner' }, f: { tr: 'Halktan', en: 'Commoner' } },
      knight: { m: { tr: 'Şi / Memur', en: 'Scholar-Gentleman' }, f: { tr: 'Soylu Hanım', en: 'Lady' } },
      baron: { m: { tr: 'Kaymakam', en: 'Magistrate' }, f: { tr: 'Leydi', en: 'Lady Magistrate' } },
      count: { m: { tr: 'Eyalet Valisi', en: 'Prefect' }, f: { tr: 'Vali Hanım', en: 'Lady Prefect' } },
      duke: { m: { tr: 'Büyük Dük / Vang', en: 'Grand Duke / Wang' }, f: { tr: 'Büyük Düşes', en: 'Grand Duchess' } },
      monarch: { m: { tr: 'İmparator', en: 'Emperor' }, f: { tr: 'İmparatoriçe', en: 'Empress' } }
    },
    orthodox: {
      commoner: { m: { tr: 'Halktan', en: 'Commoner' }, f: { tr: 'Halktan', en: 'Commoner' } },
      knight: { m: { tr: 'Boyar / Pronoiar', en: 'Boyar / Pronoiar' }, f: { tr: 'Boyarina', en: 'Lady Boyar' } },
      baron: { m: { tr: 'Knez / Strategos', en: 'Knyaz / Strategos' }, f: { tr: 'Knyaginya', en: 'Lady Knyaz' } },
      count: { m: { tr: 'Despot / Kont', en: 'Despot / Count' }, f: { tr: 'Despina', en: 'Countess' } },
      duke: { m: { tr: 'Büyük Knez', en: 'Grand Prince' }, f: { tr: 'Büyük Prenses', en: 'Grand Princess' } },
      monarch: { m: { tr: 'Basileus / Çar', en: 'Basileus / Tsar' }, f: { tr: 'Basilissa / Çariçe', en: 'Basilissa / Tsaritsa' } }
    }
  };

  const CULTURE_TERMS = {
    turkic_islamic: {
      school: { tr: 'Medrese', en: 'Madrasa' },
      temple: { tr: 'Cami', en: 'Mosque' },
      tax: { tr: 'Zekât & Öşür', en: 'Zakat & Tithe' },
      judge: { tr: 'Kadı', en: 'Cadi' }
    },
    steppe: {
      school: { tr: 'Medrese / Kurultay', en: 'Madrasa / Kurultai' },
      temple: { tr: 'Cami / Otağ', en: 'Mosque / Shrine' },
      tax: { tr: 'Tribute & Zekât', en: 'Tribute & Zakat' },
      judge: { tr: 'Yarguç / Kadı', en: 'Yarguchi / Cadi' }
    },
    east_asian: {
      school: { tr: 'İmparatorluk Akademisi', en: 'Imperial Academy' },
      temple: { tr: 'Tapınak', en: 'Temple' },
      tax: { tr: 'İmparatorluk Vergisi', en: 'Imperial Tax' },
      judge: { tr: 'Yargıç', en: 'Magistrate' }
    },
    orthodox: {
      school: { tr: 'Manastır', en: 'Monastery' },
      temple: { tr: 'Kilise', en: 'Church' },
      tax: { tr: 'Öşür', en: 'Tithe' },
      judge: { tr: 'Piskopos', en: 'Bishop' }
    },
    european: {
      school: { tr: 'Manastır', en: 'Monastery' },
      temple: { tr: 'Kilise', en: 'Church' },
      tax: { tr: 'Öşür', en: 'Tithe' },
      judge: { tr: 'Piskopos', en: 'Bishop' }
    }
  };

  function getCultureGroup(kingdomId) {
    return CULTURE_BY_KINGDOM[kingdomId] || 'european';
  }

  function getCultureTerm(kingdomId, key, lang) {
    const group = getCultureGroup(kingdomId);
    const dict = CULTURE_TERMS[group] || CULTURE_TERMS.european;
    const entry = dict[key];
    if (!entry) return key;
    return entry[lang] || entry.tr || entry.en;
  }

  function getTitleById(id) {
    return TITLES.find((item) => item.id === id) || TITLES[0];
  }

  function getNextTitle(currentId) {
    const cur = getTitleById(currentId);
    return TITLES.find((item) => item.rank === cur.rank + 1) || null;
  }

  function getTitleLabel(titleId, gender, lang, kingdomId) {
    const group = kingdomId ? getCultureGroup(kingdomId) : 'european';
    const custom = CULTURE_TITLES[group] && CULTURE_TITLES[group][titleId];
    if (custom) {
      const map = gender === 'F' ? custom.f : custom.m;
      return map[lang] || map.tr || map.en;
    }
    const def = getTitleById(titleId);
    const map = gender === 'F' ? def.labelF : def.labelM;
    return map[lang] || map.tr || map.en;
  }

  function hasCourtAccess(state) {
    const rank = getTitleById(state.character.titleId).rank;
    return rank >= 1 || state.family.wealthTier === 'Noble' || state.character.fame >= 25;
  }

  function getInheritedTitleId(oldState) {
    const cur = getTitleById(oldState.character.titleId);
    if (cur.rank === 0) return 'commoner';
    if (cur.rank === 5) {
      return oldState.character.royalFavor >= 30 ? 'monarch' : 'duke';
    }
    if (cur.rank >= 2) {
      if (oldState.character.royalFavor >= 35) return cur.id;
      const lower = TITLES.find((t) => t.rank === cur.rank - 1);
      return lower ? lower.id : 'knight';
    }
    const keepsKnight = (oldState.estates || []).length > 0 || oldState.family.wealthTier === 'Noble';
    return keepsKnight ? 'knight' : 'commoner';
  }

  const COURT_ACTIONS = [
    {
      id: 'host_feast',
      icon: '🍷',
      title: { tr: 'Büyük Şölen Ver', en: 'Host Royal Feast' },
      description: {
        tr: 'Soylu konukları ağırlayarak şöhretini ve saray lütfunu artır.',
        en: 'Entertain noble guests to boost Fame, Joy, and Royal Favor.'
      },
      costLabel: { tr: '35 Altın', en: '35 Gold' },
      canPerform: (state) => state.character.gold >= 35,
      execute: () => ({
        text: {
          tr: 'Müzisyenler ve şaraplarla bezeli şölenin tüm sarayda konuşuldu.',
          en: 'Your lavish feast of wine and minstrels becomes the talk of the court.'
        },
        effects: { gold: -35, fame: 8, royalFavor: 10, happiness: 8 },
        tone: 'fame'
      })
    },
    {
      id: 'bribe_officials',
      icon: '💰',
      title: { tr: 'Saray Görevlilerine Rüşvet', en: 'Bribe Court Officials' },
      description: {
        tr: 'Hazine kâtiplerine ve mabeyincilere altın sunarak nüfuz kazan.',
        en: 'Slip gold to chamberlains and clerks to secure royal favor.'
      },
      costLabel: { tr: '45 Altın', en: '45 Gold' },
      canPerform: (state) => state.character.gold >= 45,
      execute: () => ({
        text: {
          tr: 'Kâtipler adını hükümdarın huzurunda övgüyle anmaya başladı.',
          en: 'Court clerks begin whispering your name favorably in the monarch’s ear.'
        },
        effects: { gold: -45, royalFavor: 15, skills: { stewardship: 2 } },
        tone: 'good'
      })
    },
    {
      id: 'form_alliance',
      icon: '🤝',
      title: { tr: 'Soylu İttifakı Kur', en: 'Form Noble Alliance' },
      description: {
        tr: 'Güçlü bir haneyle antlaşma yap; sarayda gücünü ve darbe şansını artır.',
        en: 'Pact with a powerful house to boost court influence and coup odds.'
      },
      costLabel: { tr: '60 Altın', en: '60 Gold' },
      canPerform: (state) => state.character.gold >= 60 && (state.character.alliances || 0) < 5,
      execute: (state) => {
        state.character.alliances = (state.character.alliances || 0) + 1;
        return {
          text: {
            tr: `Nüfuzlu bir soylu haneyle mühürlü ittifak kurdun (Toplam: ${state.character.alliances}).`,
            en: `You sealed an alliance with a powerful noble house (Total: ${state.character.alliances}).`
          },
          effects: { gold: -60, fame: 7, royalFavor: 6 },
          tone: 'fame'
        };
      }
    },
    {
      id: 'uncover_plots',
      icon: '🕵️',
      title: { tr: 'Saray Entrikalarını Araştır', en: 'Uncover Court Plots' },
      description: {
        tr: 'Casuslarınla gizli komploları ortaya çıkarıp hükümdarın güvenini kazan.',
        en: 'Use spies to expose conspiracies and earn the crown’s gratitude.'
      },
      costLabel: { tr: 'Ücretsiz', en: 'Free' },
      canPerform: () => true,
      execute: (state) => {
        const score = state.character.skills.literacy + state.character.skills.stewardship;
        if (Math.random() < 0.45 + Math.min(0.4, score / 120)) {
          return {
            text: {
              tr: 'Gizli bir zehir komplosunu deşifre ettin! Hükümdar seni ödüllendirdi.',
              en: 'You exposed a secret poison plot! The monarch rewards your vigilance.'
            },
            effects: { gold: 30, royalFavor: 14, fame: 8, skills: { stewardship: 3 } },
            tone: 'fame'
          };
        }
        return {
          text: {
            tr: 'Casusların yanlış iz sürdü; rakip lordlar seni kınadı.',
            en: 'Your spies followed a false trail, earning bitter glares from rival lords.'
          },
          effects: { royalFavor: -6, happiness: -4 },
          tone: 'bad'
        };
      }
    },
    {
      id: 'launch_coup',
      icon: '🗡️',
      title: { tr: 'Tahtı Ele Geçir (Darbe)', en: 'Launch Coup / Usurp Throne' },
      description: {
        tr: 'Saray Lütfu ≤ 35, Şöhret ≥ 65 ve 300+ Altın ile taç için isyan başlat!',
        en: 'Requires Favor ≤ 35, Fame ≥ 65, and 300+ Gold to seize the crown!'
      },
      costLabel: { tr: '300 Altın', en: '300 Gold' },
      canPerform: (state) => state.character.titleId !== 'monarch'
        && state.character.royalFavor <= 35
        && state.character.fame >= 65
        && state.character.gold >= 300,
      execute: (state) => {
        const alliances = state.character.alliances || 0;
        const combat = state.character.skills.combat || 0;
        const winChance = Math.min(0.85, 0.25 + alliances * 0.1 + combat * 0.006);
        if (Math.random() < winChance) {
          state.character.titleId = 'monarch';
          state.character.socialClass = 'Noble';
          return {
            text: {
              tr: 'Müttefiklerinle saray kapılarını bastın ve tacı başına taktın! Artık diyarın hükümdarısın!',
              en: 'Your allies storm the palace gates and place the crown upon your brow! You now rule the realm!'
            },
            effects: { gold: -300, fame: 25, royalFavor: 65, happiness: 25 },
            tone: 'fame'
          };
        }
        state.character.titleId = 'commoner';
        return {
          text: {
            tr: 'Darbe girişimi bastırıldı! Ağır yaralandın, unvanların elinden alındı ve servetin müsadere edildi.',
            en: 'The coup was crushed! You are gravely wounded, stripped of titles, and heavily fined.'
          },
          effects: { gold: -300, health: -45, fame: -30, royalFavor: -30, affliction: 'battle_wound' },
          tone: 'bad'
        };
      }
    }
  ];

  function getCourtActionById(id) {
    return COURT_ACTIONS.find((a) => a.id === id) || null;
  }

  App.nobility = {
    TITLES,
    COURT_ACTIONS,
    getCultureGroup,
    getCultureTerm,
    getTitleById,
    getNextTitle,
    getTitleLabel,
    hasCourtAccess,
    getInheritedTitleId,
    getCourtActionById
  };
})(window.AshAndCrown = window.AshAndCrown || {});
