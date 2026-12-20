(function (App) {
  const {
    getEducationById,
    getTrackById,
    getCurrentRankDef,
    getNextRankDef,
    getLocalizedRankTitle
  } = App.careers;
  const {
    getTitleById,
    getNextTitle,
    getInheritedTitleId,
    hasCourtAccess,
    getCourtActionById
  } = App.nobility;
  const {
    getPropertyDef,
    getNetYearlyIncome,
    getRepairCost,
    getSellValue
  } = App.estates;
  const {
    canGovernRealm,
    getDecreeById,
    getRealmFinanceSummary
  } = App.governance;
  const { evaluateAchievements } = App.chronicle;
  const {
    PERSONALITY_TRAIT_IDS,
    MAX_PERSONALITY_TRAITS,
    WORLD_CRISES,
    getHeirloomById,
    getCrisisById
  } = App.world;

  const STORAGE_KEY = 'ash_and_crown_save_v5';
  const INHERITANCE_TAX_RATE = 0.2;

  const KINGDOMS = [
    {
      id: 'china',
      weight: 25,
      regions: ['Hangzhou', 'Kaifeng', 'Dadu', 'Chengdu'],
      maleNames: ['Wei', 'Liang', 'Jin', 'Hao', 'Cheng', 'Ming', 'Feng'],
      femaleNames: ['Mei', 'Lian', 'Yan', 'Hua', 'Jing', 'Xiu', 'Lan'],
      surnames: ['Li', 'Wang', 'Zhang', 'Chen', 'Liu', 'Zhao']
    },
    {
      id: 'delhi',
      weight: 22,
      regions: ['Delhi', 'Lahore', 'Gujarat', 'Bengal'],
      maleNames: ['Arjun', 'Vikram', 'Kabir', 'Tariq', 'Amir', 'Dev', 'Farid'],
      femaleNames: ['Priya', 'Aisha', 'Meera', 'Zara', 'Kavya', 'Noor', 'Ananya'],
      surnames: ['Khan', 'Verma', 'Sharma', 'Malik', 'Rao', 'Qureshi']
    },
    {
      id: 'byzantine',
      weight: 10,
      regions: ['Thrace', 'Thessaloniki', 'Morea', 'Balkans'],
      maleNames: ['Alexios', 'Nikephoros', 'Ioannes', 'Theodoros', 'Konstantinos', 'Basileios'],
      femaleNames: ['Eirene', 'Anna', 'Theodora', 'Zoe', 'Helena', 'Maria'],
      surnames: ['Komnenos', 'Doukas', 'Palaiologos', 'Phokas', 'Angelos', 'Laskaris']
    },
    {
      id: 'golden_horde',
      weight: 8,
      regions: ['Saray', 'Kırım', 'Deşt-i Kıpçak', 'Kazan'],
      maleNames: ['Batu', 'Berke', 'Özbek', 'Nogay', 'Temür', 'Kubilay'],
      femaleNames: ['Altun', 'Börte', 'Alan', 'Süyümbike', 'Aybike', 'Tomris'],
      surnames: ['Kıpçak', 'Tatar', 'Nogaylı', 'Borcigin', 'Kırımlı', 'Bozkırlı']
    },
    {
      id: 'rum_anatolia',
      weight: 5,
      regions: ['Konya', 'Kayseri', 'Sivas', 'Bursa'],
      maleNames: ['Alparslan', 'Osman', 'Ertuğrul', 'Süleyman', 'Orhan', 'Demir', 'Kaya'],
      femaleNames: ['Hatice', 'Selcan', 'Ayşe', 'Halime', 'Nilüfer', 'Fatma'],
      surnames: ['Kayıoğlu', 'Selçukoğlu', 'Karamanlı', 'Aydınoğlu', 'Germiyanlı', 'Beyoğlu']
    },
    {
      id: 'hre',
      weight: 5,
      regions: ['Bavaria', 'Swabia', 'Saxony', 'Rhineland'],
      maleNames: ['Friedrich', 'Heinrich', 'Konrad', 'Otto', 'Dietrich', 'Ulrich'],
      femaleNames: ['Adelheid', 'Hildegard', 'Kunigunde', 'Mechthild', 'Gisela', 'Irmgard'],
      surnames: ['von Adler', 'Becker', 'Wagner', 'Steiner', 'Lindner', 'Bauer']
    },
    {
      id: 'france',
      weight: 5,
      regions: ['Normandy', 'Aquitaine', 'Champagne', 'Anjou'],
      maleNames: ['Henri', 'Guillaume', 'Renaud', 'Etienne', 'Thibaut', 'Louis'],
      femaleNames: ['Marguerite', 'Isabeau', 'Jeanne', 'Blanche', 'Alix', 'Colette'],
      surnames: ['de Valois', 'Beaumont', 'Delacroix', 'Montfort', 'Lefevre', 'Moreau']
    },
    {
      id: 'rus',
      weight: 5,
      regions: ['Kiev', 'Novgorod', 'Vladimir', 'Smolensk'],
      maleNames: ['Vladimir', 'Yaroslav', 'Igor', 'Aleksandr', 'Dmitri', 'Boris'],
      femaleNames: ['Olga', 'Anastasia', 'Svetlana', 'Yelena', 'Maria', 'Sofia'],
      surnames: ['Rurikovich', 'Volkov', 'Morozov', 'Sokolov', 'Orlov', 'Petrov']
    },
    {
      id: 'mamluk',
      weight: 4,
      regions: ['Kahire', 'Şam', 'Halep', 'İskenderiye'],
      maleNames: ['Baybars', 'Kalavun', 'Yusuf', 'Ömer', 'Hasan', 'Halid'],
      femaleNames: ['Meryem', 'Leyla', 'Zeynep', 'Yasemin', 'Emine', 'Safiye'],
      surnames: ['el-Mısri', 'el-Şami', 'el-Halebi', 'el-Mansur', 'el-Nasıri', 'el-Kıpti']
    },
    {
      id: 'ilkhanate',
      weight: 3,
      regions: ['Tebriz', 'Semerkant', 'Buhara', 'İsfahan'],
      maleNames: ['Celaleddin', 'Hülagü', 'Gazan', 'Timur', 'Behram', 'Feridun'],
      femaleNames: ['Şirin', 'Mahperi', 'Turkan', 'Feride', 'Gülbahar', 'Banu'],
      surnames: ['Harezmi', 'Tebrizi', 'Buhari', 'Semerkandi', 'Horasanlı', 'İsfahani']
    },
    {
      id: 'italy',
      weight: 3,
      regions: ['Florence', 'Venice', 'Milan', 'Genoa'],
      maleNames: ['Lorenzo', 'Marco', 'Giovanni', 'Matteo', 'Niccolo', 'Francesco'],
      femaleNames: ['Caterina', 'Beatrice', 'Lucia', 'Isabella', 'Chiara', 'Elena'],
      surnames: ['Medici', 'Visconti', 'Conti', 'Rossi', 'Bianchi', 'Moretti']
    },
    {
      id: 'castile',
      weight: 3,
      regions: ['Toledo', 'Leon', 'Burgos', 'Andalusia'],
      maleNames: ['Alfonso', 'Rodrigo', 'Sancho', 'Fernando', 'Diego', 'Gonzalo'],
      femaleNames: ['Urraca', 'Berenguela', 'Sancha', 'Jimena', 'Elvira', 'Ines'],
      surnames: ['de Mendoza', 'Castillo', 'Vargas', 'Salazar', 'Herrera', 'Navarro']
    },
    {
      id: 'england',
      weight: 2,
      regions: ['Yorkshire', 'Kent', 'Mercia', 'Sussex'],
      maleNames: ['Aldric', 'Edward', 'Gareth', 'Edmund', 'William', 'Rowan', 'Hugh'],
      femaleNames: ['Eleanor', 'Matilda', 'Beatrice', 'Aveline', 'Edith', 'Agnes'],
      surnames: ['Ashford', 'Blackwood', 'Thatcher', 'Oakhaven', 'Whitmore', 'Fletcher']
    }
  ];

  const KINGDOM_NAMES_TR = {
    china: 'Çin İmparatorluğu (Song/Yuan)',
    delhi: 'Delhi Sultanlığı & Hindistan',
    hre: 'Kutsal Roma İmparatorluğu',
    france: 'Fransa Krallığı',
    italy: 'İtalyan Şehir Devletleri',
    castile: 'Kastilya & İberya',
    england: 'İngiltere Krallığı',
    rum_anatolia: 'Anadolu Selçuklu & Beylikler',
    mamluk: 'Memlük Sultanlığı',
    ilkhanate: 'Harezmşah / İlhanlı Devleti',
    byzantine: 'Bizans & Balkanlar',
    golden_horde: 'Altın Orda & Avrasya Bozkırı',
    rus: 'Kiev Knezliği & Doğu Avrupa'
  };

  const KINGDOM_NAMES_EN = {
    china: 'Imperial China (Song/Yuan)',
    delhi: 'Delhi Sultanate & India',
    hre: 'Holy Roman Empire',
    france: 'Kingdom of France',
    italy: 'Italian City-States',
    castile: 'Castile & Iberia',
    england: 'Kingdom of England',
    rum_anatolia: 'Sultanate of Rum & Beyliks',
    mamluk: 'Mamluk Sultanate',
    ilkhanate: 'Khwarazmian / Ilkhanate',
    byzantine: 'Byzantine & Balkans',
    golden_horde: 'Golden Horde & Steppe',
    rus: 'Kievan Rus & Eastern Europe'
  };

  const WEALTH_TIERS = [
    {
      id: 'Peasant',
      weight: 75,
      goldRange: [3, 10],
      dowryRange: [-6, 8],
      startFame: 1,
      professions: ['tenant_farmer', 'shepherd', 'woodcutter', 'mill_hand', 'thatcher']
    },
    {
      id: 'Destitute',
      weight: 12,
      goldRange: [0, 3],
      dowryRange: [-2, 3],
      startFame: 0,
      professions: ['beggar', 'scavenger', 'ditch_digger', 'ragpicker', 'day_laborer']
    },
    {
      id: 'Artisan',
      weight: 8,
      goldRange: [16, 30],
      dowryRange: [-14, 20],
      startFame: 8,
      professions: ['blacksmith', 'weaver', 'carpenter', 'cooper', 'baker', 'tanner']
    },
    {
      id: 'Merchant',
      weight: 4,
      goldRange: [45, 78],
      dowryRange: [-28, 48],
      startFame: 18,
      professions: ['wool_merchant', 'spice_trader', 'apothecary', 'guild_factor', 'draper']
    },
    {
      id: 'Noble',
      weight: 1,
      goldRange: [110, 175],
      dowryRange: [-50, 95],
      startFame: 34,
      professions: ['landed_knight', 'castellan', 'minor_baron', 'royal_steward', 'courtier']
    }
  ];

  const AFFLICTIONS = {
    plague: { id: 'plague', icon: '☠️', drain: 12, treatCost: 30 },
    fever: { id: 'fever', icon: '🤒', drain: 6, treatCost: 13 },
    infection: { id: 'infection', icon: '🩹', drain: 8, treatCost: 17 },
    battle_wound: { id: 'battle_wound', icon: '🩸', drain: 7, treatCost: 20 }
  };

  const PERSONALITY_TRAITS = ['Brave', 'Cunning', 'Generous', 'Pious', 'Ruthless', 'Greedy'];
  const SEASON_IDS = ['bountiful', 'winter', 'skirmish', 'tax', 'prosperity'];

  function pickRandom(list) {
    return list[Math.floor(Math.random() * list.length)];
  }

  function randomInt(min, max) {
    return min + Math.floor(Math.random() * (max - min + 1));
  }

  function pickWeighted(items) {
    const total = items.reduce((sum, item) => sum + (item.weight || 1), 0);
    let roll = Math.random() * total;
    for (const item of items) {
      roll -= item.weight || 1;
      if (roll <= 0) return item;
    }
    return items[0];
  }

  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, Math.round(value)));
  }

  function getKingdomById(id) {
    return KINGDOMS.find((k) => k.id === id) || KINGDOMS[0];
  }

  function getWealthTierById(id) {
    return WEALTH_TIERS.find((w) => w.id === id) || WEALTH_TIERS[1];
  }

  function generateFamilyAndCharacter(mode = 'historical', customOpts = null) {
    const isCustom = mode === 'custom' && customOpts;
    const kingdom = (isCustom && customOpts.kingdomId)
      ? getKingdomById(customOpts.kingdomId)
      : pickWeighted(KINGDOMS);
    const region = pickRandom(kingdom.regions);
    let wealth = pickWeighted(WEALTH_TIERS);
    if (mode === 'hardcore_peasant') {
      wealth = getWealthTierById('Peasant');
    } else if (mode === 'exiled_noble') {
      wealth = getWealthTierById('Noble');
    }

    const customSurname = isCustom && typeof customOpts.surname === 'string' ? customOpts.surname.trim() : '';
    const surname = customSurname || pickRandom(kingdom.surnames);
    const combinedPct = (mode === 'historical' || mode === 'custom')
      ? Number((((kingdom.weight / 100) * (wealth.weight / 100)) * 100).toFixed(2))
      : kingdom.weight;

    const gender = Math.random() < 0.5 ? 'M' : 'F';
    const customFirst = isCustom && typeof customOpts.firstName === 'string' ? customOpts.firstName.trim() : '';
    const playerFirst = customFirst || pickRandom(gender === 'M' ? kingdom.maleNames : kingdom.femaleNames);

    const fatherFirst = pickRandom(kingdom.maleNames.filter((n) => n !== playerFirst));
    const motherFirst = pickRandom(kingdom.femaleNames.filter((n) => n !== playerFirst));

    const isExile = mode === 'exiled_noble';
    const isHardcore = mode === 'hardcore_peasant';
    const startAge = isExile ? 18 : 0;
    const fatherAge = startAge + randomInt(20, 34);
    const motherAge = startAge + randomInt(18, 30);

    const father = {
      roleKey: 'father',
      name: `${fatherFirst} ${surname}`,
      age: fatherAge,
      professionKey: pickRandom(wealth.professions),
      relationship: randomInt(60, 90),
      alive: !isExile || Math.random() < 0.5
    };

    const mother = {
      roleKey: 'mother',
      name: `${motherFirst} ${surname}`,
      age: motherAge,
      professionKey: pickRandom(wealth.professions),
      relationship: randomInt(65, 95),
      alive: !isExile || Math.random() < 0.6
    };

    let startGold = randomInt(wealth.goldRange[0], wealth.goldRange[1]);
    if (isHardcore) startGold = randomInt(0, 3);
    if (isExile) startGold = randomInt(25, 45);
    const startTitleId = (!isExile && wealth.id === 'Noble') ? 'knight' : 'commoner';
    const startClass = isExile ? 'Peasant' : wealth.id;

    return {
      gameMode: mode,
      kingdomId: kingdom.id,
      region,
      wealthTier: startClass,
      birthSummary: {
        kingdomPct: kingdom.weight,
        classPct: isHardcore ? 75 : (isExile ? 1 : wealth.weight),
        combinedPct
      },
      surname,
      father,
      mother,
      character: {
        name: `${playerFirst} ${surname}`,
        gender,
        birthClass: startClass,
        socialClass: startClass,
        titleId: startTitleId,
        highestTitleId: startTitleId,
        royalFavor: isExile ? -15 : (wealth.id === 'Noble' ? 30 : (wealth.id === 'Merchant' ? 12 : 4)),
        alliances: 0,
        courtActionUsedThisYear: false,
        workedHardThisYear: false,
        age: startAge,
        gold: startGold,
        goldFraction: 0,
        health: randomInt(86, 98),
        happiness: isExile ? randomInt(52, 68) : randomInt(70, 88),
        fame: isExile ? 18 : (isHardcore ? 0 : wealth.startFame),
        traits: isExile ? ['Exiled', pickRandom(PERSONALITY_TRAITS)] : [pickRandom(PERSONALITY_TRAITS)],
        afflictions: [],
        skills: {
          literacy: isExile ? 22 : (wealth.id === 'Noble' ? 5 : 0),
          combat: isExile ? 24 : 0,
          craftsmanship: 0,
          stewardship: isExile ? 12 : (wealth.id === 'Merchant' ? 4 : 0)
        },
        education: {
          activeId: null,
          yearsStudied: 0,
          completed: []
        },
        career: {
          trackId: null,
          rankIndex: 0,
          yearsInRank: 0,
          totalYearsWorked: 0,
          effort: 50
        },
        professionId: null
      }
    };
  }

  function createInitialState(mode = 'historical', customOpts = null) {
    const startYear = randomInt(1335, 1365);
    const g = generateFamilyAndCharacter(mode, customOpts);
    const c = g.character;

    const kTr = {
      china: 'Çin İmparatorluğu (Song/Yuan)',
      delhi: 'Delhi Sultanlığı & Hindistan',
      hre: 'Kutsal Roma İmparatorluğu',
      france: 'Fransa Krallığı',
      italy: 'İtalyan Şehir Devletleri',
      castile: 'Kastilya & İberya',
      england: 'İngiltere Krallığı',
      rum_anatolia: 'Anadolu Selçuklu & Beylikler',
      mamluk: 'Memlük Sultanlığı',
      ilkhanate: 'Harezmşah / İlhanlı Devleti',
      byzantine: 'Bizans & Balkanlar',
      golden_horde: 'Altın Orda & Avrasya Bozkırı',
      rus: 'Kiev Knezliği & Doğu Avrupa'
    }[g.kingdomId] || g.kingdomId;

    const kEn = {
      china: 'Imperial China (Song/Yuan)',
      delhi: 'Delhi Sultanate & India',
      hre: 'Holy Roman Empire',
      france: 'Kingdom of France',
      italy: 'Italian City-States',
      castile: 'Castile & Iberia',
      england: 'Kingdom of England',
      rum_anatolia: 'Sultanate of Rum & Beyliks',
      mamluk: 'Mamluk Sultanate',
      ilkhanate: 'Khwarazmian / Ilkhanate',
      byzantine: 'Byzantine & Balkans',
      golden_horde: 'Golden Horde & Steppe',
      rus: 'Kievan Rus & Eastern Europe'
    }[g.kingdomId] || g.kingdomId;

    const wTr = {
      Destitute: 'yoksul',
      Peasant: 'köylü',
      Artisan: 'zanaatkâr',
      Merchant: 'tüccar',
      Noble: 'soylu'
    }[g.wealthTier] || g.wealthTier.toLowerCase();

    const introLog = mode === 'exiled_noble'
      ? {
        tr: `Sürgün edilmiş bir soylu olarak ${g.region} (${kTr}) topraklarına 18 yaşında ayak bastın. Unvanın elinden alındı, ama kılıç ve kalem ustalığın hâlâ seninle.`,
        en: `An exiled noble arriving in ${g.region} (${kEn}) at age 18. Your title was stripped, yet your blade and letters remain sharp.`
      }
      : {
        tr: `${g.region} (${kTr}) topraklarında ${wTr} bir hanede dünyaya geldin. Anne ve baban ${g.father.name} ile ${g.mother.name} sana ${c.name} adını verdi. (Doğum nadirliği: %${g.birthSummary.combinedPct} — Diyarın %${g.birthSummary.kingdomPct} nüfusu, %${g.birthSummary.classPct} sınıf oranı)`,
        en: `You are born into a ${g.wealthTier.toLowerCase()} household in ${g.region} (${kEn}). Your parents, ${g.father.name} and ${g.mother.name}, name you ${c.name}. (Birthright rarity: ${g.birthSummary.combinedPct}% — ${g.birthSummary.kingdomPct}% kingdom share, ${g.birthSummary.classPct}% class tier)`
      };

    return {
      version: 5,
      gameMode: mode,
      alive: true,
      causeOfDeath: null,
      year: startYear,
      yearsSinceEvent: 0,
      actionsPerYear: 2,
      actionsRemaining: 2,
      kingdomId: g.kingdomId,
      region: g.region,
      birthSummary: g.birthSummary,
      seasonId: pickRandom(SEASON_IDS),
      war: {
        active: false,
        enemyKingdomId: null,
        yearsRemaining: 0
      },
      worldCrisis: {
        id: null,
        yearsRemaining: 0
      },
      dynasty: {
        generation: 1,
        totalYears: 0,
        peakGold: c.gold,
        deeds: [],
        lineage: [],
        heirlooms: []
      },
      realm: {
        taxRate: 'medium',
        garrison: 'small',
        unrest: 10,
        decreeCooldowns: {}
      },
      family: {
        surname: g.surname,
        wealthTier: g.wealthTier,
        father: g.father,
        mother: g.mother,
        spouse: null,
        children: [],
        spouseCandidates: [],
        triedForChildThisYear: false
      },
      character: c,
      estates: [],
      activeEventId: null,
      recentEventIds: [],
      seenEventIds: [],
      log: [
        {
          id: `log-${Date.now()}-0`,
          year: startYear,
          month: 1,
          age: c.age,
          icon: mode === 'exiled_noble' ? '🦅' : '🏰',
          text: introLog,
          effects: null,
          tone: 'neutral'
        }
      ]
    };
  }

  class GameStore {
    constructor() {
      const loaded = this.load();
      this.hasSave = Boolean(loaded);
      this.state = loaded || createInitialState();
      this.listeners = new Set();
    }

    hasSavedGame() {
      return this.hasSave;
    }

    subscribe(listener) {
      this.listeners.add(listener);
      return () => this.listeners.delete(listener);
    }

    notify() {
      const achResult = evaluateAchievements(this.state);
      this.save();
      for (const listener of this.listeners) {
        listener(this.state, achResult.newlyUnlocked);
      }
    }

    getState() {
      return this.state;
    }

    reset(mode = 'historical', customOpts = null) {
      this.state = createInitialState(mode, customOpts);
      this.hasSave = true;
      this.notify();
    }

    syncHighestTitle() {
      const c = this.state.character;
      const curRank = getTitleById(c.titleId).rank;
      const highRank = getTitleById(c.highestTitleId || c.titleId).rank;
      if (curRank > highRank) {
        c.highestTitleId = c.titleId;
      }
    }

    recordDeed(deedKey) {
      if (!this.state.dynasty.deeds.includes(deedKey)) {
        this.state.dynasty.deeds.push(deedKey);
      }
    }

    updatePeakGold() {
      if (this.state.character.gold > this.state.dynasty.peakGold) {
        this.state.dynasty.peakGold = this.state.character.gold;
      }
    }

    applyEffects(effects = {}) {
      const c = this.state.character;
      const { father, mother, spouse } = this.state.family;
      const applied = {};

      if (typeof effects.gold === 'number' && effects.gold !== 0) {
        const next = Math.max(0, Math.round(c.gold + effects.gold));
        applied.gold = next - c.gold;
        c.gold = next;
        this.updatePeakGold();
      }
      if (typeof effects.health === 'number' && effects.health !== 0) {
        const next = clamp(c.health + effects.health, 0, 100);
        applied.health = next - c.health;
        c.health = next;
      }
      if (typeof effects.happiness === 'number' && effects.happiness !== 0) {
        const next = clamp(c.happiness + effects.happiness, 0, 100);
        applied.happiness = next - c.happiness;
        c.happiness = next;
      }
      if (typeof effects.fame === 'number' && effects.fame !== 0) {
        const next = clamp(c.fame + effects.fame, 0, 100);
        applied.fame = next - c.fame;
        c.fame = next;
      }
      if (typeof effects.royalFavor === 'number' && effects.royalFavor !== 0) {
        const next = clamp((c.royalFavor || 0) + effects.royalFavor, -25, 100);
        applied.royalFavor = next - (c.royalFavor || 0);
        c.royalFavor = next;
      }
      if (effects.promoteTitle) {
        const nextTitle = getNextTitle(c.titleId);
        if (nextTitle && nextTitle.rank <= 3) {
          c.titleId = nextTitle.id;
          this.syncHighestTitle();
          this.recordDeed(`title:${nextTitle.id}`);
        }
      }
      if (typeof effects.fatherRel === 'number' && effects.fatherRel !== 0 && father && father.alive) {
        const next = clamp(father.relationship + effects.fatherRel, 0, 100);
        applied.fatherRel = next - father.relationship;
        father.relationship = next;
      }
      if (typeof effects.motherRel === 'number' && effects.motherRel !== 0 && mother && mother.alive) {
        const next = clamp(mother.relationship + effects.motherRel, 0, 100);
        applied.motherRel = next - mother.relationship;
        mother.relationship = next;
      }
      if (typeof effects.spouseRel === 'number' && effects.spouseRel !== 0 && spouse && spouse.alive) {
        const next = clamp(spouse.relationship + effects.spouseRel, 0, 100);
        applied.spouseRel = next - spouse.relationship;
        spouse.relationship = next;
      }
      if (typeof effects.familyRel === 'number' && effects.familyRel !== 0) {
        let changed = false;
        if (father && father.alive) {
          father.relationship = clamp(father.relationship + effects.familyRel, 0, 100);
          changed = true;
        }
        if (mother && mother.alive) {
          mother.relationship = clamp(mother.relationship + effects.familyRel, 0, 100);
          changed = true;
        }
        if (spouse && spouse.alive) {
          spouse.relationship = clamp(spouse.relationship + effects.familyRel, 0, 100);
          changed = true;
        }
        if (changed) {
          applied.familyRel = effects.familyRel;
        }
      }
      if (effects.skills && typeof effects.skills === 'object') {
        const isHardcore = this.state.gameMode === 'hardcore_peasant';
        for (const [skillKey, rawDelta] of Object.entries(effects.skills)) {
          if (typeof rawDelta !== 'number' || rawDelta === 0) continue;
          if (typeof c.skills[skillKey] !== 'number') continue;
          const delta = (isHardcore && rawDelta > 0)
            ? Math.max(1, Math.floor(rawDelta * 0.7))
            : rawDelta;
          const next = clamp(c.skills[skillKey] + delta, 0, 100);
          const diff = next - c.skills[skillKey];
          if (diff !== 0) {
            c.skills[skillKey] = next;
            applied[skillKey] = diff;
          }
        }
      }
      if (effects.trait) {
        this.grantTrait(effects.trait);
      }
      if (effects.heirloom) {
        this.grantHeirloom(effects.heirloom);
      }
      if (effects.grantEstate) {
        const def = getPropertyDef(effects.grantEstate);
        if (def) {
          this.state.estates.push({
            uid: `est-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            typeId: def.id,
            condition: 65
          });
          this.recordDeed(`estate:${def.id}`);
        }
      }
      if (effects.socialClass) {
        c.socialClass = effects.socialClass;
      }
      if (effects.affliction) {
        this.addAffliction(effects.affliction);
      }
      if (typeof effects.propertyDamage === 'number' && effects.propertyDamage > 0 && this.state.estates.length > 0) {
        const target = this.state.estates[Math.floor(Math.random() * this.state.estates.length)];
        target.condition = clamp(target.condition - effects.propertyDamage, 0, 100);
      }

      return applied;
    }

    buyProperty(typeId) {
      const def = getPropertyDef(typeId);
      const c = this.state.character;
      if (!def || !def.canBuy(this.state) || c.gold < def.cost) return false;

      const applied = this.applyEffects({ gold: -def.cost, fame: def.cost >= 400 ? 8 : (def.cost >= 120 ? 3 : 1) });
      const prop = {
        uid: `est-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        typeId: def.id,
        condition: 100
      };
      this.state.estates.push(prop);
      this.recordDeed(`estate:${def.id}`);
      this.addLog({
        tr: `${def.title.tr} satın aldın (${def.cost} altın).`,
        en: `You purchased a ${def.title.en} for ${def.cost} gold.`
      }, { effects: applied, tone: 'good', icon: def.icon });
      return true;
    }

    repairProperty(uid) {
      const prop = this.state.estates.find((p) => p.uid === uid);
      if (!prop || prop.condition >= 100) return false;
      const cost = getRepairCost(prop);
      if (this.state.character.gold < cost) return false;

      const def = getPropertyDef(prop.typeId);
      const applied = this.applyEffects({ gold: -cost });
      prop.condition = 100;
      this.addLog({
        tr: `${def.title.tr} mülkünü onardın ve yeniledin.`,
        en: `You repaired and renovated your ${def.title.en}.`
      }, { effects: applied, tone: 'good', icon: '🔨' });
      return true;
    }

    sellProperty(uid) {
      const idx = this.state.estates.findIndex((p) => p.uid === uid);
      if (idx === -1) return false;
      const prop = this.state.estates[idx];
      const def = getPropertyDef(prop.typeId);
      const value = getSellValue(prop);

      this.state.estates.splice(idx, 1);
      const applied = this.applyEffects({ gold: value });
      this.addLog({
        tr: `${def.title.tr} mülkünü ${value} altına sattın.`,
        en: `You sold your ${def.title.en} for ${value} gold.`
      }, { effects: applied, tone: 'neutral', icon: '🪙' });
      return true;
    }

    processYearlyEstateWear() {
      if (!this.state.estates || this.state.estates.length === 0) return;

      const winterExtra = this.state.seasonId === 'winter' ? 3 : 0;
      for (const prop of this.state.estates) {
        const decay = randomInt(4, 8) + winterExtra;
        prop.condition = clamp(prop.condition - decay, 0, 100);
      }
    }

    petitionNextTitle() {
      const c = this.state.character;
      const next = getNextTitle(c.titleId);
      if (!next || !next.canPetition(this.state)) return false;

      const applied = this.applyEffects({ gold: -next.petitionCost, fame: 6, happiness: 10 });
      c.titleId = next.id;
      this.syncHighestTitle();
      if (next.rank >= 2) c.socialClass = 'Noble';
      this.recordDeed(`title:${next.id}`);
      const labelTr = App.nobility.getTitleLabel(next.id, c.gender, 'tr', this.state.kingdomId);
      const labelEn = App.nobility.getTitleLabel(next.id, c.gender, 'en', this.state.kingdomId);
      this.addLog({
        tr: `Hükümdar dilekçeni kabul etti! Artık ${labelTr} unvanını taşıyorsun.`,
        en: `The monarch granted your petition! You now bear the title of ${labelEn}.`
      }, { effects: applied, tone: 'fame', icon: next.icon });
      return true;
    }

    performCourtAction(actionId) {
      const c = this.state.character;
      if (!hasCourtAccess(this.state) || c.courtActionUsedThisYear) return false;
      const action = getCourtActionById(actionId);
      if (!action || !action.canPerform(this.state)) return false;

      c.courtActionUsedThisYear = true;
      const outcome = action.execute(this.state);
      this.syncHighestTitle();
      const applied = this.applyEffects(outcome.effects || {});
      this.addLog(outcome.text, {
        effects: applied,
        tone: outcome.tone || 'neutral',
        icon: action.icon || '👑'
      });
      this.checkMortality();
      return true;
    }

    processYearlyWar() {
      if (!this.state.war) {
        this.state.war = { active: false, enemyKingdomId: null, yearsRemaining: 0 };
      }
      const war = this.state.war;

      if (war.active) {
        war.yearsRemaining -= 1;
        if (war.yearsRemaining <= 0) {
          war.active = false;
          const enemyId = war.enemyKingdomId;
          war.enemyKingdomId = null;
          const enemyTr = KINGDOM_NAMES_TR[enemyId] || enemyId;
          const enemyEn = KINGDOM_NAMES_EN[enemyId] || enemyId;
          this.addLog({
            tr: `${enemyTr} ile süren savaş barış antlaşmasıyla sona erdi.`,
            en: `The war with ${enemyEn} ended with a peace treaty.`
          }, { tone: 'good', icon: '🕊️' });
        }
      } else if (this.state.character.age >= 16 && Math.random() < 0.14) {
        const others = KINGDOMS.filter((k) => k.id !== this.state.kingdomId);
        const enemy = pickRandom(others);
        war.active = true;
        war.enemyKingdomId = enemy.id;
        war.yearsRemaining = randomInt(2, 4);
        const enemyTr = KINGDOM_NAMES_TR[enemy.id] || enemy.id;
        const enemyEn = KINGDOM_NAMES_EN[enemy.id] || enemy.id;
        this.addLog({
          tr: `Savaş davulları çalıyor! Krallığın, ${enemyTr} ile savaşa girdi.`,
          en: `War drums sound! Your kingdom has gone to war against ${enemyEn}.`
        }, { tone: 'bad', icon: '⚔️' });
      }
    }

    grantTrait(traitId) {
      const c = this.state.character;
      if (c.traits.includes(traitId)) return false;

      if (PERSONALITY_TRAIT_IDS.includes(traitId)) {
        const currentPersonality = c.traits.filter((tId) => PERSONALITY_TRAIT_IDS.includes(tId));
        if (currentPersonality.length >= MAX_PERSONALITY_TRAITS) {
          // Replace oldest personality trait so player always keeps up to 3 dynamic personality traits
          const oldest = currentPersonality[0];
          c.traits = c.traits.filter((tId) => tId !== oldest);
        }
      }

      c.traits.push(traitId);
      this.recordDeed(`trait:${traitId}`);
      return true;
    }

    grantHeirloom(heirloomId) {
      const def = getHeirloomById(heirloomId);
      if (!def) return false;
      if (!Array.isArray(this.state.dynasty.heirlooms)) {
        this.state.dynasty.heirlooms = [];
      }
      if (this.state.dynasty.heirlooms.includes(heirloomId)) return false;
      this.state.dynasty.heirlooms.push(heirloomId);
      this.recordDeed(`heirloom:${heirloomId}`);
      this.addLog({
        tr: `Nadir bir hane yadigârı kazandın: ${def.title.tr}!`,
        en: `You acquired a rare family heirloom: ${def.title.en}!`
      }, { tone: 'fame', icon: def.icon });
      return true;
    }

    commissionHeirloom(heirloomId) {
      const def = getHeirloomById(heirloomId);
      const c = this.state.character;
      if (!def || !def.commissionable) return false;
      if (!Array.isArray(this.state.dynasty.heirlooms)) {
        this.state.dynasty.heirlooms = [];
      }
      if (this.state.dynasty.heirlooms.includes(heirloomId)) return false;
      if (c.gold < def.cost || c.fame < def.minFame) return false;

      const applied = this.applyEffects({ gold: -def.cost, fame: 4 });
      this.state.dynasty.heirlooms.push(heirloomId);
      this.recordDeed(`heirloom:${heirloomId}`);
      this.addLog({
        tr: `Hanen için özel bir yadigâr yaptırdın: ${def.title.tr}.`,
        en: `You commissioned a custom family heirloom: ${def.title.en}.`
      }, { effects: applied, tone: 'fame', icon: def.icon });
      return true;
    }

    addAffliction(afflictionId) {
      const def = AFFLICTIONS[afflictionId];
      if (!def) return false;
      const list = this.state.character.afflictions;
      if (list.includes(afflictionId)) return false;
      list.push(afflictionId);
      const trName = {
        plague: 'Kara Veba',
        fever: 'Şiddetli Humma',
        infection: 'İltihaplı Yara',
        battle_wound: 'Savaş Yarası'
      }[afflictionId] || afflictionId;
      const enName = {
        plague: 'Plague',
        fever: 'High Fever',
        infection: 'Infection',
        battle_wound: 'Battle Wound'
      }[afflictionId] || afflictionId;
      this.addLog({
        tr: `${trName} pençesine düştün! Tedavi edilmezse her yıl sağlığını tüketecek.`,
        en: `You contracted ${enName}! Left untreated, it will drain your health each year.`
      }, { tone: 'bad', icon: def.icon });
      return true;
    }

    treatAffliction(afflictionId) {
      const c = this.state.character;
      const def = AFFLICTIONS[afflictionId];
      if (!def || !c.afflictions.includes(afflictionId)) return false;
      if (c.gold < def.treatCost) return false;

      const applied = this.applyEffects({ gold: -def.treatCost, health: 8, happiness: 4 });
      c.afflictions = c.afflictions.filter((id) => id !== afflictionId);
      this.addLog({
        tr: `Hekimin hazırladığı ilaçlar ve bakım sayesinde iyileştin.`,
        en: `Thanks to the apothecary’s remedies and care, you recovered fully.`
      }, { effects: applied, tone: 'good', icon: '🧪' });
      return true;
    }

    generateSpouseCandidates() {
      const c = this.state.character;
      if (c.age < 18 || (this.state.family.spouse && this.state.family.spouse.alive)) return false;

      const kingdom = getKingdomById(this.state.kingdomId);
      const wealth = getWealthTierById(this.state.family.wealthTier);
      const targetGender = c.gender === 'M' ? 'F' : 'M';
      const namePool = targetGender === 'M' ? kingdom.maleNames : kingdom.femaleNames;
      const surnamePool = kingdom.surnames.filter((s) => s !== this.state.family.surname);

      const candidates = [];
      for (let i = 0; i < 3; i += 1) {
        const first = pickRandom(namePool);
        const last = pickRandom(surnamePool.length ? surnamePool : kingdom.surnames);
        const age = Math.max(18, c.age + randomInt(-5, 5));
        const dowry = randomInt(wealth.dowryRange[0], wealth.dowryRange[1]);
        candidates.push({
          id: `cand-${Date.now()}-${i}-${Math.random().toString(36).slice(2, 5)}`,
          name: `${first} ${last}`,
          gender: targetGender,
          age,
          professionKey: pickRandom(wealth.professions),
          trait: pickRandom(PERSONALITY_TRAITS),
          dowry,
          relationship: randomInt(48, 82)
        });
      }

      this.state.family.spouseCandidates = candidates;
      return true;
    }

    marryCandidate(candidateId) {
      const c = this.state.character;
      const fam = this.state.family;
      if (c.age < 18 || (fam.spouse && fam.spouse.alive)) return false;

      const cand = fam.spouseCandidates.find((item) => item.id === candidateId);
      if (!cand) return false;
      if (cand.dowry < 0 && c.gold < Math.abs(cand.dowry)) return false;

      const applied = this.applyEffects({ gold: cand.dowry, happiness: 14, fame: 4 });
      fam.spouse = {
        roleKey: 'spouse',
        name: cand.name,
        gender: cand.gender,
        age: cand.age,
        professionKey: cand.professionKey,
        trait: cand.trait,
        relationship: clamp(cand.relationship + 10, 0, 100),
        alive: true
      };
      fam.spouseCandidates = [];
      this.recordDeed(`married:${cand.name}`);
      this.addLog({
        tr: `${cand.name} ile evlendin! Kutlamalar haneye neşe getirdi.`,
        en: `You married ${cand.name}! The wedding feast brought joy to your house.`
      }, { effects: applied, tone: 'fame', icon: '💍' });
      return true;
    }

    spawnChild(source = 'manual') {
      const fam = this.state.family;
      const kingdom = getKingdomById(this.state.kingdomId);
      const gender = Math.random() < 0.5 ? 'M' : 'F';
      const first = pickRandom(gender === 'M' ? kingdom.maleNames : kingdom.femaleNames);
      const child = {
        id: `child-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        name: `${first} ${fam.surname}`,
        gender,
        age: 0,
        trait: pickRandom(PERSONALITY_TRAITS),
        relationship: randomInt(75, 95),
        alive: true
      };
      fam.children.push(child);
      this.recordDeed(`child:${child.id}`);

      const applied = this.applyEffects({ happiness: 12, spouseRel: 8 });
      const labelTr = gender === 'M' ? 'oğlun' : 'kızın';
      const labelEn = gender === 'M' ? 'son' : 'daughter';
      this.addLog({
        tr: `Bir ${labelTr} dünyaya geldi: ${child.name}!`,
        en: `A ${labelEn} was born to you: ${child.name}!`
      }, { effects: applied, tone: 'good', icon: '👶' });
      return child;
    }

    tryForChild() {
      const c = this.state.character;
      const fam = this.state.family;
      if (!fam.spouse || !fam.spouse.alive) return false;
      if (fam.triedForChildThisYear) return false;
      if (c.age < 18 || c.age > 52 || fam.spouse.age > 48) return false;

      fam.triedForChildThisYear = true;
      if (Math.random() < 0.58) {
        this.spawnChild('manual');
      } else {
        const applied = this.applyEffects({ spouseRel: 3, happiness: 2 });
        this.addLog({
          tr: `Eşin ${fam.spouse.name} ile bir çocuk için dua ettiniz, ancak bu yıl kısmet olmadı.`,
          en: `You and ${fam.spouse.name} hoped for a child, though none came this year.`
        }, { effects: applied, tone: 'neutral', icon: '🕯️' });
      }
      return true;
    }

    enrollEducation(trackId) {
      const c = this.state.character;
      if (c.age < 6 || c.age > 17) return false;
      const track = getEducationById(trackId);
      if (!track || !track.wealthTiers.includes(this.state.family.wealthTier)) return false;
      if (c.age < track.minAge || c.age > track.maxAge) return false;

      c.education.activeId = track.id;
      c.education.yearsStudied = 0;
      this.addLog({
        tr: `${track.title.tr} eğitimine başladın.`,
        en: `You began ${track.title.en}.`
      }, { tone: 'good', icon: track.icon || '📜' });
      return true;
    }

    joinCareerTrack(trackId) {
      const track = getTrackById(trackId);
      if (!track || !track.canJoin(this.state)) return false;

      const c = this.state.character;
      const firstRank = track.ranks[0];
      c.career = {
        trackId: track.id,
        rankIndex: 0,
        yearsInRank: 0,
        totalYearsWorked: (c.career && c.career.totalYearsWorked) || 0,
        effort: 50
      };
      c.professionId = firstRank.id;
      this.recordDeed(`career:${firstRank.id}`);
      const rTr = getLocalizedRankTitle(firstRank, this.state.kingdomId, 'tr');
      const rEn = getLocalizedRankTitle(firstRank, this.state.kingdomId, 'en');
      this.addLog({
        tr: `${track.title.tr} kariyerine ${rTr} olarak başladın (yıllık ${firstRank.yearlyWage} altın).`,
        en: `You joined the ${track.title.en} as a ${rEn} (${firstRank.yearlyWage} gold/year).`
      }, { tone: 'fame', icon: track.icon });
      return true;
    }

    workHarder() {
      const c = this.state.character;
      if (!c.career || !c.career.trackId || c.workedHardThisYear || c.health < 15) return false;
      c.workedHardThisYear = true;
      c.career.effort = clamp(c.career.effort + 18, 0, 100);
      const track = getTrackById(c.career.trackId);
      const skillGain = track ? { [track.primarySkill]: 2 } : {};
      const applied = this.applyEffects({ health: -4, happiness: -2, skills: skillGain });
      this.addLog({
        tr: `İşinde ekstra çaba göstererek ustalarının ve üstlerinin dikkatini çektin.`,
        en: `You put in extra hours at your post, impressing your superiors.`
      }, { effects: applied, tone: 'good', icon: '💪' });
      return true;
    }

    addLog(text, { effects = null, tone = 'neutral', icon = '' } = {}) {
      const entry = {
        id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        year: this.state.year,
        age: this.state.character.age,
        icon,
        text,
        effects,
        tone
      };
      this.state.log.push(entry);
      if (this.state.log.length > 150) {
        this.state.log.shift();
      }
    }

    setActiveEvent(eventId) {
      this.state.activeEventId = eventId;
      if (eventId) {
        this.state.lastEventId = eventId;
        if (!Array.isArray(this.state.recentEventIds)) {
          this.state.recentEventIds = [];
        }
        this.state.recentEventIds.push(eventId);
        if (this.state.recentEventIds.length > 6) {
          this.state.recentEventIds.shift();
        }
        this.state.yearsSinceEvent = 0;
        if (!this.state.seenEventIds.includes(eventId)) {
          this.state.seenEventIds.push(eventId);
        }
      }
    }

    consumeAction() {
      if (this.state.actionsRemaining <= 0) return false;
      this.state.actionsRemaining -= 1;
      return true;
    }

    setTaxRate(rateId) {
      if (!canGovernRealm(this.state)) return false;
      if (!['low', 'medium', 'high'].includes(rateId)) return false;
      this.state.realm.taxRate = rateId;
      return true;
    }

    setGarrison(levelId) {
      if (!canGovernRealm(this.state)) return false;
      if (!['small', 'medium', 'large'].includes(levelId)) return false;
      this.state.realm.garrison = levelId;
      return true;
    }

    issueDecree(decreeId) {
      if (!canGovernRealm(this.state)) return false;
      const decree = getDecreeById(decreeId);
      if (!decree) return false;
      const rank = getTitleById(this.state.character.titleId).rank;
      if (rank < decree.minRank) return false;
      const cd = this.state.realm.decreeCooldowns[decree.id] || 0;
      if (cd > 0 || this.state.character.gold < decree.cost) return false;

      const outcome = decree.execute(this.state);
      this.state.realm.decreeCooldowns[decree.id] = decree.cooldown;
      if (typeof outcome.unrestDelta === 'number') {
        this.state.realm.unrest = clamp(this.state.realm.unrest + outcome.unrestDelta, 0, 100);
      }
      const applied = this.applyEffects(outcome.effects || {});
      this.recordDeed(`decree:${decree.id}`);
      this.addLog(outcome.text, {
        effects: applied,
        tone: outcome.tone || 'good',
        icon: decree.icon || '📜'
      });
      return true;
    }

    processYearlyGovernanceMilestones() {
      if (!this.state.realm) {
        this.state.realm = { taxRate: 'medium', garrison: 'small', unrest: 10, decreeCooldowns: {} };
      }

      for (const key of Object.keys(this.state.realm.decreeCooldowns)) {
        if (this.state.realm.decreeCooldowns[key] > 0) {
          this.state.realm.decreeCooldowns[key] -= 1;
        }
      }

      if (!canGovernRealm(this.state)) return;

      const summary = getRealmFinanceSummary(this.state);
      let extraUnrest = 0;
      if (this.state.worldCrisis && this.state.worldCrisis.id === 'famine') extraUnrest += 6;
      if ((this.state.character.royalFavor || 0) < 30) extraUnrest += 4;
      if (this.state.seasonId === 'tax') extraUnrest += 3;
      this.state.realm.unrest = clamp(this.state.realm.unrest + summary.unrestDelta + extraUnrest, 0, 100);
    }

    processYearlyEconomy() {
      const c = this.state.character;
      const career = c.career;

      let annualWage = 0;
      if (career && career.trackId) {
        const rankDef = getCurrentRankDef(career);
        if (rankDef) annualWage = rankDef.yearlyWage;
      }

      let annualEstateNet = 0;
      for (const prop of (this.state.estates || [])) {
        annualEstateNet += getNetYearlyIncome(prop);
      }

      let annualRealmNet = 0;
      if (canGovernRealm(this.state)) {
        annualRealmNet = getRealmFinanceSummary(this.state).net;
      }

      const crisisId = this.state.worldCrisis && this.state.worldCrisis.id;
      const heirlooms = (this.state.dynasty && this.state.dynasty.heirlooms) || [];

      if (crisisId === 'plague') {
        annualWage *= 0.75;
        annualEstateNet *= 0.8;
      } else if (crisisId === 'golden_age') {
        annualWage *= 1.25;
        annualEstateNet *= 1.25;
      } else if (crisisId === 'famine') {
        annualEstateNet *= 1.25;
      }

      if (heirlooms.includes('merchant_ledger')) {
        annualWage *= 1.15;
        annualEstateNet *= 1.15;
      }

      let annualExpenses = 0;
      if (c.age >= 16) {
        const livingMap = {
          Destitute: 3,
          Peasant: 5,
          Artisan: 10,
          Merchant: 20,
          Burgher: 20,
          Noble: 38
        };
        const baseLiving = livingMap[c.socialClass] || 5;
        const dependents = (this.state.family.spouse && this.state.family.spouse.alive ? 1 : 0)
          + this.state.family.children.filter((ch) => ch.alive && ch.age < 16).length;
        let livingExpense = baseLiving + dependents * 2;
        if (career && career.trackId === 'scholar_track' && career.rankIndex <= 1) {
          livingExpense *= 0.4;
        }
        if (crisisId === 'famine') livingExpense *= 1.6;
        if (crisisId === 'harsh_winter') livingExpense *= 1.3;
        const isHardcore = this.state.gameMode === 'hardcore_peasant';
        const tithe = annualWage * (isHardcore ? 0.15 : 0.1);
        const lordTax = getTitleById(c.titleId).rank === 0 ? (isHardcore ? 6 : 3) : 0;
        annualExpenses = livingExpense + tithe + lordTax;
      }

      const netYearly = Math.round(annualWage + annualEstateNet + annualRealmNet - annualExpenses);
      if (netYearly !== 0) {
        c.gold = Math.max(0, c.gold + netYearly);
        this.updatePeakGold();
      }
    }

    processYearlyWorldCrisis() {
      if (!this.state.worldCrisis) {
        this.state.worldCrisis = { id: null, yearsRemaining: 0 };
      }
      const wc = this.state.worldCrisis;
      const heirlooms = (this.state.dynasty && this.state.dynasty.heirlooms) || [];

      if (wc.id) {
        wc.yearsRemaining -= 1;

        if (wc.id === 'plague' && this.state.character.afflictions.length === 0) {
          let plagueChance = heirlooms.includes('healers_amulet') ? 0.06 : 0.16;
          if (this.state.character.health >= 75) plagueChance *= 0.75;
          if (Math.random() < plagueChance) {
            this.addAffliction(Math.random() < 0.65 ? 'plague' : 'fever');
          }
        }

        if (wc.yearsRemaining <= 0) {
          const oldDef = getCrisisById(wc.id);
          wc.id = null;
          wc.yearsRemaining = 0;
          if (oldDef) {
            this.addLog({
              tr: `${oldDef.title.tr} dönemi sona erdi; diyar yeniden nefes aldı.`,
              en: `The ${oldDef.title.en} has finally passed across the realm.`
            }, { tone: 'neutral', icon: oldDef.icon });
          }
        }
      } else if (this.state.character.age >= 6 && Math.random() < 0.16) {
        const picked = pickRandom(WORLD_CRISES);
        wc.id = picked.id;
        wc.yearsRemaining = randomInt(1, 3);
        this.addLog({
          tr: `Diyar çapında ${picked.title.tr} başladı! (${wc.yearsRemaining} yıl) — ${picked.effectText.tr}.`,
          en: `A realm-wide ${picked.title.en} has begun! (${wc.yearsRemaining} yr) — ${picked.effectText.en}.`
        }, { tone: picked.tone === 'good' ? 'good' : 'bad', icon: picked.icon });
      }
    }

    processYearlyHeirlooms() {
      const heirlooms = (this.state.dynasty && this.state.dynasty.heirlooms) || [];
      if (heirlooms.length === 0) return;

      const bonus = {};
      if (heirlooms.includes('ancestral_sword')) bonus.skills = { combat: 1 };
      if (heirlooms.includes('signet_ring')) {
        bonus.fame = (bonus.fame || 0) + 2;
        bonus.royalFavor = (bonus.royalFavor || 0) + 2;
      }
      if (heirlooms.includes('healers_amulet')) bonus.health = 3;
      if (heirlooms.includes('war_banner')) bonus.fame = (bonus.fame || 0) + 3;

      this.applyEffects(bonus);
    }

    advanceYear() {
      this.state.year += 1;
      this.state.character.age += 1;
      this.state.dynasty.totalYears = (this.state.dynasty.totalYears || 0) + 1;
      this.state.yearsSinceEvent = (this.state.yearsSinceEvent || 0) + 1;
      this.state.actionsRemaining = this.state.actionsPerYear;
      this.state.family.triedForChildThisYear = false;
      this.state.character.courtActionUsedThisYear = false;
      this.state.character.workedHardThisYear = false;
      this.state.seasonId = pickRandom(SEASON_IDS);

      this.processYearlyWorldCrisis();
      this.processYearlyEconomy();
      this.ageFamilyMembers();
      this.processYearlyEducation();
      this.processYearlyCareerMilestones();
      this.processYearlyEstateWear();
      this.processYearlyGovernanceMilestones();
      this.processYearlyHeirlooms();
      this.processYearlyWar();
      this.processYearlyAfflictions();
    }

    processYearlyAfflictions() {
      const c = this.state.character;
      if (c.afflictions.length > 0) {
        let totalDrain = 0;
        for (const id of c.afflictions) {
          const def = AFFLICTIONS[id];
          if (def) totalDrain += def.drain;
        }
        if (totalDrain > 0) {
          const applied = this.applyEffects({ health: -totalDrain });
          this.addLog({
            tr: `Tedavi edilmeyen rahatsızlıkların bedenini yıprattı.`,
            en: `Your untreated afflictions drained your strength this year.`
          }, { effects: applied, tone: 'bad', icon: '🩸' });
        }
      }

      // Small ambient risk of illness during harsh winter or older age
      if (c.afflictions.length === 0 && c.age >= 12) {
        const heirlooms = (this.state.dynasty && this.state.dynasty.heirlooms) || [];
        let risk = (this.state.seasonId === 'winter' ? 0.05 : 0.018) + (c.age >= 52 ? 0.03 : 0);
        if (heirlooms.includes('healers_amulet')) risk *= 0.55;
        if (c.health >= 78) risk *= 0.75;
        if (Math.random() < risk) {
          const roll = Math.random();
          this.addAffliction(roll < 0.1 ? 'plague' : (roll < 0.65 ? 'fever' : 'infection'));
        }
      }
    }

    processYearlyEducation() {
      const c = this.state.character;
      if (!c.education.activeId) return;

      const track = getEducationById(c.education.activeId);
      if (!track) {
        c.education.activeId = null;
        return;
      }

      if (c.age > 17) {
        c.education.activeId = null;
        c.education.yearsStudied = 0;
        return;
      }

      this.applyEffects({
        gold: track.yearlyGold || 0,
        skills: track.yearlySkill || {}
      });

      c.education.yearsStudied += 1;
      if (c.education.yearsStudied >= (track.yearsRequired || 2)) {
        if (!c.education.completed.includes(track.id)) {
          c.education.completed.push(track.id);
        }
        this.recordDeed(`edu:${track.id}`);
        const bonus = this.applyEffects({ skills: track.completionBonus || {}, fame: 3 });
        this.addLog({
          tr: `${track.title.tr} eğitimini başarıyla tamamladın!`,
          en: `You completed your ${track.title.en} training!`
        }, { effects: bonus, tone: 'fame', icon: track.icon || '🎓' });
        c.education.activeId = null;
        c.education.yearsStudied = 0;
      }
    }

    processYearlyCareerMilestones() {
      const c = this.state.character;
      const career = c.career;

      if (career && career.trackId) {
        const track = getTrackById(career.trackId);
        const rankDef = getCurrentRankDef(career);
        if (track && rankDef) {
          career.yearsInRank += 1;
          career.totalYearsWorked += 1;

          // Yearly on-the-job skill growth
          this.applyEffects({ skills: { [track.primarySkill]: 2 } });

          // Annual promotion check
          const nextRank = getNextRankDef(career);
          if (nextRank && nextRank.canPromote(this.state)) {
            const promoChance = Math.min(0.9, 0.35 + (career.effort / 100) * 0.5);
            if (Math.random() < promoChance) {
              career.rankIndex += 1;
              career.yearsInRank = 0;
              career.effort = Math.max(45, career.effort - 15);
              c.professionId = nextRank.id;
              this.recordDeed(`career:${nextRank.id}`);
              const promoBonus = this.applyEffects({ fame: 6, happiness: 8 });
              const nrTr = getLocalizedRankTitle(nextRank, this.state.kingdomId, 'tr');
              const nrEn = getLocalizedRankTitle(nextRank, this.state.kingdomId, 'en');
              this.addLog({
                tr: `Tebrikler! ${nrTr} rütbesine terfi ettin (yıllık ${nextRank.yearlyWage} altın).`,
                en: `Promoted! You rose to the rank of ${nrEn} (${nextRank.yearlyWage} gold/year).`
              }, { effects: promoBonus, tone: 'fame', icon: track.icon });
            }
          }

          career.effort = clamp(career.effort - 4, 20, 100);
        }
      }
    }

    ageFamilyMembers() {
      const fam = this.state.family;
      const adults = [fam.father, fam.mother, fam.spouse].filter(Boolean);

      for (const member of adults) {
        if (!member.alive) continue;
        member.age += 1;

        if (member.age >= 58) {
          const deathChance = (member.age - 56) * 0.035;
          if (Math.random() < deathChance) {
            member.alive = false;
            const grief = member.relationship >= 50 ? -12 : -5;
            const applied = this.applyEffects({ happiness: grief });
            const roleTr = member.roleKey === 'father' ? 'Baban' : (member.roleKey === 'mother' ? 'Annen' : 'Eşin');
            const roleEn = member.roleKey === 'father' ? 'father' : (member.roleKey === 'mother' ? 'mother' : 'spouse');
            this.addLog({
              tr: `${roleTr} ${member.name}, ${member.age} yaşında hayata gözlerini yumdu.`,
              en: `Your ${roleEn}, ${member.name}, passed away at age ${member.age}.`
            }, { effects: applied, tone: 'bad', icon: '🕯️' });
          }
        }
      }

      for (const child of fam.children) {
        if (!child.alive) continue;
        child.age += 1;
      }

      // Random natural pregnancy when married
      if (
        fam.spouse
        && fam.spouse.alive
        && fam.children.length < 6
        && this.state.character.age >= 18
        && this.state.character.age <= 48
        && fam.spouse.age <= 44
        && Math.random() < 0.16
      ) {
        this.spawnChild('random');
      }
    }

    recordDeceasedGeneration() {
      const c = this.state.character;
      if (!Array.isArray(this.state.dynasty.lineage)) {
        this.state.dynasty.lineage = [];
      }
      this.state.dynasty.lineage.unshift({
        generation: this.state.dynasty.generation,
        name: c.name,
        gender: c.gender,
        titleId: c.highestTitleId || c.titleId,
        age: c.age,
        peakGold: this.state.dynasty.peakGold,
        deedsCount: this.state.dynasty.deeds.length,
        causeOfDeath: this.state.causeOfDeath,
        yearDied: this.state.year
      });
    }

    checkMortality() {
      const c = this.state.character;
      if (!this.state.alive) return true;

      if (c.health <= 0) {
        this.state.alive = false;
        const hasPlague = c.afflictions.includes('plague');
        this.state.causeOfDeath = hasPlague
          ? {
            tr: 'Kara Veba bedenini tüketti ve ömrüne son verdi.',
            en: 'The Plague consumed your strength and brought your life to an end.'
          }
          : {
            tr: 'Bedenin hastalıkların, yaraların ve çağın ağırlığına daha fazla dayanamadı.',
            en: 'Your body succumbed to illness, wounds, and the harshness of the age.'
          };
        this.state.activeEventId = null;
        this.recordDeceasedGeneration();
        this.addLog({
          tr: `${c.age} yaşında ${c.name} hayata veda etti.`,
          en: `At age ${c.age}, ${c.name} passed away.`
        }, { tone: 'bad', icon: '⚰️' });
        return true;
      }

      if (c.age >= 62) {
        let naturalDeathChance = (c.age - 61) * 0.022;
        if (c.health >= 70) naturalDeathChance *= 0.65;
        if (Math.random() < naturalDeathChance) {
          this.state.alive = false;
          this.state.causeOfDeath = {
            tr: 'Uzun bir ömrün ardından uykunda huzur içinde hayata veda ettin.',
            en: 'You passed peacefully in your sleep after a long life.'
          };
          this.state.activeEventId = null;
          this.recordDeceasedGeneration();
          this.addLog({
            tr: `${c.age} yaşında ${c.name} yaşlılıktan huzur içinde vefat etti.`,
            en: `At age ${c.age}, ${c.name} died peacefully of old age.`
          }, { tone: 'neutral', icon: '🕯️' });
          return true;
        }
      }

      return false;
    }

    getInheritedGold() {
      return Math.floor(this.state.character.gold * (1 - INHERITANCE_TAX_RATE));
    }

    continueAsHeir(childId) {
      const oldState = this.state;
      if (oldState.alive) return false;

      const heir = oldState.family.children.find((ch) => ch.id === childId && ch.alive);
      if (!heir) return false;

      const inheritedGold = this.getInheritedGold();
      const taxPaid = oldState.character.gold - inheritedGold;
      const nextGen = (oldState.dynasty.generation || 1) + 1;
      const oldChar = oldState.character;
      const oldSpouse = oldState.family.spouse;

      const prevIsMale = oldChar.gender === 'M';
      const newFather = prevIsMale
        ? {
          roleKey: 'father',
          name: oldChar.name,
          age: oldChar.age,
          professionKey: 'landed_knight',
          relationship: heir.relationship,
          alive: false
        }
        : (oldSpouse ? { ...oldSpouse, roleKey: 'father' } : null);

      const newMother = !prevIsMale
        ? {
          roleKey: 'mother',
          name: oldChar.name,
          age: oldChar.age,
          professionKey: 'courtier',
          relationship: heir.relationship,
          alive: false
        }
        : (oldSpouse ? { ...oldSpouse, roleKey: 'mother' } : null);

      const baseSkill = Math.min(20, Math.floor(heir.age * 0.8));

      this.state = {
        version: 5,
        gameMode: oldState.gameMode || 'historical',
        alive: true,
        causeOfDeath: null,
        year: oldState.year,
        yearsSinceEvent: 0,
        actionsPerYear: 2,
        actionsRemaining: 2,
        kingdomId: oldState.kingdomId,
        region: oldState.region,
        birthSummary: oldState.birthSummary || { kingdomPct: 15, classPct: 75, combinedPct: 11.25 },
        seasonId: oldState.seasonId,
        war: { ...(oldState.war || { active: false, enemyKingdomId: null, yearsRemaining: 0 }) },
        worldCrisis: { ...(oldState.worldCrisis || { id: null, yearsRemaining: 0 }) },
        dynasty: {
          generation: nextGen,
          totalYears: oldState.dynasty.totalYears || oldChar.age,
          peakGold: inheritedGold,
          deeds: [],
          lineage: Array.isArray(oldState.dynasty.lineage) ? [...oldState.dynasty.lineage] : [],
          heirlooms: Array.isArray(oldState.dynasty.heirlooms) ? [...oldState.dynasty.heirlooms] : []
        },
        realm: {
          taxRate: (oldState.realm && oldState.realm.taxRate) || 'medium',
          garrison: (oldState.realm && oldState.realm.garrison) || 'small',
          unrest: Math.max(10, Math.floor(((oldState.realm && oldState.realm.unrest) || 10) * 0.7)),
          decreeCooldowns: {}
        },
        family: {
          surname: oldState.family.surname,
          wealthTier: oldState.family.wealthTier,
          father: newFather || {
            roleKey: 'father',
            name: oldChar.name,
            age: oldChar.age,
            professionKey: 'tenant_farmer',
            relationship: 70,
            alive: false
          },
          mother: newMother || {
            roleKey: 'mother',
            name: oldChar.name,
            age: oldChar.age,
            professionKey: 'tenant_farmer',
            relationship: 70,
            alive: false
          },
          spouse: null,
          children: [],
          spouseCandidates: [],
          triedForChildThisYear: false
        },
        character: {
          name: heir.name,
          gender: heir.gender,
          birthClass: oldChar.socialClass,
          socialClass: oldChar.socialClass,
          titleId: getInheritedTitleId(oldState),
          highestTitleId: getInheritedTitleId(oldState),
          royalFavor: Math.floor((oldChar.royalFavor || 0) * 0.5),
          alliances: 0,
          courtActionUsedThisYear: false,
          workedHardThisYear: false,
          age: heir.age,
          gold: inheritedGold,
          goldFraction: 0,
          health: randomInt(84, 96),
          happiness: randomInt(64, 80),
          fame: Math.floor(oldChar.fame * 0.35),
          traits: [heir.trait],
          afflictions: [],
          skills: {
            literacy: baseSkill,
            combat: baseSkill,
            craftsmanship: baseSkill,
            stewardship: baseSkill
          },
          education: {
            activeId: null,
            yearsStudied: 0,
            completed: []
          },
          career: {
            trackId: null,
            rankIndex: 0,
            yearsInRank: 0,
            totalYearsWorked: 0,
            effort: 50
          },
          professionId: null
        },
        estates: (oldState.estates || []).map((p) => ({ ...p })),
        activeEventId: null,
        recentEventIds: [],
        seenEventIds: [],
        log: [
          {
            id: `log-${Date.now()}-heir`,
            year: oldState.year,
            age: heir.age,
            icon: '👑',
            text: {
              tr: `${nextGen}. nesil varis ${heir.name} olarak hanenin başına geçtin. ${taxPaid} altın veraset vergisi sonrası ${inheritedGold} altın miras aldın.`,
              en: `You continue the dynasty as generation ${nextGen} heir ${heir.name}, inheriting ${inheritedGold} gold after ${taxPaid} gold in royal inheritance tax.`
            },
            effects: null,
            tone: 'fame'
          }
        ]
      };

      this.notify();
      return true;
    }

    save() {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
        this.hasSave = true;
      } catch {
        // Ignore storage errors.
      }
    }

    load() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return null;
        const parsed = JSON.parse(raw);
        if (
          !parsed
          || parsed.version !== 5
          || !parsed.character
          || !parsed.family
          || !parsed.dynasty
          || !parsed.character.skills
          || !parsed.character.afflictions
        ) {
          return null;
        }
        if (!Array.isArray(parsed.estates)) {
          parsed.estates = [];
        }
        if (!parsed.character.titleId) {
          parsed.character.titleId = parsed.family.wealthTier === 'Noble' ? 'knight' : 'commoner';
        }
        if (typeof parsed.character.royalFavor !== 'number') {
          parsed.character.royalFavor = 10;
        }
        if (typeof parsed.character.alliances !== 'number') {
          parsed.character.alliances = 0;
        }
        if (!parsed.war) {
          parsed.war = { active: false, enemyKingdomId: null, yearsRemaining: 0 };
        }
        if (!parsed.realm) {
          parsed.realm = { taxRate: 'medium', garrison: 'small', unrest: 10, decreeCooldowns: {} };
        }
        if (!Array.isArray(parsed.dynasty.lineage)) {
          parsed.dynasty.lineage = [];
        }
        if (typeof parsed.dynasty.totalYears !== 'number') {
          parsed.dynasty.totalYears = parsed.character.age || 0;
        }
        if (!parsed.character.career) {
          parsed.character.career = {
            trackId: null,
            rankIndex: 0,
            yearsInRank: 0,
            totalYearsWorked: 0,
            effort: 50
          };
        }
        if (!parsed.birthSummary) {
          parsed.birthSummary = { kingdomPct: 15, classPct: 75, combinedPct: 11.25 };
        }
        if (!parsed.gameMode) {
          parsed.gameMode = 'historical';
        }
        if (typeof parsed.yearsSinceEvent !== 'number') {
          parsed.yearsSinceEvent = 0;
        }
        if (!Array.isArray(parsed.dynasty.heirlooms)) {
          parsed.dynasty.heirlooms = [];
        }
        if (!parsed.worldCrisis) {
          parsed.worldCrisis = { id: null, yearsRemaining: 0 };
        } else if (typeof parsed.worldCrisis.yearsRemaining !== 'number') {
          parsed.worldCrisis.yearsRemaining = parsed.worldCrisis.monthsRemaining
            ? Math.max(1, Math.ceil(parsed.worldCrisis.monthsRemaining / 12))
            : 0;
        }
        if (!parsed.character.birthClass) {
          parsed.character.birthClass = parsed.family.wealthTier || parsed.character.socialClass;
        }
        if (!parsed.character.highestTitleId) {
          parsed.character.highestTitleId = parsed.character.titleId;
        }
        if (!Array.isArray(parsed.recentEventIds)) {
          parsed.recentEventIds = [];
        }
        return parsed;
      } catch {
        return null;
      }
    }
  }

  App.state = {
    KINGDOMS,
    WEALTH_TIERS,
    AFFLICTIONS,
    SEASON_IDS,
    INHERITANCE_TAX_RATE,
    clamp,
    createInitialState,
    gameStore: new GameStore()
  };
})(window.AshAndCrown = window.AshAndCrown || {});
