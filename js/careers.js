(function (App) {
  const LIFE_STAGES = {
    childhood: { id: 'childhood', minAge: 0, maxAge: 11 },
    youth: { id: 'youth', minAge: 12, maxAge: 17 },
    adulthood: { id: 'adulthood', minAge: 18, maxAge: 54 },
    elder: { id: 'elder', minAge: 55, maxAge: 150 }
  };

  function getLifeStage(age) {
    if (age <= 11) return LIFE_STAGES.childhood;
    if (age <= 17) return LIFE_STAGES.youth;
    if (age <= 54) return LIFE_STAGES.adulthood;
    return LIFE_STAGES.elder;
  }

  const SKILLS = [
    { id: 'literacy', icon: '📖' },
    { id: 'combat', icon: '⚔️' },
    { id: 'craftsmanship', icon: '⚒️' },
    { id: 'stewardship', icon: '⚖️' }
  ];

  const EDUCATION_TRACKS = [
    {
      id: 'work_fields_youth',
      icon: '🌾',
      title: { tr: 'Tarlada Çalış', en: 'Work the Fields' },
      type: { tr: 'Emek', en: 'Labor' },
      description: {
        tr: 'Şafaktan gün batımına toprak ve sürülerle ilgilenerek tecrübe ve mütevazı sikke kazan.',
        en: 'Tend soil and livestock from dawn to dusk for modest coin and grit.'
      },
      wealthTiers: ['Destitute', 'Peasant'],
      minAge: 6,
      maxAge: 17,
      yearsRequired: 2,
      yearlySkill: { craftsmanship: 3, stewardship: 2 },
      yearlyGold: 2,
      completionBonus: { craftsmanship: 5, stewardship: 3 }
    },
    {
      id: 'apprentice_blacksmith',
      icon: '🔨',
      title: { tr: 'Demirci Çırağı', en: 'Blacksmith Apprentice' },
      type: { tr: 'Çıraklık', en: 'Apprenticeship' },
      description: {
        tr: 'Köy demircisinin yanında körük çekip kızgın demir dövmeyi öğren.',
        en: 'Work the bellows and hammer iron under the village smith.'
      },
      wealthTiers: ['Destitute', 'Peasant', 'Artisan'],
      minAge: 10,
      maxAge: 17,
      yearsRequired: 2,
      yearlySkill: { craftsmanship: 6, combat: 2 },
      yearlyGold: 3,
      completionBonus: { craftsmanship: 8, combat: 4 }
    },
    {
      id: 'apprentice_tailor',
      icon: '🧵',
      title: { tr: 'Terzi & Dokumacı Çırağı', en: 'Tailor & Weaver Apprentice' },
      type: { tr: 'Çıraklık', en: 'Apprenticeship' },
      description: {
        tr: 'Kasaba atölyesinde dokuma tezgâhı, iğne ve hesap defterinde ustalaş.',
        en: 'Master loom, needle, and ledger at a town workshop.'
      },
      wealthTiers: ['Peasant', 'Artisan', 'Merchant'],
      minAge: 10,
      maxAge: 17,
      yearsRequired: 2,
      yearlySkill: { craftsmanship: 6, stewardship: 3 },
      yearlyGold: 3,
      completionBonus: { craftsmanship: 8, stewardship: 5 }
    },
    {
      id: 'study_literacy',
      icon: '📜',
      title: { tr: 'Okuryazarlık & Latince', en: 'Study Literacy & Latin' },
      type: { tr: 'Eğitim', en: 'Education' },
      description: {
        tr: 'Özel hoca veya manastır âliminden okuma, yazma ve hesap tutmayı öğren.',
        en: 'Learn reading, writing, and accounts from a hired tutor or abbey scholar.'
      },
      wealthTiers: ['Artisan', 'Merchant', 'Noble'],
      minAge: 6,
      maxAge: 17,
      yearsRequired: 2,
      yearlySkill: { literacy: 7, stewardship: 3 },
      yearlyGold: 0,
      completionBonus: { literacy: 10, stewardship: 4 }
    },
    {
      id: 'study_theology',
      icon: '⛪',
      title: { tr: 'İlahiyat & Hukuk', en: 'Study Theology & Canon Law' },
      type: { tr: 'Eğitim', en: 'Education' },
      description: {
        tr: 'Katedral okullarında kutsal metinler, hitabet ve hukuk üzerine tartış.',
        en: 'Debate scripture, rhetoric, and law in cathedral schools.'
      },
      wealthTiers: ['Merchant', 'Noble'],
      minAge: 8,
      maxAge: 17,
      yearsRequired: 2,
      yearlySkill: { literacy: 6, stewardship: 5 },
      yearlyGold: 0,
      completionBonus: { literacy: 9, stewardship: 7 }
    },
    {
      id: 'train_swordsmanship',
      icon: '🗡️',
      title: { tr: 'Kılıç & Binicilik Talimi', en: 'Swordsmanship & Riding' },
      type: { tr: 'Eğitim', en: 'Education' },
      description: {
        tr: 'Silah ustası gözetiminde her gün kılıç, kalkan ve binek talimi yap.',
        en: 'Drill daily with blade, shield, and destrier under a master-at-arms.'
      },
      wealthTiers: ['Merchant', 'Noble'],
      minAge: 8,
      maxAge: 17,
      yearsRequired: 2,
      yearlySkill: { combat: 8 },
      yearlyGold: 0,
      completionBonus: { combat: 12 }
    },
    {
      id: 'study_etiquette',
      icon: '👑',
      title: { tr: 'Saray Adabı & İdare', en: 'Court Etiquette & Stewardship' },
      type: { tr: 'Eğitim', en: 'Education' },
      description: {
        tr: 'Yüksek zümre için arma bilimi, diplomasi ve mülk yönetimi öğren.',
        en: 'Learn heraldry, diplomacy, and estate management for high society.'
      },
      wealthTiers: ['Merchant', 'Noble'],
      minAge: 8,
      maxAge: 17,
      yearsRequired: 2,
      yearlySkill: { stewardship: 8, literacy: 3 },
      yearlyGold: 0,
      completionBonus: { stewardship: 10, literacy: 5 }
    }
  ];

  /* ===================== MULTI-TIER CAREER LADDERS ===================== */
  const CAREER_TRACKS = [
    {
      id: 'peasant_track',
      icon: '🌾',
      title: { tr: 'Köylü & Çiftçi Yolu', en: 'Peasant & Agrarian Track' },
      primarySkill: 'craftsmanship',
      entryText: { tr: '16+ Yaş • Herkese açık', en: 'Age 16+ • Open to all' },
      canJoin: (state) => state.character.age >= 16,
      ranks: [
        {
          id: 'field_hand',
          title: { tr: 'Tarla Irgatı', en: 'Field Hand' },
          yearlyWage: 8,
          minYearsPrev: 0,
          reqText: { tr: 'Giriş rütbesi', en: 'Entry rank' },
          canPromote: () => true
        },
        {
          id: 'tenant_farmer',
          title: { tr: 'Ortakçı Çiftçi', en: 'Tenant Farmer' },
          yearlyWage: 16,
          minYearsPrev: 3,
          reqText: { tr: '3 yıl tecrübe • Zanaat 12+', en: '3 yrs exp • Craft 12+' },
          canPromote: (s) => s.character.career.yearsInRank >= 3 && s.character.skills.craftsmanship >= 12
        },
        {
          id: 'bailiff',
          title: { tr: 'Malikâne Kâhyası', en: 'Manor Bailiff' },
          yearlyWage: 32,
          minYearsPrev: 4,
          reqText: { tr: '4 yıl tecrübe • İdare 22+, Okuryazarlık 10+', en: '4 yrs exp • Steward 22+, Literacy 10+' },
          canPromote: (s) => s.character.career.yearsInRank >= 4
            && s.character.skills.stewardship >= 22
            && s.character.skills.literacy >= 10
        }
      ]
    },
    {
      id: 'craft_track',
      icon: '⚒️',
      title: { tr: 'Zanaat & Lonca Yolu', en: 'Craft & Guild Track' },
      primarySkill: 'craftsmanship',
      entryText: {
        tr: '16+ Yaş • Zanaatkâr+ veya Zanaat 10+ / Çıraklık',
        en: 'Age 16+ • Artisan+ or Craft 10+ / Apprenticeship'
      },
      canJoin: (state) => {
        const c = state.character;
        const doneApp = c.education.completed.includes('apprentice_blacksmith')
          || c.education.completed.includes('apprentice_tailor');
        return c.age >= 16 && (
          ['Artisan', 'Merchant', 'Noble'].includes(state.family.wealthTier)
          || c.skills.craftsmanship >= 10
          || doneApp
        );
      },
      ranks: [
        {
          id: 'guild_apprentice',
          title: { tr: 'Atölye Çırağı', en: 'Guild Apprentice' },
          yearlyWage: 10,
          minYearsPrev: 0,
          reqText: { tr: 'Giriş rütbesi', en: 'Entry rank' },
          canPromote: () => true
        },
        {
          id: 'journeyman',
          title: { tr: 'Lonca Kalfası', en: 'Journeyman' },
          yearlyWage: 22,
          minYearsPrev: 3,
          reqText: { tr: '3 yıl tecrübe • Zanaat 20+', en: '3 yrs exp • Craft 20+' },
          canPromote: (s) => s.character.career.yearsInRank >= 3 && s.character.skills.craftsmanship >= 20
        },
        {
          id: 'master_artisan',
          title: { tr: 'Usta Zanaatkâr', en: 'Master Artisan' },
          yearlyWage: 44,
          minYearsPrev: 4,
          reqText: { tr: '4 yıl tecrübe • Zanaat 38+, 40g', en: '4 yrs exp • Craft 38+, 40g' },
          canPromote: (s) => s.character.career.yearsInRank >= 4
            && s.character.skills.craftsmanship >= 38
            && s.character.gold >= 40
        },
        {
          id: 'guildmaster',
          title: { tr: 'Lonca Üstadı', en: 'Guildmaster' },
          yearlyWage: 78,
          minYearsPrev: 5,
          reqText: { tr: '5 yıl tecrübe • Zanaat 55+, İdare 35+, Şöhret 35+', en: '5 yrs exp • Craft 55+, Steward 35+, Fame 35+' },
          canPromote: (s) => s.character.career.yearsInRank >= 5
            && s.character.skills.craftsmanship >= 55
            && s.character.skills.stewardship >= 35
            && s.character.fame >= 35
        }
      ]
    },
    {
      id: 'military_track',
      icon: '⚔️',
      title: { tr: 'Askerlik & Ordu Yolu', en: 'Military Track' },
      primarySkill: 'combat',
      entryText: {
        tr: '16+ Yaş • Savaşçılık 10+ veya Soylu',
        en: 'Age 16+ • Combat 10+ or Noble'
      },
      canJoin: (state) => state.character.age >= 16
        && (state.character.skills.combat >= 10 || state.family.wealthTier === 'Noble'),
      ranks: [
        {
          id: 'levy_footman',
          title: { tr: 'Piyade Eri', en: 'Levy Footman' },
          yearlyWage: 12,
          minYearsPrev: 0,
          reqText: { tr: 'Giriş rütbesi', en: 'Entry rank' },
          canPromote: () => true
        },
        {
          id: 'man_at_arms',
          title: { tr: 'Zırhlı Asker', en: 'Man-at-Arms' },
          yearlyWage: 26,
          minYearsPrev: 3,
          reqText: { tr: '3 yıl tecrübe • Savaşçılık 22+', en: '3 yrs exp • Combat 22+' },
          canPromote: (s) => s.character.career.yearsInRank >= 3 && s.character.skills.combat >= 22
        },
        {
          id: 'sergeant',
          title: { tr: 'Alay Çavuşu', en: 'Sergeant-at-Arms' },
          yearlyWage: 48,
          minYearsPrev: 4,
          reqText: { tr: '4 yıl tecrübe • Savaşçılık 42+, Şöhret 25+', en: '4 yrs exp • Combat 42+, Fame 25+' },
          canPromote: (s) => s.character.career.yearsInRank >= 4
            && s.character.skills.combat >= 42
            && s.character.fame >= 25
        },
        {
          id: 'knight_captain',
          title: { tr: 'Şövalye Yüzbaşı', en: 'Knight / Captain' },
          yearlyWage: 96,
          minYearsPrev: 6,
          reqText: {
            tr: '6 yıl tecrübe • Savaşçılık 72+, Şöhret 60+ & (Şövalye+ veya Soylu)',
            en: '6 yrs exp • Combat 72+, Fame 60+ & (Knight+ or Noble)'
          },
          canPromote: (s) => {
            const titleRank = App.nobility ? App.nobility.getTitleById(s.character.titleId).rank : 0;
            const nobleGate = titleRank >= 1 || s.family.wealthTier === 'Noble';
            return s.character.career.yearsInRank >= 6
              && s.character.skills.combat >= 72
              && s.character.fame >= 60
              && nobleGate;
          }
        }
      ]
    },
    {
      id: 'scholar_track',
      icon: '📖',
      title: { tr: 'Âlim & Ruhban Yolu', en: 'Scholar & Clergy Track' },
      primarySkill: 'literacy',
      entryText: {
        tr: '16+ Yaş • Okuryazarlık 15+ veya Tüccar/Soylu',
        en: 'Age 16+ • Literacy 15+ or Merchant/Noble'
      },
      canJoin: (state) => state.character.age >= 16 && (
        state.character.skills.literacy >= 15
        || state.family.wealthTier === 'Merchant'
        || state.family.wealthTier === 'Noble'
      ),
      ranks: [
        {
          id: 'novice',
          title: { tr: 'Manastır Çömezi', en: 'Abbey Novice' },
          yearlyWage: 13,
          minYearsPrev: 0,
          reqText: { tr: 'Giriş rütbesi (İaşe dahil)', en: 'Entry rank (Room & board)' },
          canPromote: () => true
        },
        {
          id: 'scribe',
          title: { tr: 'Divan Kâtibi', en: 'Chancery Scribe' },
          yearlyWage: 26,
          minYearsPrev: 3,
          reqText: { tr: '3 yıl tecrübe • Okuryazarlık 25+', en: '3 yrs exp • Literacy 25+' },
          canPromote: (s) => s.character.career.yearsInRank >= 3 && s.character.skills.literacy >= 25
        },
        {
          id: 'priest_scholar',
          title: { tr: 'Rahip & Âlim', en: 'Priest / Scholar' },
          yearlyWage: 46,
          minYearsPrev: 4,
          reqText: { tr: '4 yıl tecrübe • Okuryazarlık 42+, İdare 22+', en: '4 yrs exp • Literacy 42+, Steward 22+' },
          canPromote: (s) => s.character.career.yearsInRank >= 4
            && s.character.skills.literacy >= 42
            && s.character.skills.stewardship >= 22
        },
        {
          id: 'bishop_chancellor',
          title: { tr: 'Başpiskopos / Şansölye', en: 'Bishop / Royal Chancellor' },
          yearlyWage: 115,
          minYearsPrev: 5,
          reqText: { tr: '5 yıl tecrübe • Okuryazarlık 60+, İdare 45+, Lütuf 45+', en: '5 yrs exp • Literacy 60+, Steward 45+, Favor 45+' },
          canPromote: (s) => s.character.career.yearsInRank >= 5
            && s.character.skills.literacy >= 60
            && s.character.skills.stewardship >= 45
            && (s.character.royalFavor || 0) >= 45
        }
      ]
    },
    {
      id: 'merchant_track',
      icon: '⚖️',
      title: { tr: 'Tüccar & Kervan Yolu', en: 'Merchant Track' },
      primarySkill: 'stewardship',
      entryText: {
        tr: '16+ Yaş • Tüccar/Soylu veya (İdare 15+ & 30g)',
        en: 'Age 16+ • Merchant/Noble or (Steward 15+ & 30g)'
      },
      canJoin: (state) => state.character.age >= 16 && (
        state.family.wealthTier === 'Merchant'
        || state.family.wealthTier === 'Noble'
        || (state.character.skills.stewardship >= 15 && state.character.gold >= 30)
      ),
      ranks: [
        {
          id: 'peddler',
          title: { tr: 'Gezgin Çerçi', en: 'Road Peddler' },
          yearlyWage: 14,
          minYearsPrev: 0,
          reqText: { tr: 'Giriş rütbesi', en: 'Entry rank' },
          canPromote: () => true
        },
        {
          id: 'shopkeeper',
          title: { tr: 'Kasaba Dükkâncısı', en: 'Town Shopkeeper' },
          yearlyWage: 30,
          minYearsPrev: 3,
          reqText: { tr: '3 yıl tecrübe • İdare 22+, Okuryazarlık 12+', en: '3 yrs exp • Steward 22+, Literacy 12+' },
          canPromote: (s) => s.character.career.yearsInRank >= 3
            && s.character.skills.stewardship >= 22
            && s.character.skills.literacy >= 12
        },
        {
          id: 'caravan_trader',
          title: { tr: 'Kervan Taciri', en: 'Caravan Trader' },
          yearlyWage: 62,
          minYearsPrev: 4,
          reqText: { tr: '4 yıl tecrübe • İdare 40+, Okuryazarlık 25+, Şöhret 25+', en: '4 yrs exp • Steward 40+, Literacy 25+, Fame 25+' },
          canPromote: (s) => s.character.career.yearsInRank >= 4
            && s.character.skills.stewardship >= 40
            && s.character.skills.literacy >= 25
            && s.character.fame >= 25
        },
        {
          id: 'merchant_prince',
          title: { tr: 'Tüccar Prensi', en: 'Merchant Prince' },
          yearlyWage: 130,
          minYearsPrev: 5,
          reqText: { tr: '5 yıl tecrübe • İdare 60+, Okuryazarlık 40+, Şöhret 50+', en: '5 yrs exp • Steward 60+, Literacy 40+, Fame 50+' },
          canPromote: (s) => s.character.career.yearsInRank >= 5
            && s.character.skills.stewardship >= 60
            && s.character.skills.literacy >= 40
            && s.character.fame >= 50
        }
      ]
    }
  ];

  function getEducationById(id) {
    return EDUCATION_TRACKS.find((t) => t.id === id) || null;
  }

  function getTrackById(trackId) {
    return CAREER_TRACKS.find((t) => t.id === trackId) || null;
  }

  function getCurrentRankDef(careerState) {
    if (!careerState || !careerState.trackId) return null;
    const track = getTrackById(careerState.trackId);
    if (!track) return null;
    return track.ranks[careerState.rankIndex] || track.ranks[0];
  }

  function getNextRankDef(careerState) {
    if (!careerState || !careerState.trackId) return null;
    const track = getTrackById(careerState.trackId);
    if (!track) return null;
    return track.ranks[careerState.rankIndex + 1] || null;
  }

  function getCareerById(rankId) {
    for (const track of CAREER_TRACKS) {
      const found = track.ranks.find((r) => r.id === rankId);
      if (found) return { ...found, icon: track.icon, trackId: track.id };
    }
    return null;
  }

  const CULTURAL_RANK_OVERRIDES = {
    turkic_islamic: {
      novice: { tr: 'Medrese Talebesi', en: 'Madrasa Student' },
      scribe: { tr: 'Divan Kâtibi', en: 'Diwan Scribe' },
      priest_scholar: { tr: 'Müderris & Kadı', en: 'Scholar & Cadi' },
      bishop_chancellor: { tr: 'Şeyhülislam / Başvezir', en: 'Grand Mufti / Vizier' },
      levy_footman: { tr: 'Azap / Yaya', en: 'Footman / Azab' },
      man_at_arms: { tr: 'Sipahi Eri', en: 'Sipahi Trooper' },
      sergeant: { tr: 'Bölükbaşı', en: 'Sipahi Sergeant' },
      knight_captain: { tr: 'Sipahi Komutanı / Gazi', en: 'Sipahi Captain / Ghazi' },
      caravan_trader: { tr: 'İpek Yolu Kervancısı', en: 'Silk Road Trader' }
    },
    steppe: {
      novice: { tr: 'Medrese Talebesi', en: 'Madrasa Student' },
      priest_scholar: { tr: 'Kadı & Bilge', en: 'Cadi & Sage' },
      bishop_chancellor: { tr: 'Başyarguç / Vezir', en: 'Grand Yarguchi / Vizier' },
      levy_footman: { tr: 'Atlı Okçu', en: 'Horse Archer' },
      man_at_arms: { tr: 'Bozkır Süvarisi', en: 'Steppe Lancer' },
      sergeant: { tr: 'Onbaşı / Yüzbaşı', en: 'Steppe Captain' },
      knight_captain: { tr: 'Bahadır Komutan', en: 'Baghatur Commander' }
    },
    east_asian: {
      novice: { tr: 'Akademi Öğrencisi', en: 'Academy Student' },
      scribe: { tr: 'İmparatorluk Kâtibi', en: 'Imperial Clerk' },
      priest_scholar: { tr: 'Mandarin & Âlim', en: 'Mandarin Scholar' },
      bishop_chancellor: { tr: 'Büyük Şansölye', en: 'Grand Chancellor' }
    }
  };

  function getLocalizedRankTitle(rankDef, kingdomId, lang) {
    if (!rankDef) return '';
    const group = App.nobility ? App.nobility.getCultureGroup(kingdomId) : 'european';
    const custom = CULTURAL_RANK_OVERRIDES[group] && CULTURAL_RANK_OVERRIDES[group][rankDef.id];
    const obj = custom || rankDef.title;
    return obj[lang] || obj.tr || obj.en;
  }

  function getEligibleEducationTracks(state) {
    const age = state.character.age;
    const tier = state.family.wealthTier;
    return EDUCATION_TRACKS.filter(
      (track) => age >= track.minAge && age <= track.maxAge && track.wealthTiers.includes(tier)
    );
  }

  App.careers = {
    LIFE_STAGES,
    getLifeStage,
    SKILLS,
    EDUCATION_TRACKS,
    CAREER_TRACKS,
    getEducationById,
    getTrackById,
    getCurrentRankDef,
    getNextRankDef,
    getCareerById,
    getLocalizedRankTitle,
    getEligibleEducationTracks
  };
})(window.AshAndCrown = window.AshAndCrown || {});
