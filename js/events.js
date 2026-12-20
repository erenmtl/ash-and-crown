(function (App) {
  const { getLifeStage } = App.careers;
  const { hasCourtAccess } = App.nobility;

  const EVENTS = [
    /* ===================== CHILDHOOD (0-11) ===================== */
    {
      id: 'child_naming_blessing',
      stage: 'childhood',
      icon: '🕯️',
      tag: { tr: 'İLK YILLAR', en: 'EARLY YEARS' },
      title: { tr: 'Beşik Duası', en: 'A Parish Blessing' },
      description: {
        tr: 'Komşular ve akrabalar beşiğinin etrafında toplanıp geleceğin için küçük armağanlar ve dualar sunuyor.',
        en: 'Neighbors and kin gather around your cradle to offer small tokens and prayers for your future.'
      },
      minAge: 0,
      maxAge: 4,
      weight: 10,
      choices: [
        {
          id: 'reach_silver_coin',
          label: { tr: 'Parlak gümüş sikkeye uzan', en: 'Grasp the gleaming silver penny' },
          hint: { tr: 'Bereketli bir geleceğe işaret', en: 'A sign of future prosperity' },
          resolve: () => ({
            text: {
              tr: 'Minik parmakların sikkeyi sıkıca kavrayınca odada sıcak kahkahalar yükseldi.',
              en: 'Everyone laughs warmly as your tiny fingers close around the coin.'
            },
            effects: { gold: 3, happiness: 5, familyRel: 5 },
            tone: 'good'
          })
        },
        {
          id: 'reach_carved_bird',
          label: { tr: 'Oyma tahta kuşa uzan', en: 'Reach for the carved wooden bird' },
          hint: { tr: 'Neşeli ve canlı bir yaradılış', en: 'A joyful, spirited omen' },
          resolve: () => ({
            text: {
              tr: 'Boyalı oyuncakla kıkırdarken annen ve baban gururla gülümsedi.',
              en: 'Your parents smile proudly as you giggle with the painted toy.'
            },
            effects: { happiness: 8, health: 3, familyRel: 6 },
            tone: 'good'
          })
        }
      ]
    },
    {
      id: 'child_wooden_sword',
      stage: 'childhood',
      icon: '🗡️',
      tag: { tr: 'ÇOCUKLUK', en: 'CHILDHOOD' },
      title: { tr: 'Sokakta Tahta Kılıçlar', en: 'Wooden Swords in the Lane' },
      description: {
        tr: 'Mahalle çocukları seni kilise duvarının arkasında şövalye ve haydut oyunu oynamaya çağırıyor.',
        en: 'Neighborhood children invite you to play knights and bandits behind the parish wall.'
      },
      minAge: 4,
      maxAge: 11,
      weight: 10,
      choices: [
        {
          id: 'play_knights',
          label: { tr: 'Tahta sopayla hücuma önderlik et', en: 'Lead the charge with a wooden stick' },
          hint: { tr: 'Erken cesaret ve savaşçılık kazan', en: 'Build early courage and combat instinct' },
          resolve: () => ({
            text: {
              tr: 'Gün batımına dek süren neşeli bir oyunda çocuklara önderlik ettin.',
              en: 'You rally the children in a spirited mock battle until dusk.'
            },
            effects: { happiness: 8, skills: { combat: 3 } },
            tone: 'good'
          })
        },
        {
          id: 'stay_indoors',
          label: { tr: 'Ocak başında kalıp masallar dinle', en: 'Stay by the hearth and listen to tales' },
          hint: { tr: 'Güvende kal ve aile bağlarını güçlendir', en: 'Stay safe and bond with family' },
          resolve: () => ({
            text: {
              tr: 'Ateş başında ısınırken ebeveynlerinden eski kralların hikâyelerini dinledin.',
              en: 'Your parents tell stories of old kings while you warm your hands by the fire.'
            },
            effects: { familyRel: 6, happiness: 4, skills: { literacy: 2 } },
            tone: 'good'
          })
        }
      ]
    },
    {
      id: 'child_market_errand',
      stage: 'childhood',
      icon: '🧺',
      tag: { tr: 'ÇOCUKLUK', en: 'CHILDHOOD' },
      title: { tr: 'Pazar Ayak İşleri', en: 'Errands at the Stall' },
      description: {
        tr: 'Ailen seni köy pazarından şalgam alıp bakır paraların üstünü saymaya gönderdi.',
        en: 'Your parents send you to fetch turnips and count the copper change at the village market.'
      },
      minAge: 5,
      maxAge: 11,
      wealthTiers: ['Destitute', 'Peasant', 'Artisan'],
      weight: 10,
      choices: [
        {
          id: 'haggle_cleverly',
          label: { tr: 'Tüccarın terazisini dikkatle izle', en: 'Watch the merchant’s scales closely' },
          hint: { tr: 'İdare becerisi ve övgü kazan', en: 'Learn stewardship and earn praise' },
          resolve: () => ({
            text: {
              tr: 'Eksik tartıyı fark edip eve fazladan elma ve tam hesapla döndün.',
              en: 'You catch a short weight and return home with extra apples and every copper intact.'
            },
            effects: { gold: 3, familyRel: 8, skills: { stewardship: 3 } },
            tone: 'good'
          })
        },
        {
          id: 'watch_smith',
          label: { tr: 'Demircinin ocağını izle', en: 'Linger by the blacksmith’s forge' },
          hint: { tr: 'Zanaat merakı kazan', en: 'Spark an interest in craft' },
          resolve: () => ({
            text: {
              tr: 'Kıvılcımlar içinde nal dövülüşünü hayranlıkla izledin; eve biraz geç döndün.',
              en: 'Sparks fly as the smith shapes a horseshoe. You return late, but inspired.'
            },
            effects: { happiness: 6, skills: { craftsmanship: 3 }, familyRel: -3 },
            tone: 'neutral'
          })
        }
      ]
    },
    {
      id: 'child_noble_tutor',
      stage: 'childhood',
      icon: '📜',
      tag: { tr: 'ÇOCUKLUK', en: 'CHILDHOOD' },
      title: { tr: 'Gezgin Vakanüvis', en: 'The Visiting Chronicler' },
      description: {
        tr: 'Ailenin sofrasına konuk olan gezgin bir bilgin, bilmecelerle zekânı sınamak istiyor.',
        en: 'A traveling scholar dines at your family’s table and offers to test your wit with riddles.'
      },
      minAge: 5,
      maxAge: 11,
      wealthTiers: ['Merchant', 'Noble'],
      weight: 10,
      choices: [
        {
          id: 'answer_riddles',
          label: { tr: 'Tezhipli parşömenlerini incele', en: 'Study his illuminated parchment' },
          hint: { tr: 'Okuryazarlık kazan ve aileni gururlandır', en: 'Gain literacy and impress your parents' },
          resolve: () => ({
            text: {
              tr: 'Bilgin keskin hafızanı övdü ve sana bir kamış kalem armağan etti.',
              en: 'The chronicler praises your sharp memory and gifts you a charcoal stylus.'
            },
            effects: { fame: 4, familyRel: 7, skills: { literacy: 4, stewardship: 2 } },
            tone: 'fame'
          })
        },
        {
          id: 'sneak_stables',
          label: { tr: 'Ahırlara sıvışıp atları sev', en: 'Slip away to the stables instead' },
          hint: { tr: 'Mutluluk ve erken binicilik kazan', en: 'Gain joy and early horsemanship' },
          resolve: () => ({
            text: {
              tr: 'Seyisle birlikte savaş atlarını tımar ederek harika bir öğleden sonra geçirdin.',
              en: 'You spend a thrilling afternoon petting the warhorses with the groom.'
            },
            effects: { happiness: 8, skills: { combat: 3 } },
            tone: 'good'
          })
        }
      ]
    },
    {
      id: 'child_fever',
      stage: 'childhood',
      icon: '🤒',
      tag: { tr: 'HASTALIK', en: 'ILLNESS' },
      title: { tr: 'Çocukluk Ateşi', en: 'Childhood Chills' },
      description: {
        tr: 'Ani bir yaz humması seni yatağa düşürdü; alnın yanıyor.',
        en: 'A sudden summer fever leaves you flushed and restless in bed.'
      },
      minAge: 1,
      maxAge: 11,
      weight: 7,
      choices: [
        {
          id: 'drink_mother_broth',
          label: { tr: 'Annenin acı söğüt çayını iç', en: 'Drink Mother’s bitter willow tea' },
          hint: { tr: 'Güvenle iyileş', en: 'Recover safely' },
          resolve: () => ({
            text: {
              tr: 'Tadı acı olsa da sıcak çay üç gün içinde ateşini düşürdü.',
              en: 'Though foul-tasting, the warm tea breaks the fever within three days.'
            },
            effects: { health: -3, motherRel: 6 },
            tone: 'neutral'
          })
        },
        {
          id: 'refuse_medicine',
          label: { tr: 'Yün yorganın altına saklan', en: 'Hide under the wool blanket' },
          hint: { tr: 'Daha yavaş iyileşme riski', en: 'Risk slower recovery' },
          resolve: () => ({
            text: {
              tr: 'Bir hafta boyunca titreyerek yattıktan sonra gücün yavaşça yerine geldi.',
              en: 'You shiver through a long week before your strength slowly returns.'
            },
            effects: { health: -9, happiness: -4 },
            tone: 'bad'
          })
        }
      ]
    },

    {
      id: 'child_river_fishing',
      stage: 'childhood',
      icon: '🐟',
      tag: { tr: 'ÇOCUKLUK', en: 'CHILDHOOD' },
      title: { tr: 'Derede Balık Avı', en: 'Fishing by the Creek' },
      description: {
        tr: 'Yaz öğleden sonrasında arkadaşlarınla taşların altından alabalık yakalamaya gidiyorsun.',
        en: 'On a warm summer afternoon, friends invite you to catch trout beneath the creek stones.'
      },
      minAge: 4,
      maxAge: 11,
      weight: 9,
      choices: [
        {
          id: 'catch_fish',
          label: { tr: 'Sabırla suya uzanıp balık tut', en: 'Wading patiently to catch dinner' },
          hint: { tr: 'Sağlık ve aile bağı kazan', en: 'Gain Health and family bond' },
          resolve: () => ({
            text: {
              tr: 'Akşam sofrasına iki iri alabalıkla döndün; ailen çok sevindi.',
              en: 'You return home with two plump trout for supper; your parents beam with pride.'
            },
            effects: { health: 4, happiness: 6, familyRel: 6 },
            tone: 'good'
          })
        },
        {
          id: 'build_dam',
          label: { tr: 'Taş ve dallarla küçük bent kur', en: 'Build a small stone dam' },
          hint: { tr: 'Erken zanaat becerisi kazan', en: 'Build early Craftsmanship' },
          resolve: () => ({
            text: {
              tr: 'Derenin akışını ustalıklı bir taş bent ile yönlendirdin.',
              en: 'You cleverly channel the stream with stones and reeds.'
            },
            effects: { happiness: 5, skills: { craftsmanship: 3 } },
            tone: 'good'
          })
        }
      ]
    },
    {
      id: 'child_harvest_gleaning',
      stage: 'childhood',
      icon: '🌾',
      tag: { tr: 'HASAT', en: 'HARVEST' },
      title: { tr: 'Hasatta Başak Toplamak', en: 'Gleaning the Wheat Fields' },
      description: {
        tr: 'Biçerdöverlerin ardından tarlada kalan buğday başaklarını toplama vakti geldi.',
        en: 'After the reapers pass, village children gather stray wheat stalks in the golden stubble.'
      },
      minAge: 5,
      maxAge: 11,
      weight: 9,
      choices: [
        {
          id: 'glean_hard',
          label: { tr: 'Sepetini ağzına kadar doldur', en: 'Fill your basket to the brim' },
          hint: { tr: 'Biraz altın ve aile takdiri', en: 'Earn coin and family praise' },
          resolve: () => ({
            text: {
              tr: 'Akşama dek topladığın başaklar hanenin kışlık ununa katkı sağladı.',
              en: 'Your full basket adds welcome flour to the household stores.'
            },
            effects: { gold: 2, familyRel: 7, skills: { stewardship: 2 } },
            tone: 'good'
          })
        },
        {
          id: 'chase_butterflies',
          label: { tr: 'Tarla kenarında oyun oyna', en: 'Play along the meadow edge' },
          hint: { tr: 'Yüksek mutluluk', en: 'Boost Happiness' },
          resolve: () => ({
            text: {
              tr: 'Güneşin altında kaygısızca koşup neşeli bir gün geçirdin.',
              en: 'You spend a carefree afternoon laughing in the autumn sun.'
            },
            effects: { happiness: 8, health: 2 },
            tone: 'neutral'
          })
        }
      ]
    },
    {
      id: 'child_puppet_show',
      stage: 'childhood',
      icon: '🎭',
      tag: { tr: 'ŞENLİK', en: 'FESTIVAL' },
      title: { tr: 'Gezgin Kuklacı', en: 'Traveling Puppeteer' },
      description: {
        tr: 'Meydana renkli bir kukla arabası geldi; ejderhalar ve kralların öyküleri oynanıyor.',
        en: 'A painted puppet cart rolls into the square, staging tales of dragons and ancient kings.'
      },
      minAge: 3,
      maxAge: 11,
      weight: 9,
      choices: [
        {
          id: 'watch_front_row',
          label: { tr: 'En ön sıradan oyunu izle', en: 'Watch rapt from the front row' },
          hint: { tr: 'Mutluluk ve hikâye kültürü', en: 'Gain Joy and early Literacy' },
          resolve: () => ({
            text: {
              tr: 'Kuklaların dizeleri aklında kaldı; eve şarkılar mırıldanarak döndün.',
              en: 'The verses stay in your memory as you skip home humming the tune.'
            },
            effects: { happiness: 8, skills: { literacy: 2 } },
            tone: 'good'
          })
        },
        {
          id: 'inspect_strings',
          label: { tr: 'Arka tarafta kukla mekanizmasını incele', en: 'Peek behind the curtain at the strings' },
          hint: { tr: 'Zanaat ve merak', en: 'Gain Craftsmanship' },
          resolve: () => ({
            text: {
              tr: 'Kuklacı merakını beğenip sana tahta eklemlerin nasıl oyulduğunu gösterdi.',
              en: 'The puppeteer smiles at your curiosity and shows how the wooden joints work.'
            },
            effects: { happiness: 5, skills: { craftsmanship: 3 } },
            tone: 'good'
          })
        }
      ]
    },
    {
      id: 'child_stray_hound',
      stage: 'childhood',
      icon: '🐕',
      tag: { tr: 'ÇOCUKLUK', en: 'CHILDHOOD' },
      title: { tr: 'Sahipsiz Yavru Köpek', en: 'A Stray Pup' },
      description: {
        tr: 'Yağmurlu bir akşamda ahır kapısının önünde titreyen küçük bir tazı yavrusu buldun.',
        en: 'On a rainy evening, you find a shivering hound pup huddled by the barn door.'
      },
      minAge: 4,
      maxAge: 11,
      weight: 8,
      choices: [
        {
          id: 'feed_pup',
          label: { tr: 'Ekmeğini onunla paylaş', en: 'Share your supper bread with it' },
          hint: { tr: 'Cömert özelliği ve büyük mutluluk', en: 'Gain Joy & Generous trait' },
          resolve: () => ({
            text: {
              tr: 'Yavru köpek sadık bir dost oldu ve evin avlusunu neşelendirdi.',
              en: 'The pup becomes a loyal companion, warming your heart every day.'
            },
            effects: { happiness: 10, familyRel: 4, trait: 'Generous' },
            tone: 'good'
          })
        },
        {
          id: 'shoo_pup',
          label: { tr: 'Yiyecek kıt, köpeği uzaklaştır', en: 'Food is scarce; shoo it away' },
          hint: { tr: 'Erzakı koru', en: 'Preserve household food' },
          resolve: () => ({
            text: {
              tr: 'İçin burkulsa da kışlık ekmeği koruman gerektiğini düşündün.',
              en: 'Your heart aches, yet you tell yourself the winter stores come first.'
            },
            effects: { happiness: -3, skills: { stewardship: 2 } },
            tone: 'neutral'
          })
        }
      ]
    },
    {
      id: 'child_parish_choir',
      stage: 'childhood',
      icon: '🎵',
      tag: { tr: 'EĞİTİM', en: 'EDUCATION' },
      title: { tr: 'İlahi ve Kıraat Dersi', en: 'Parish Choir & Recitation' },
      description: {
        tr: 'Yerel din adamı, çocuklara ilahiler ve eski metinlerden ezberler öğretmek üzere toplanma çağrısı yaptı.',
        en: 'A local cleric gathers village children to teach hymns and recite classical verses.'
      },
      minAge: 6,
      maxAge: 11,
      weight: 9,
      choices: [
        {
          id: 'join_recitation',
          label: { tr: 'Derslere düzenli katıl', en: 'Attend the lessons diligently' },
          hint: { tr: 'Okuryazarlık ve Dindar özelliği', en: 'Gain Literacy & Pious trait' },
          resolve: () => ({
            text: {
              tr: 'Güzel sesin ve dikkatin hocanın gözünden kaçmadı; okumada hızla ilerledin.',
              en: 'Your clear voice and focus impress the teacher; your letters improve swiftly.'
            },
            effects: { fame: 3, skills: { literacy: 4 }, trait: 'Pious' },
            tone: 'fame'
          })
        },
        {
          id: 'skip_choir',
          label: { tr: 'Dışarıda koşup oyna', en: 'Run outside and play instead' },
          hint: { tr: 'Sağlık ve mutluluk', en: 'Gain Health & Joy' },
          resolve: () => ({
            text: {
              tr: 'Temiz havada akşama dek koşturup dinçlik kazandın.',
              en: 'You race through the fields in the fresh air until sunset.'
            },
            effects: { health: 4, happiness: 5 },
            tone: 'good'
          })
        }
      ]
    },

    /* ===================== YOUTH / APPRENTICESHIP (12-17) ===================== */
    {
      id: 'youth_father_trade',
      stage: 'youth',
      icon: '⚒️',
      tag: { tr: 'AİLE', en: 'FAMILY' },
      title: { tr: 'Babadan Meslek Dersi', en: 'A Lesson from Father' },
      description: {
        tr: 'Baban, kendi zanaatının inceliklerini öğrenmen için öğleden sonrayı birlikte geçirmeni istiyor.',
        en: 'Your father invites you to spend the afternoon learning the finer tricks of his trade.'
      },
      minAge: 12,
      maxAge: 17,
      weight: 10,
      condition: (state) => state.family.father.alive,
      choices: [
        {
          id: 'learn_from_father',
          label: { tr: 'Yanına oturup dikkatle dinle', en: 'Join him and listen closely' },
          hint: { tr: 'Beceri, altın ve baba bağı kazan', en: 'Gain skills, coin, and bond with Father' },
          resolve: (state) => ({
            text: {
              tr: `${state.family.father.name} yılların tecrübesini seninle paylaştı.`,
              en: `${state.family.father.name} shares years of hard-won wisdom with you.`
            },
            effects: { fatherRel: 12, gold: 6, skills: { craftsmanship: 4, stewardship: 3 } },
            tone: 'good'
          })
        },
        {
          id: 'skip_lesson',
          label: { tr: 'Köy gençleriyle sıvış', en: 'Slip away with village youths' },
          hint: { tr: 'Mutluluk kazan, babanı üz', en: 'Gain joy, disappoint Father' },
          resolve: () => ({
            text: {
              tr: 'Değirmen arkasında zar atıp eğlendin ama akşam sofrasında babanın kaşları çatıktı.',
              en: 'You spend the afternoon tossing dice behind the mill, earning a stern glare at supper.'
            },
            effects: { fatherRel: -9, happiness: 7 },
            tone: 'neutral'
          })
        }
      ]
    },
    {
      id: 'youth_mother_remedy',
      stage: 'youth',
      icon: '🌿',
      tag: { tr: 'AİLE', en: 'FAMILY' },
      title: { tr: 'Annenin Şifalı Sepeti', en: 'Mother’s Herbal Basket' },
      description: {
        tr: 'Annen, şifalı otlar ve yabani bal toplamak için tepelere seninle yürümek istiyor.',
        en: 'Your mother asks you to accompany her into the hills to gather feverfew and wild honey.'
      },
      minAge: 12,
      maxAge: 17,
      weight: 9,
      condition: (state) => state.family.mother.alive,
      choices: [
        {
          id: 'gather_herbs',
          label: { tr: 'Onunla tepelere yürü', en: 'Walk the hills with her' },
          hint: { tr: 'Sağlık ve anne bağı kazan', en: 'Restore health and bond with Mother' },
          resolve: (state) => ({
            text: {
              tr: `Dolu sepetlerle ve hoş sohbetle döndünüz. ${state.family.mother.name} sana şifalı bir iksir hazırladı.`,
              en: `You return with full baskets and fond conversation. ${state.family.mother.name} brews you a tonic.`
            },
            effects: { motherRel: 12, health: 6, happiness: 6 },
            tone: 'good'
          })
        },
        {
          id: 'sell_honey',
          label: { tr: 'Balı hemen pazarda sat', en: 'Sell the honeycomb at market' },
          hint: { tr: 'Altın kazan, anneni kır', en: 'Earn coin, upset Mother' },
          resolve: () => ({
            text: {
              tr: 'Tezgâhlarda iyi bir para kazandın ama annen aceleciliğine sitem etti.',
              en: 'You fetch a tidy sum at the stalls, though your mother scolds your haste.'
            },
            effects: { gold: 10, motherRel: -8, skills: { stewardship: 2 } },
            tone: 'neutral'
          })
        }
      ]
    },
    {
      id: 'youth_master_test',
      stage: 'youth',
      icon: '🔨',
      tag: { tr: 'ÇIRAKLIK', en: 'APPRENTICESHIP' },
      title: { tr: 'Ustanın Sınavı', en: 'The Master’s Inspection' },
      description: {
        tr: 'Tecrübeli bir lonca ustası el işini inceledi ve gün batımına dek zorlu bir parçayı bitirmeni istedi.',
        en: 'A seasoned guild master examines your handiwork and challenges you to finish a difficult piece before sundown.'
      },
      minAge: 12,
      maxAge: 17,
      wealthTiers: ['Destitute', 'Peasant', 'Artisan'],
      weight: 10,
      choices: [
        {
          id: 'focus_craft',
          label: { tr: 'Sabırla ve özenle çalış', en: 'Work with steady patience' },
          hint: { tr: 'Zanaat ve şöhret kazan', en: 'Gain Craftsmanship and renown' },
          resolve: () => ({
            text: {
              tr: 'Ellerin su topladı ama çıkardığın iş ustadan nadir bir övgü aldı.',
              en: 'Your hands blister, but the finished work earns a rare nod of approval.'
            },
            effects: { health: -3, fame: 5, skills: { craftsmanship: 6 } },
            tone: 'fame'
          })
        },
        {
          id: 'rush_job',
          label: { tr: 'Hızlıca bitirip dinlen', en: 'Finish quickly to save energy' },
          hint: { tr: 'Sağlığı koru, az beceri kazan', en: 'Safe health, modest gain' },
          resolve: () => ({
            text: {
              tr: 'İş idare eder çıktı; usta gençlerin sabırsızlığından yakındı.',
              en: 'The work is passable, though the master mutters about hasty youth.'
            },
            effects: { skills: { craftsmanship: 2 }, happiness: 2 },
            tone: 'neutral'
          })
        }
      ]
    },
    {
      id: 'youth_court_duel',
      stage: 'youth',
      icon: '⚔️',
      tag: { tr: 'GENÇLİK', en: 'YOUTH' },
      title: { tr: 'Avluda Talim Düellosu', en: 'Practice in the Courtyard' },
      description: {
        tr: 'Kibirli bir genç silahtar, seyircilerin önünde kör kılıçla seninle boy ölçüşmek istiyor.',
        en: 'A boastful young squire challenges you to a blunted-blade sparring match before onlookers.'
      },
      minAge: 12,
      maxAge: 17,
      wealthTiers: ['Merchant', 'Noble'],
      weight: 10,
      choices: [
        {
          id: 'accept_spar',
          label: { tr: 'Talim kılıcını kuşan', en: 'Take up the practice blade' },
          hint: { tr: 'Savaşçılık ve şöhret kazan, morluk riski', en: 'Gain Combat & Fame, risk bruises' },
          resolve: () => ({
            text: {
              tr: 'Çelik sesleri avluda yankılandı. Sert hamlelerin seyircilerden alkış topladı.',
              en: 'Steel rings across the courtyard. You trade sharp blows and earn the spectators’ applause.'
            },
            effects: { health: -5, fame: 7, skills: { combat: 6 } },
            tone: 'fame'
          })
        },
        {
          id: 'outwit_squire',
          label: { tr: 'Saray zekâsıyla onu alt et', en: 'Deflect him with courtly wit' },
          hint: { tr: 'Okuryazarlık ve İdare kazan', en: 'Gain Literacy & Stewardship' },
          resolve: () => ({
            text: {
              tr: 'Sakin ve ince yanıtın büyükleri güldürdü; silahtar kıpkırmızı kesildi.',
              en: 'Your calm barb draws laughter from the elders and leaves the squire red-faced.'
            },
            effects: { fame: 5, happiness: 5, skills: { literacy: 3, stewardship: 4 } },
            tone: 'good'
          })
        }
      ]
    },

    {
      id: 'youth_archery_butts',
      stage: 'youth',
      icon: '🏹',
      tag: { tr: 'GENÇLİK', en: 'YOUTH' },
      title: { tr: 'Pazar Okçuluk Talimi', en: 'Sunday Archery Butts' },
      description: {
        tr: 'Kasaba meydanındaki saman hedeflerde gençler yay gerip nişancılık yarışıyor.',
        en: 'Youths gather at the straw butts on the commons to test their aim with yew bows.'
      },
      minAge: 12,
      maxAge: 17,
      weight: 9,
      choices: [
        {
          id: 'draw_bow',
          label: { tr: 'Yayı gerip hedefe nişan al', en: 'Draw the bow and shoot' },
          hint: { tr: 'Savaşçılık ve Şöhret kazan', en: 'Gain Combat and Fame' },
          resolve: () => ({
            text: {
              tr: 'Okun hedefin tam ortasına saplandı; izleyenler ıslıkla seni alkışladı!',
              en: 'Your arrow strikes near the bullseye, drawing cheers from the onlookers!'
            },
            effects: { fame: 4, happiness: 6, skills: { combat: 5 } },
            tone: 'fame'
          })
        },
        {
          id: 'craft_arrows',
          label: { tr: 'Tüy ve ok ucu yontmaya yardım et', en: 'Help fletch arrows by the bench' },
          hint: { tr: 'Zanaat ve biraz altın', en: 'Gain Craftsmanship & coin' },
          resolve: () => ({
            text: {
              tr: 'Okçu ustası düzgün işçiliğin için eline birkaç gümüş bıraktı.',
              en: 'The fletcher pays you a few coins for your neat handiwork.'
            },
            effects: { gold: 4, skills: { craftsmanship: 4 } },
            tone: 'good'
          })
        }
      ]
    },
    {
      id: 'youth_market_pickpocket',
      stage: 'youth',
      icon: '🦊',
      tag: { tr: 'KASABA', en: 'TOWN' },
      title: { tr: 'Kalabalıkta Yankesici', en: 'Cutpurse in the Crowd' },
      description: {
        tr: 'Pazar kalabalığında bir çocuğun yaşlı bir tüccarın kesesini çalmaya çalıştığını fark ettin.',
        en: 'In the bustling market crowd, you spot a nimble thief reaching for an elderly merchant’s purse.'
      },
      minAge: 12,
      maxAge: 17,
      weight: 9,
      choices: [
        {
          id: 'stop_thief',
          label: { tr: 'Yankesicinin bileğini yakala', en: 'Grab the thief’s wrist' },
          hint: { tr: 'Cesur özelliği, Şöhret ve ödül', en: 'Brave trait, Fame & reward' },
          resolve: () => ({
            text: {
              tr: 'Hırsızı kaçırttın! Yaşlı tüccar kesesini kurtardığın için seni ödüllendirdi.',
              en: 'You chase off the cutpurse! The grateful merchant rewards your quick action.'
            },
            effects: { gold: 8, fame: 6, skills: { combat: 2 }, trait: 'Brave' },
            tone: 'fame'
          })
        },
        {
          id: 'tip_off_quietly',
          label: { tr: 'Tüccarı sessizce uyar ve ticaret sohbeti aç', en: 'Quietly warn the merchant and strike up talk' },
          hint: { tr: 'Kurnaz özelliği ve İdare becerisi', en: 'Cunning trait & Stewardship' },
          resolve: () => ({
            text: {
              tr: 'Tüccar kıvrak zekânı beğendi ve sana pazar fiyatlarının sırlarını anlattı.',
              en: 'Impressed by your discretion, the merchant shares valuable trade tips.'
            },
            effects: { gold: 4, skills: { stewardship: 4 }, trait: 'Cunning' },
            tone: 'good'
          })
        }
      ]
    },
    {
      id: 'youth_traveling_bard',
      stage: 'youth',
      icon: '🎻',
      tag: { tr: 'KÜLTÜR', en: 'CULTURE' },
      title: { tr: 'Gezgin Ozan', en: 'The Wandering Minstrel' },
      description: {
        tr: 'Han kapısında lavta çalan gezgin bir ozan, uzak diyarların ve krallıkların destanlarını söylüyor.',
        en: 'A traveling minstrel strums a lute by the inn, singing epics of distant courts and empires.'
      },
      minAge: 12,
      maxAge: 17,
      weight: 8,
      choices: [
        {
          id: 'learn_ballads',
          label: { tr: 'Destanları ve yabancı sözleri öğren', en: 'Learn his ballads and foreign tongues' },
          hint: { tr: 'Okuryazarlık ve mutluluk', en: 'Gain Literacy and Joy' },
          resolve: () => ({
            text: {
              tr: 'Ozanın anlattığı hikâyeler ufkunu ve kelime dağarcığını genişletti.',
              en: 'His tales broaden your mind and sharpen your command of words.'
            },
            effects: { happiness: 8, skills: { literacy: 4 } },
            tone: 'good'
          })
        },
        {
          id: 'collect_coins_bard',
          label: { tr: 'Kalabalıktan şapkayla bahşiş topla', en: 'Pass the hat through the crowd' },
          hint: { tr: 'Payını al, İdare kazan', en: 'Earn a share & Stewardship' },
          resolve: () => ({
            text: {
              tr: 'Ozan topladığın bahşişlerin küçük bir kısmını gülümseyerek sana verdi.',
              en: 'The minstrel happily shares a few coins from the full hat.'
            },
            effects: { gold: 5, happiness: 4, skills: { stewardship: 2 } },
            tone: 'good'
          })
        }
      ]
    },
    {
      id: 'youth_broken_bridge',
      stage: 'youth',
      icon: '🌉',
      tag: { tr: 'GENÇLİK', en: 'YOUTH' },
      title: { tr: 'Taşan Dere Geçidi', en: 'The Flooded Ford' },
      description: {
        tr: 'Bahar yağmurları eski tahta köprüyü söktü; köy arabaları karşıya geçemiyor.',
        en: 'Spring rains wash out the old timber footbridge, stranding carts at the ford.'
      },
      minAge: 12,
      maxAge: 17,
      weight: 8,
      choices: [
        {
          id: 'rebuild_bridge',
          label: { tr: 'Kalasları taşımaya yardım et', en: 'Help haul fresh planks and ropes' },
          hint: { tr: 'Zanaat ve Şöhret kazan', en: 'Gain Craftsmanship & Fame' },
          resolve: () => ({
            text: {
              tr: 'Omuz omuza çalışıp köprüyü onardınız; tüm köy emeğini takdir etti.',
              en: 'Working shoulder to shoulder, you restore the crossing and earn village praise.'
            },
            effects: { health: -3, fame: 5, skills: { craftsmanship: 4 } },
            tone: 'good'
          })
        },
        {
          id: 'guide_wagons',
          label: { tr: 'Sığ geçitten arabalara rehberlik et', en: 'Guide carts across the shallow ford' },
          hint: { tr: 'Küçük bahşiş ve İdare', en: 'Small tips & Stewardship' },
          resolve: () => ({
            text: {
              tr: 'Arabacılar güvenli geçiş için birkaç bakır sikke verdi.',
              en: 'Grateful carters toss you a handful of coins for safe passage.'
            },
            effects: { gold: 6, skills: { stewardship: 3 } },
            tone: 'good'
          })
        }
      ]
    },
    {
      id: 'youth_herbalist_errand',
      stage: 'youth',
      icon: '🧪',
      tag: { tr: 'ŞİFA', en: 'APOTHECARY' },
      title: { tr: 'Aktarın Yardım Çağrısı', en: 'The Herbalist’s Errand' },
      description: {
        tr: 'Kasaba aktarı, havan dövmek ve şişeleri etiketlemek için güvenilir bir genç arıyor.',
        en: 'The town apothecary seeks a steady pair of hands to grind herbs and label phials.'
      },
      minAge: 12,
      maxAge: 17,
      weight: 8,
      choices: [
        {
          id: 'assist_apothecary',
          label: { tr: 'Dükkânda çalış ve şifa notlarını oku', en: 'Assist and study the herbals' },
          hint: { tr: 'Okuryazarlık, Sağlık ve altın', en: 'Gain Literacy, Health & gold' },
          resolve: () => ({
            text: {
              tr: 'Hem birkaç sikke kazandın hem de şifalı bitkilerin isimlerini öğrendin.',
              en: 'You earn fair coin and learn the names of healing roots and tonics.'
            },
            effects: { gold: 6, health: 4, skills: { literacy: 3 } },
            tone: 'good'
          })
        },
        {
          id: 'mix_remedies',
          label: { tr: 'Merhem yapımında ustalaş', en: 'Focus on compounding salves' },
          hint: { tr: 'Zanaat ve sağlık', en: 'Gain Craftsmanship & Health' },
          resolve: () => ({
            text: {
              tr: 'Ellerin bitki kokusuyla doldu ama hassas karışımlar hazırlamayı öğrendin.',
              en: 'Your hands smell of sage and myrrh, and your craft grows steadier.'
            },
            effects: { gold: 4, health: 3, skills: { craftsmanship: 4 } },
            tone: 'good'
          })
        }
      ]
    },

    /* ===================== ADULTHOOD (18-54) ===================== */
    {
      id: 'traveling_merchant',
      stage: 'adulthood',
      icon: '🧳',
      tag: { tr: 'TİCARET', en: 'COMMERCE' },
      title: { tr: 'İpek Çerçisi', en: 'The Silk Peddler' },
      description: {
        tr: 'Yorgun bir gezgin tüccar meydanda baharatlar ve mühürlü gizemli bir kutsal sandık satıyor.',
        en: 'A weary merchant arrives at the square selling spices and a mysterious sealed reliquary.'
      },
      minAge: 18,
      maxAge: 54,
      weight: 9,
      choices: [
        {
          id: 'buy_reliquary',
          label: { tr: 'Sandığı satın al (15 Altın)', en: 'Purchase the reliquary (15 Gold)' },
          hint: { tr: 'Riskli yatırım, yüksek şöhret ihtimali', en: 'Risky investment, potential renown' },
          canChoose: (state) => state.character.gold >= 15,
          resolve: () => {
            if (Math.random() < 0.55) {
              return {
                text: {
                  tr: 'Sandıktan hakiki bir gümüş aziz madalyonu çıktı! Kasaba büyükleri ferasetini övdü.',
                  en: 'Inside lies an authentic silver saint medal! Local elders praise your pious eye.'
                },
                effects: { gold: -15, fame: 12, happiness: 10 },
                tone: 'fame'
              };
            }
            return {
              text: {
                tr: 'Sandıktan yalnızca boyalı tahta ve çakıl taşları çıktı. Dolandırıldın.',
                en: 'The reliquary holds nothing but painted wood and pebbles. You were swindled.'
              },
              effects: { gold: -15, happiness: -8 },
              tone: 'bad'
            };
          }
        },
        {
          id: 'guard_wagon',
          label: { tr: 'Gece arabasına nöbet tut', en: 'Offer to guard his wagon overnight' },
          hint: { tr: 'Altın ve savaşçılık kazan', en: 'Earn coin and combat practice' },
          resolve: () => ({
            text: {
              tr: 'Dondurucu yağmur altında nöbet tuttun. Şafakta tüccar hakkını fazlasıyla ödedi.',
              en: 'You keep watch through the freezing rain. At dawn, the merchant pays you fairly.'
            },
            effects: { gold: 16, health: -4, skills: { combat: 2 } },
            tone: 'good'
          })
        }
      ]
    },
    {
      id: 'lord_levy',
      stage: 'adulthood',
      icon: '🚩',
      tag: { tr: 'FEODAL GÖREV', en: 'FEUDAL DUTY' },
      title: { tr: 'Baronun Sefer Çağrısı', en: 'The Baron’s Levy' },
      description: {
        tr: 'Atlı askerler köye gelip ya eli silah tutan erler ya da sefer vergisi talep ediyor.',
        en: 'Mounted retainers ride through the shire demanding able-bodied spears or silver scutage.'
      },
      minAge: 18,
      maxAge: 50,
      weight: 8,
      choices: [
        {
          id: 'march_war',
          label: { tr: 'Silah çağrısına icabet et', en: 'Answer the call to arms' },
          hint: { tr: 'Şöhret, savaşçılık ve ganimet; yaralanma riski', en: 'Gain fame, combat, & plunder; risk injury' },
          resolve: (state) => {
            const bonus = state.character.skills.combat >= 25 ? 0.25 : 0;
            if (Math.random() < 0.45 + bonus) {
              return {
                text: {
                  tr: 'Sınır çarpışmasında kalkan duvarını tuttun; ganimet ve saygıyla döndün.',
                  en: 'You hold the shield wall during a border clash and return with spoils and respect.'
                },
                effects: { gold: 28, fame: 14, health: -8, skills: { combat: 6 }, trait: 'Veteran' },
                tone: 'fame'
              };
            }
            return {
              text: {
                tr: 'Karmaşık bir pusuda omzundan ok yarası aldın; eve topallayarak döndün.',
                en: 'An arrow grazes your shoulder in a chaotic skirmish. You limp home alive.'
              },
              effects: { health: -16, fame: 7, skills: { combat: 3 }, affliction: 'battle_wound' },
              tone: 'bad'
            };
          }
        },
        {
          id: 'pay_scutage',
          label: { tr: 'Sefer vergisini öde (20 Altın)', en: 'Pay the scutage tax (20 Gold)' },
          hint: { tr: 'Askerlikten muaf ol', en: 'Avoid military service' },
          canChoose: (state) => state.character.gold >= 20,
          resolve: () => ({
            text: {
              tr: 'Kâhya gümüşleri kesesine atıp adını sefer defterinden sildi.',
              en: 'The bailiff pockets your silver and strikes your name from the muster roll.'
            },
            effects: { gold: -20, happiness: 2 },
            tone: 'neutral'
          })
        }
      ]
    },
    {
      id: 'winter_fever',
      stage: 'adulthood',
      icon: '🩺',
      tag: { tr: 'SALGIN', en: 'PLAGUE' },
      title: { tr: 'Kış Humması', en: 'The Winter Flux' },
      description: {
        tr: 'Bölgede sert bir öksürük salgını yayılıyor. Göğsün sıkışıyor ve ateşin yükseliyor.',
        en: 'A bitter cough sweeps through the parish. Your chest aches and fever threatens to take hold.'
      },
      minAge: 18,
      maxAge: 54,
      weight: 8,
      choices: [
        {
          id: 'hire_apothecary',
          label: { tr: 'Hekime başvur (12 Altın)', en: 'Pay the apothecary (12 Gold)' },
          hint: { tr: 'Sağlığını korumanın en iyi yolu', en: 'Best chance to preserve health' },
          canChoose: (state) => state.character.gold >= 12,
          resolve: () => ({
            text: {
              tr: 'Acı şifalı karışımlar birkaç günde ateşini düşürdü; hızla toparlandın.',
              en: 'Bitter herbal draughts break the fever within days. You recover swiftly.'
            },
            effects: { gold: -12, health: 4, happiness: 3 },
            tone: 'good'
          })
        },
        {
          id: 'endure_fever',
          label: { tr: 'Ocak başında kendi başına atlat', en: 'Endure it by the hearth' },
          hint: { tr: 'Altını koru, humma riski', en: 'Save gold, risk lasting fever' },
          resolve: () => ({
            text: {
              tr: 'Haftalarca titreyerek direndin. Ateş bedenine yerleşti.',
              en: 'You sweat through weeks of chills. A lingering fever settles in.'
            },
            effects: { health: -10, happiness: -6, affliction: 'fever' },
            tone: 'bad'
          })
        }
      ]
    },

    /* ----- JOB-SPECIFIC ADULTHOOD EVENTS ----- */
    {
      id: 'job_serf_corvee',
      stage: 'adulthood',
      icon: '🌾',
      tag: { tr: 'SERF', en: 'SERF' },
      title: { tr: 'Kâhyanın Angaryası', en: 'The Bailiff’s Corvee' },
      description: {
        tr: 'Malikâne kâhyası şiddetli yağmurun ardından hendekleri temizlemek için ek angarya emretti.',
        en: 'The manor bailiff demands extra unpaid labor clearing ditches after heavy rains.'
      },
      minAge: 16,
      maxAge: 65,
      professions: ['field_hand', 'tenant_farmer'],
      weight: 14,
      choices: [
        {
          id: 'toil_quietly',
          label: { tr: 'Sessizce çamurda çalış', en: 'Work through the mud without complaint' },
          hint: { tr: 'Huzuru koru, zanaat kazan', en: 'Keep peace, build craftsmanship' },
          resolve: () => ({
            text: {
              tr: 'Sırtın günlerce ağrıdı ama kâhya eline fazladan ekmek ve birkaç sikke tutuşturdu.',
              en: 'Your back aches for days, yet the bailiff slips you an extra loaf and copper.'
            },
            effects: { gold: 5, health: -5, skills: { craftsmanship: 3 } },
            tone: 'neutral'
          })
        },
        {
          id: 'organize_villagers',
          label: { tr: 'Köylüleri akıllıca örgütle', en: 'Organize the workers efficiently' },
          hint: { tr: 'İdare ve şöhret kazan', en: 'Gain Stewardship & Fame' },
          resolve: () => ({
            text: {
              tr: 'Akıllıca tahliye planın işi erkenden bitirdi. Köylüler önderliğini övdü.',
              en: 'Your clever drainage plan finishes the work early. Fellow villagers praise your leadership.'
            },
            effects: { fame: 5, happiness: 5, skills: { stewardship: 4 } },
            tone: 'good'
          })
        }
      ]
    },
    {
      id: 'job_guard_smugglers',
      stage: 'adulthood',
      icon: '🛡️',
      tag: { tr: 'MUHAFIZ', en: 'TOWN GUARD' },
      title: { tr: 'Doğu Kapısında Kaçakçılar', en: 'Smugglers at the East Gate' },
      description: {
        tr: 'Gece nöbetinde, sur kapısından vergisiz şarap fıçıları geçirmeye çalışan maskeli adamlar yakaladın.',
        en: 'During night watch, you catch hooded men sneaking untaxed wine barrels beneath the portcullis.'
      },
      minAge: 16,
      maxAge: 65,
      professions: ['levy_footman', 'man_at_arms', 'sergeant'],
      weight: 15,
      choices: [
        {
          id: 'arrest_smugglers',
          label: { tr: 'Boruyu çal ve onları tutuklat', en: 'Sound the horn and arrest them' },
          hint: { tr: 'Komutan ödülü ve şöhret kazan', en: 'Earn captain’s bounty and Fame' },
          resolve: () => ({
            text: {
              tr: 'Kısa bir arbedenin ardından kaçakçılar zincire vuruldu. Yüzbaşı seni ödüllendirdi.',
              en: 'A brief scuffle ends with the smugglers in irons. The captain rewards your vigilance.'
            },
            effects: { gold: 18, fame: 9, health: -4, skills: { combat: 4 } },
            tone: 'fame'
          })
        },
        {
          id: 'take_bribe',
          label: { tr: 'Ağır bir kese kabul edip göz yum', en: 'Accept a heavy purse and look away' },
          hint: { tr: 'Yüksek altın, şöhret kaybı', en: 'Large gold payout, lowers honor' },
          resolve: () => ({
            text: {
              tr: 'Karanlıkta gümüşler şıngırdadı; arabalar sessizce şehirden geçti.',
              en: 'Silver clinks softly in the dark. The wagons roll through undisturbed.'
            },
            effects: { gold: 34, fame: -6 },
            tone: 'neutral'
          })
        }
      ]
    },
    {
      id: 'job_artisan_commission',
      stage: 'adulthood',
      icon: '⚒️',
      tag: { tr: 'ZANAATKÂR', en: 'ARTISAN' },
      title: { tr: 'Soylu Siparişi', en: 'A Noble Commission' },
      description: {
        tr: 'Ziyarete gelen bir lord, şöleninden önce atölyenden özel bir ustalık eseri talep etti.',
        en: 'A visiting lord requests a bespoke masterwork piece from your workshop before his feast.'
      },
      minAge: 16,
      maxAge: 70,
      professions: ['master_artisan', 'guildmaster'],
      weight: 15,
      choices: [
        {
          id: 'craft_masterwork',
          label: { tr: 'Mum ışığında kusursuzca işle', en: 'Work by candlelight to perfect it' },
          hint: { tr: 'Yüksek altın, şöhret ve zanaat', en: 'Big gold, Fame, and Craftsmanship' },
          resolve: () => ({
            text: {
              tr: 'Lord ustalığına hayran kaldı ve bedelini damgalı altınlarla cömertçe ödedi.',
              en: 'The lord marvels at your craftsmanship and pays handsomely in stamped gold.'
            },
            effects: { gold: 42, fame: 12, health: -4, skills: { craftsmanship: 5 } },
            tone: 'fame'
          })
        },
        {
          id: 'delegate_apprentice',
          label: { tr: 'İşin çoğunu kalfalara devret', en: 'Have assistants handle the bulk' },
          hint: { tr: 'Makul kazanç, sağlığı koru', en: 'Modest pay, preserve health' },
          resolve: () => ({
            text: {
              tr: 'Sipariş vaktinde teslim edildi ve tatmin edici bir ücret getirdi.',
              en: 'The work is delivered on time and earns a solid, unremarkable fee.'
            },
            effects: { gold: 18, skills: { stewardship: 3 } },
            tone: 'good'
          })
        }
      ]
    },
    {
      id: 'job_merchant_caravan',
      stage: 'adulthood',
      icon: '🐪',
      tag: { tr: 'TÜCCAR', en: 'MERCHANT' },
      title: { tr: 'Baharat Kervanı', en: 'The Spice Caravan' },
      description: {
        tr: 'Lonca ortakları seni doğudan karabiber getirecek riskli bir kervana ortak olmaya çağırıyor.',
        en: 'Fellow guild traders invite you to co-fund a risky overland caravan carrying eastern pepper.'
      },
      minAge: 16,
      maxAge: 70,
      professions: ['peddler', 'shopkeeper', 'caravan_trader', 'merchant_prince'],
      weight: 15,
      choices: [
        {
          id: 'invest_caravan',
          label: { tr: 'Kervana 30 Altın yatır', en: 'Invest 30 Gold in the cargo' },
          hint: { tr: 'Sağ salim dönerse büyük kâr', en: 'High reward if it arrives safely' },
          canChoose: (state) => state.character.gold >= 30,
          resolve: (state) => {
            const bonus = state.character.skills.stewardship >= 30 ? 0.2 : 0;
            if (Math.random() < 0.6 + bonus) {
              return {
                text: {
                  tr: 'Kervan nadir baharatlarla yüklü döndü! Hesap defterin kârla taştı.',
                  en: 'The caravan returns laden with rare spices! Your ledger swells with profit.'
                },
                effects: { gold: 68, fame: 10, happiness: 10, skills: { stewardship: 5 } },
                tone: 'fame'
              };
            }
            return {
              text: {
                tr: 'Dağ geçidinde haydutlar bir arabayı yağmaladı. Sermayeni kaybettin.',
                en: 'Bandits raid a wagon on the mountain pass. You lose your stake.'
              },
              effects: { gold: -30, happiness: -8 },
              tone: 'bad'
            };
          }
        },
        {
          id: 'broker_contracts',
          label: { tr: 'Yalnızca lonca sözleşmelerini yaz', en: 'Broker the guild paperwork instead' },
          hint: { tr: 'Güvenli gelir ve okuryazarlık', en: 'Safe steady profit & Literacy' },
          resolve: () => ({
            text: {
              tr: 'Kusursuz senetler hazırlayıp güvenilir bir komisyon aldın.',
              en: 'You draw up clean charters and collect a reliable broker’s fee.'
            },
            effects: { gold: 20, skills: { literacy: 3, stewardship: 3 } },
            tone: 'good'
          })
        }
      ]
    },
    {
      id: 'job_knight_tourney',
      stage: 'adulthood',
      icon: '🏇',
      tag: { tr: 'ŞÖVALYE', en: 'KNIGHT' },
      title: { tr: 'Kraliyet Turnuvası', en: 'The Royal Tourney' },
      description: {
        tr: 'Münadiler başkentte büyük bir mızrak turnuvası ilan etti. Lordlar ve leydiler çadırları doldurdu.',
        en: 'Heralds proclaim a grand joust at the capital. Lords and ladies fill the pavilions.'
      },
      minAge: 16,
      maxAge: 60,
      professions: ['knight_captain'],
      weight: 15,
      choices: [
        {
          id: 'ride_lists',
          label: { tr: 'Mızrak meydanına çık', en: 'Enter the jousting lists' },
          hint: { tr: 'Şan ve fidye kesesi, yaralanma riski', en: 'Glory and ransom purse, risk injury' },
          resolve: (state) => {
            const chance = state.character.skills.combat >= 40 ? 0.7 : 0.45;
            if (Math.random() < chance) {
              return {
                text: {
                  tr: 'Mızrağın rakibinin miğferinde parçalandı! Kalabalık hanenin adını haykırdı.',
                  en: 'Your lance shatters cleanly on your rival’s helm! The crowd chants your house name.'
                },
                effects: { gold: 48, fame: 16, happiness: 12, skills: { combat: 5 } },
                tone: 'fame'
              };
            }
            return {
              text: {
                tr: 'Üçüncü turda eyerden düştün; kaburgan morardı ama onurun yerinde kaldı.',
                en: 'You are unhorsed in the third pass and nurse bruised ribs, yet retain your honor.'
              },
              effects: { health: -14, fame: 4, skills: { combat: 3 } },
              tone: 'bad'
            };
          }
        },
        {
          id: 'judge_lists',
          label: { tr: 'Meydan hakemi olarak görev al', en: 'Serve as marshal of the lists' },
          hint: { tr: 'Güvenli itibar ve idare', en: 'Safe prestige and Stewardship' },
          resolve: () => ({
            text: {
              tr: 'Öfkeli soylular arasında düzeni sağladın ve efendinin sessiz saygısını kazandın.',
              en: 'You keep order among hot-blooded nobles and earn the liege’s quiet respect.'
            },
            effects: { gold: 16, fame: 7, skills: { stewardship: 3 } },
            tone: 'good'
          })
        }
      ]
    },
    {
      id: 'job_advisor_intrigue',
      stage: 'adulthood',
      icon: '👑',
      tag: { tr: 'KRALİYET DİVANI', en: 'ROYAL COURT' },
      title: { tr: 'Divanda Fısıltılar', en: 'Whispers in the Council Chamber' },
      description: {
        tr: 'Rakip bir dük yıkıcı bir savaş vergisi öneriyor; hükümdar ise senin görüşünü bekliyor.',
        en: 'A rival duke proposes a ruinous war tax while the monarch looks to you for counsel.'
      },
      minAge: 18,
      maxAge: 80,
      professions: ['priest_scholar', 'bishop_chancellor'],
      weight: 16,
      choices: [
        {
          id: 'advise_reform',
          label: { tr: 'Dengeli bir hazine fermanı sun', en: 'Present a balanced treasury charter' },
          hint: { tr: 'Büyük şöhret, idare ve taç lütfu', en: 'Great Fame, Stewardship, and Crown favor' },
          resolve: () => ({
            text: {
              tr: 'Hükümdar dükün itirazlarına rağmen fermanını kabul etti ve devlet aklını ödüllendirdi.',
              en: 'The monarch adopts your charter over the duke’s protests and rewards your statecraft.'
            },
            effects: { gold: 58, fame: 15, happiness: 8, skills: { stewardship: 5, literacy: 4 } },
            tone: 'fame'
          })
        },
        {
          id: 'back_duke',
          label: { tr: 'Bir iyilik karşılığında dükü destekle', en: 'Quietly support the duke for a favor' },
          hint: { tr: 'Büyük altın armağanı, şöhret riski', en: 'Large gold gift, risks reputation' },
          resolve: () => ({
            text: {
              tr: 'Gece yarısı dükün adamları odana gümüş dolu bir sandık bıraktı.',
              en: 'The duke’s agents deliver a chest of silver to your quarters at midnight.'
            },
            effects: { gold: 78, fame: -8 },
            tone: 'neutral'
          })
        }
      ]
    },

    {
      id: 'plague_outbreak',
      stage: 'adulthood',
      icon: '☠️',
      tag: { tr: 'KARA VEBA', en: 'PLAGUE' },
      title: { tr: 'Kasabada Kara Veba', en: 'The Black Pestilence' },
      description: {
        tr: 'Liman kasabasından gelen gemiler karanlık bir salgın getirdi. Çanlar durmaksızın çalıyor.',
        en: 'Ships from the coast bring a dark pestilence. Parish bells toll without cease.'
      },
      minAge: 18,
      maxAge: 90,
      weight: 6,
      choices: [
        {
          id: 'flee_countryside',
          label: { tr: 'Kırsala sığın (20 Altın)', en: 'Flee to the countryside (20 Gold)' },
          hint: { tr: 'Vebadan korunmanın en güvenli yolu', en: 'Safest way to avoid the plague' },
          canChoose: (state) => state.character.gold >= 20,
          resolve: () => ({
            text: {
              tr: 'Salgın yatışana dek tepelerdeki bir kulübede güvenle bekledin.',
              en: 'You wait out the worst of the pestilence safely in a hillside cottage.'
            },
            effects: { gold: -20, happiness: -3 },
            tone: 'neutral'
          })
        },
        {
          id: 'stay_town',
          label: { tr: 'Evinde kal ve dua et', en: 'Remain home and pray' },
          hint: { tr: 'Yüksek veba bulaşma riski', en: 'High risk of contracting Plague' },
          resolve: (state) => {
            const hasAmulet = ((state.dynasty && state.dynasty.heirlooms) || []).includes('healers_amulet');
            let catchChance = hasAmulet ? 0.16 : 0.32;
            if (state.character.health >= 75) catchChance *= 0.75;
            if (Math.random() < catchChance) {
              return {
                text: {
                  tr: 'Korkunç ateş ve kara lekeler belirdi; Kara Veba sana da bulaştı!',
                  en: 'Dark swellings and burning chills strike—you have caught the Plague!'
                },
                effects: { health: -8, happiness: -10, affliction: 'plague' },
                tone: 'bad'
              };
            }
            return {
              text: {
                tr: 'Mucize eseri salgını hastalanmadan atlattın.',
                en: 'By sheer fortune, the pestilence spares your household.'
              },
              effects: { happiness: 4, fame: 3 },
              tone: 'good'
            };
          }
        }
      ]
    },

    /* ----- PROPERTY-SPECIFIC EVENTS ----- */
    {
      id: 'prop_bumper_harvest',
      stage: 'adulthood',
      icon: '🌾',
      tag: { tr: 'MÜLK', en: 'ESTATE' },
      title: { tr: 'Bereketli Hasat', en: 'Bumper Harvest' },
      description: {
        tr: 'Toprakların ve değirmenin bu yıl görülmemiş ölçüde bolluk verdi; ambarlar dolup taşıyor.',
        en: 'Your fields and mill yielded an extraordinary harvest this season; granaries are overflowing.'
      },
      minAge: 16,
      maxAge: 120,
      weight: 12,
      condition: (state) => (state.estates || []).some((p) => p.typeId === 'field' || p.typeId === 'mill'),
      choices: [
        {
          id: 'sell_surplus',
          label: { tr: 'Fazla ürünü kasaba pazarında sat', en: 'Sell the surplus at town market' },
          hint: { tr: 'Yüksek altın kazancı', en: 'Strong gold profit' },
          resolve: () => ({
            text: {
              tr: 'Tüccarlar tahılın için yarıştı; kesen bolca altınla doldu.',
              en: 'Merchants bid eagerly for your grain, filling your coffers.'
            },
            effects: { gold: 34, happiness: 6 },
            tone: 'good'
          })
        },
        {
          id: 'share_harvest',
          label: { tr: 'Bir kısmını kiracılarınla paylaş', en: 'Share part of the harvest with tenants' },
          hint: { tr: 'Şöhret ve mutluluk kazan', en: 'Gain Fame and Joy' },
          resolve: () => ({
            text: {
              tr: 'Cömertliğin köyde dilden dile dolaştı; adın hayırla anılıyor.',
              en: 'Word of your generosity spreads across the shire, boosting your renown.'
            },
            effects: { gold: 14, fame: 10, happiness: 10 },
            tone: 'fame'
          })
        }
      ]
    },
    {
      id: 'prop_tavern_brawl',
      stage: 'adulthood',
      icon: '🍺',
      tag: { tr: 'HAN', en: 'TAVERN' },
      title: { tr: 'Handa Kavga', en: 'Tavern Brawl' },
      description: {
        tr: 'Sarhoş paralı askerler hanında sandalyeleri parçalayıp kavgaya tutuştu!',
        en: 'Drunken mercenaries start smashing benches and brawling inside your tavern!'
      },
      minAge: 16,
      maxAge: 120,
      weight: 12,
      condition: (state) => (state.estates || []).some((p) => p.typeId === 'tavern'),
      choices: [
        {
          id: 'break_up_brawl',
          label: { tr: 'Kavgayı bizzat ayır', en: 'Break up the brawl yourself' },
          hint: { tr: 'Mülkü koru, yaralanma riski', en: 'Protect the tavern, risk injury' },
          resolve: () => ({
            text: {
              tr: 'Sert bir müdahaleyle kavgacıları kapı dışarı ettin. Müşteriler cesaretini alkışladı.',
              en: 'You haul the troublemakers outside yourself. Patrons cheer your nerve.'
            },
            effects: { fame: 6, health: -6, propertyDamage: 5 },
            tone: 'good'
          })
        },
        {
          id: 'call_watch',
          label: { tr: 'Şehir muhafızlarına rüşvet ver (12 Altın)', en: 'Pay the watch to clear them out (12 Gold)' },
          hint: { tr: 'Hasarı önle, altın öde', en: 'Prevent heavy damage for gold' },
          canChoose: (state) => state.character.gold >= 12,
          resolve: () => ({
            text: {
              tr: 'Muhafızlar hızla düzeni sağladı; hanın büyük hasar görmeden kurtuldu.',
              en: 'The watch restores order swiftly before serious damage is done.'
            },
            effects: { gold: -12, propertyDamage: 4 },
            tone: 'neutral'
          })
        }
      ]
    },
    {
      id: 'prop_tax_audit',
      stage: 'adulthood',
      icon: '⚖️',
      tag: { tr: 'VERGİ', en: 'TAX AUDIT' },
      title: { tr: 'Kraliyet Vergi Denetimi', en: 'Royal Tax Audit' },
      description: {
        tr: 'Kraliyet müfettişleri kapına gelip sahip olduğun mülklerin gelir kayıtlarını incelemek istiyor.',
        en: 'Royal assessors arrive at your door demanding to inspect the ledgers of your estates.'
      },
      minAge: 16,
      maxAge: 120,
      weight: 10,
      condition: (state) => (state.estates || []).length > 0,
      choices: [
        {
          id: 'pay_assessment',
          label: { tr: 'Ek vergiyi öde (22 Altın)', en: 'Pay the tax assessment (22 Gold)' },
          hint: { tr: 'Sorunsuzca kapat', en: 'Settle cleanly without trouble' },
          canChoose: (state) => state.character.gold >= 22,
          resolve: () => ({
            text: {
              tr: 'Müfettişler makbuzu mühürleyip ayrıldı; itibarın lekesiz kaldı.',
              en: 'The assessors seal your receipt and depart, leaving your standing spotless.'
            },
            effects: { gold: -22, fame: 3 },
            tone: 'neutral'
          })
        },
        {
          id: 'dispute_audit',
          label: { tr: 'Hesaplarla itiraz et', en: 'Dispute the assessment with your ledgers' },
          hint: { tr: 'İdare becerisi yüksekse vergiden kurtul', en: 'High Stewardship avoids the tax' },
          resolve: (state) => {
            if (state.character.skills.stewardship >= 20 || Math.random() < 0.45) {
              return {
                text: {
                  tr: 'Kusursuz defterlerin müfettişleri ikna etti; tek kuruş ödemedin!',
                  en: 'Your meticulous accounts convince the assessors—you owe nothing!'
                },
                effects: { fame: 6, skills: { stewardship: 3 } },
                tone: 'fame'
              };
            }
            const fine = Math.min(state.character.gold, 30);
            return {
              text: {
                tr: 'İtirazın reddedildi ve üzerine ceza kesildi.',
                en: 'Your appeal fails and they levy a steeper fine.'
              },
              effects: { gold: -fine, happiness: -6 },
              tone: 'bad'
            };
          }
        }
      ]
    },
    {
      id: 'prop_roof_collapse',
      stage: 'adulthood',
      icon: '🏚️',
      tag: { tr: 'FELAKET', en: 'DISASTER' },
      title: { tr: 'Çatı Çökmesi', en: 'Roof Collapse' },
      description: {
        tr: 'Şiddetli fırtına mülklerinden birinin kirişlerini kırdı ve çatının bir kısmı çöktü!',
        en: 'A violent storm snaps the rafters of one of your buildings, collapsing part of the roof!'
      },
      minAge: 16,
      maxAge: 120,
      weight: 9,
      condition: (state) => (state.estates || []).some((p) => ['cottage', 'tavern', 'manor', 'castle'].includes(p.typeId)),
      choices: [
        {
          id: 'emergency_repair',
          label: { tr: 'Hemen marangoz çağır (18 Altın)', en: 'Hire carpenters immediately (18 Gold)' },
          hint: { tr: 'Hasarı en aza indir', en: 'Minimize structural damage' },
          canChoose: (state) => state.character.gold >= 18,
          resolve: () => ({
            text: {
              tr: 'Ustalar yağmur içeri dolmadan çatıyı destekleyip onardı.',
              en: 'Carpenters brace and patch the roof before the rain ruins the interior.'
            },
            effects: { gold: -18, propertyDamage: 8 },
            tone: 'neutral'
          })
        },
        {
          id: 'leave_damaged',
          label: { tr: 'Şimdilik olduğu gibi bırak', en: 'Leave it for now' },
          hint: { tr: 'Mülk durumu ciddi ölçüde düşer', en: 'Heavy condition loss' },
          resolve: () => ({
            text: {
              tr: 'Yağmur ve rüzgâr içeriyi harap etti; mülkün ağır hasar aldı.',
              en: 'Wind and rain batter the interior, severely reducing its condition.'
            },
            effects: { propertyDamage: 28, happiness: -5 },
            tone: 'bad'
          })
        }
      ]
    },

    {
      id: 'town_tavern_partnership',
      stage: 'adulthood',
      icon: '🍺',
      tag: { tr: 'FIRSAT', en: 'OPPORTUNITY' },
      title: { tr: 'Devredilen Kasaba Hanı', en: 'A Tavern Up for Transfer' },
      description: {
        tr: 'Yaşlanan bir hancı emekli olmak istiyor ve sana işlek hanının tapusunu piyasa değerinin çok altında devretmeyi teklif ediyor.',
        en: 'A retiring innkeeper offers to transfer the deed of his bustling tavern to you far below market price.'
      },
      minAge: 18,
      maxAge: 65,
      weight: 8,
      condition: (state) => !(state.estates || []).some((p) => p.typeId === 'tavern'),
      choices: [
        {
          id: 'buy_tavern_bargain',
          label: { tr: 'Hanı kelepir fiyata devral (45 Altın)', en: 'Take over the tavern at a bargain (45 Gold)' },
          hint: { tr: 'Han mülkü ve düzenli pasif gelir kazan', en: 'Acquire a Tavern estate & steady passive income' },
          canChoose: (state) => state.character.gold >= 45,
          resolve: () => ({
            text: {
              tr: 'Anahtarları teslim aldın! Artık kasabanın en işlek hanının sahibisin.',
              en: 'You take the keys! You are now the proud proprietor of the town’s liveliest tavern.'
            },
            effects: { gold: -45, fame: 5, grantEstate: 'tavern' },
            tone: 'fame'
          })
        },
        {
          id: 'decline_tavern',
          label: { tr: 'Teşekkür edip reddet', en: 'Decline politely' },
          hint: { tr: 'Altınını elinde tut', en: 'Keep your gold' },
          resolve: () => ({
            text: {
              tr: 'Hancıyla son bir kadeh kaldırıp kendi işine döndün.',
              en: 'You share one last cup with the innkeeper and return to your affairs.'
            },
            effects: { happiness: 3 },
            tone: 'neutral'
          })
        }
      ]
    },
    {
      id: 'town_well_dispute',
      stage: 'adulthood',
      icon: '🪣',
      tag: { tr: 'KASABA', en: 'TOWN' },
      title: { tr: 'Köy Kuyusu Tartışması', en: 'The Village Well Dispute' },
      description: {
        tr: 'Kurak geçen haftaların ardından iki komşu aile ortak kuyunun sırası yüzünden kavgaya tutuştu.',
        en: 'After dry weeks, two neighboring families come to blows over turns at the communal well.'
      },
      minAge: 18,
      maxAge: 54,
      weight: 8,
      choices: [
        {
          id: 'mediate_well',
          label: { tr: 'Adil bir su sırası çizelgesi öner', en: 'Propose a fair water schedule' },
          hint: { tr: 'İdare ve Şöhret kazan', en: 'Gain Stewardship & Fame' },
          resolve: () => ({
            text: {
              tr: 'İki aile de önerini kabul etti; mahallede sözüne güvenilir biri oldun.',
              en: 'Both families accept your plan; your reputation for fairness grows.'
            },
            effects: { fame: 5, happiness: 5, skills: { stewardship: 3 } },
            tone: 'good'
          })
        },
        {
          id: 'dig_deeper_well',
          label: { tr: 'Kuyuyu derinleştirmek için yardım et', en: 'Pitch in to deepen the well' },
          hint: { tr: 'Zanaat ve Cömert özelliği', en: 'Gain Craftsmanship & Generous trait' },
          resolve: () => ({
            text: {
              tr: 'Emeğin sayesinde su yeniden gürleşti; herkes sana minnettar.',
              en: 'Your labor restores the water flow; the entire street thanks you.'
            },
            effects: { health: -3, fame: 6, skills: { craftsmanship: 3 }, trait: 'Generous' },
            tone: 'good'
          })
        }
      ]
    },
    {
      id: 'town_almanac_seller',
      stage: 'adulthood',
      icon: '📚',
      tag: { tr: 'BİLGİ', en: 'KNOWLEDGE' },
      title: { tr: 'Gezgin Kitapçı', en: 'The Wandering Bookseller' },
      description: {
        tr: 'Çantası el yazması takvimler ve hesap kitaplarıyla dolu bir gezgin kitapçı kasabadan geçiyor.',
        en: 'A traveling bookseller passes through town with a satchel of almanacs and treatises.'
      },
      minAge: 18,
      maxAge: 54,
      weight: 8,
      choices: [
        {
          id: 'buy_almanac',
          label: { tr: 'Hesap ve tarım kitabı al (10 Altın)', en: 'Buy an accounts & farming almanac (10 Gold)' },
          hint: { tr: 'Okuryazarlık ve İdare kazan', en: 'Gain Literacy & Stewardship' },
          canChoose: (state) => state.character.gold >= 10,
          resolve: () => ({
            text: {
              tr: 'Akşamları mum ışığında okuduğun sayfalar ufkunu açtı.',
              en: 'Reading by candlelight sharpens both your letters and your reckoning.'
            },
            effects: { gold: -10, skills: { literacy: 4, stewardship: 3 }, happiness: 4 },
            tone: 'good'
          })
        },
        {
          id: 'chat_bookseller',
          label: { tr: 'Uzak diyarlardan haber sor', en: 'Ask for news of distant lands' },
          hint: { tr: 'Ücretsiz keyifli sohbet', en: 'Free pleasant conversation' },
          resolve: () => ({
            text: {
              tr: 'Diyarın dört bir yanından gelen haberlerle keyifli bir akşam geçirdin.',
              en: 'You enjoy a lively evening hearing tales from across the realm.'
            },
            effects: { happiness: 5, skills: { literacy: 1 } },
            tone: 'neutral'
          })
        }
      ]
    },

    /* ----- KINGDOM WAR & MILITARY CAMPAIGN EVENT ----- */
    {
      id: 'kingdom_war_campaign',
      stage: 'adulthood',
      icon: '⚔️',
      tag: { tr: 'SAVAŞ SEFERİ', en: 'WAR CAMPAIGN' },
      title: { tr: 'Cephe Çağrısı', en: 'Call to the Front' },
      description: {
        tr: 'Krallığın savaştayken sancaklar toplanıyor. Savaş meydanına çıkmak, vergi ödemek veya paralı asker tutmak zorundasın.',
        en: 'Banners muster as your kingdom wages war. You must answer the front, pay war taxes, or hire mercenaries.'
      },
      minAge: 16,
      maxAge: 75,
      weight: 24,
      condition: (state) => Boolean(state.war && state.war.active),
      choices: [
        {
          id: 'lead_troops',
          label: { tr: 'Cepheye katıl / Birliklere komuta et', en: 'Enlist / Lead troops in battle' },
          hint: { tr: 'Savaşçılıkla ölçeklenir; yüksek Şöhret, ganimet ve terfi, yaralanma/ölüm riski', en: 'Scales with Combat; high Fame, loot & promotion, injury/death risk' },
          resolve: (state) => {
            const combat = state.character.skills.combat || 0;
            const roll = Math.random();
            if (roll < 0.38 + Math.min(0.42, combat * 0.01)) {
              return {
                text: {
                  tr: 'Cephede destansı bir zafer kazandın! Ganimet, şöhret ve saraydan terfi kazandın.',
                  en: 'You lead a heroic charge to victory! You earn plunder, great renown, and battlefield honors.'
                },
                effects: { gold: 45, fame: 18, royalFavor: 16, skills: { combat: 6 }, promoteTitle: true, trait: 'Veteran' },
                tone: 'fame'
              };
            }
            if (roll < 0.85) {
              return {
                text: {
                  tr: 'Çarpışmada ağır bir kılıç yarası aldın ama sancak altında direnip geri döndün.',
                  en: 'You suffer a deep sword wound in the melee, yet hold the line and return alive.'
                },
                effects: { health: -24, fame: 9, royalFavor: 8, skills: { combat: 4 }, affliction: 'battle_wound' },
                tone: 'bad'
              };
            }
            return {
              text: {
                tr: 'Düşman süvarilerinin saldırısında ölümcül darbe aldın!',
                en: 'A devastating enemy cavalry charge strikes you down on the battlefield!'
              },
              effects: { health: -65, fame: 12, affliction: 'battle_wound' },
              tone: 'bad'
            };
          }
        },
        {
          id: 'pay_war_tax',
          label: { tr: 'Savaş vergisi öde (25 Altın)', en: 'Pay war taxes (25 Gold)' },
          hint: { tr: 'Güvenli seçenek, Saray Lütfu kazan', en: 'Safe choice, gain Royal Favor' },
          canChoose: (state) => state.character.gold >= 25,
          resolve: () => ({
            text: {
              tr: 'Kraliyet hazinesine savaş katkı payını ödeyip cepheden uzak kaldın.',
              en: 'You pay your war contribution to the crown treasury and remain safely at home.'
            },
            effects: { gold: -25, royalFavor: 8 },
            tone: 'neutral'
          })
        },
        {
          id: 'lead_vanguard_brave',
          requiresTrait: 'Brave',
          label: { tr: 'Öncü birlikle düşman sancağına saldır', en: 'Charge the enemy banner at the vanguard' },
          hint: { tr: 'Cesur özelliği: Yüksek zafer şansı ve nadir Savaş Sancağı yadigârı', en: 'Brave bonus: High victory odds & chance to capture War Banner relic' },
          resolve: (state) => {
            const hasSword = (state.dynasty.heirlooms || []).includes('ancestral_sword');
            const winChance = 0.65 + (hasSword ? 0.15 : 0);
            if (Math.random() < winChance) {
              return {
                text: {
                  tr: 'Korkusuz hücumun düşman hattını yardı ve sancaklarını ele geçirdin!',
                  en: 'Your fearless vanguard charge shatters the enemy line and seizes their war banner!'
                },
                effects: { gold: 65, fame: 22, royalFavor: 18, skills: { combat: 6 }, promoteTitle: true, trait: 'Veteran', heirloom: 'war_banner' },
                tone: 'fame'
              };
            }
            return {
              text: {
                tr: 'Yiğitçe savaştın ama ok yağmuru altında yaralanıp çekildin.',
                en: 'You fight fiercely at the front, taking a wound under a hail of arrows.'
              },
              effects: { health: -18, fame: 12, royalFavor: 10, affliction: 'battle_wound' },
              tone: 'bad'
            };
          }
        },
        {
          id: 'fund_mercenaries',
          label: { tr: 'Paralı asker birliği finanse et (60 Altın)', en: 'Fund a mercenary company (60 Gold)' },
          hint: { tr: 'Yaralanmadan yüksek Şöhret ve Lütuf', en: 'High Fame & Royal Favor without risking injury' },
          canChoose: (state) => state.character.gold >= 60,
          resolve: () => ({
            text: {
              tr: 'Tutturduğun paralı askerler düşman hattını yardı; hükümdar cömertliğini övdü.',
              en: 'Your funded mercenaries shatter an enemy flank; the monarch praises your patronage.'
            },
            effects: { gold: -60, fame: 14, royalFavor: 16 },
            tone: 'fame'
          })
        }
      ]
    },

    /* ----- ROYAL COURT & INTRIGUE EVENTS ----- */
    {
      id: 'court_assassination_plot',
      stage: 'adulthood',
      icon: '🗡️',
      tag: { tr: 'SARAY ENTRİKASI', en: 'COURT INTRIGUE' },
      title: { tr: 'Kadehteki Zehir', en: 'Poison in the Goblet' },
      description: {
        tr: 'Bir ziyafette güvenilir bir hizmetkâr, şarap kadehinde garip bir koku olduğunu fısıldıyor.',
        en: 'At a royal banquet, a loyal servant whispers that your wine goblet smells faintly of bitter almonds.'
      },
      minAge: 18,
      maxAge: 120,
      weight: 10,
      condition: (state) => hasCourtAccess(state),
      choices: [
        {
          id: 'expose_assassin',
          label: { tr: 'Kadehi yere döküp komplocuyu ifşa et', en: 'Spill the wine and accuse the plotter' },
          hint: { tr: 'Şöhret ve Lütuf kazan', en: 'Gain Fame and Royal Favor' },
          resolve: () => ({
            text: {
              tr: 'Muhafızlar suikastçıyı yakaladı! Hükümdar soğukkanlılığını takdir etti.',
              en: 'Guards seize the assassin on the spot! The monarch admires your composure.'
            },
            effects: { fame: 10, royalFavor: 12, happiness: 5 },
            tone: 'fame'
          })
        },
        {
          id: 'quietly_avoid',
          label: { tr: 'Sessizce uzaklaş ve korumaları artır (20 Altın)', en: 'Slip away quietly and hire guards (20 Gold)' },
          hint: { tr: 'Güvenle sıyrıl', en: 'Stay safe quietly' },
          canChoose: (state) => state.character.gold >= 20,
          resolve: () => ({
            text: {
              tr: 'Kimseye belli etmeden salonu terk ettin ve muhafızlarını güçlendirdin.',
              en: 'You leave the hall without a scene and double your personal guard.'
            },
            effects: { gold: -20, happiness: 2 },
            tone: 'neutral'
          })
        }
      ]
    },
    {
      id: 'court_royal_marriage',
      stage: 'adulthood',
      icon: '💍',
      tag: { tr: 'SARAY', en: 'ROYAL COURT' },
      title: { tr: 'Saraydan Evlilik Teklifi', en: 'A Royal Marriage Proposal' },
      description: {
        tr: 'Hükümdarın kuzenlerinden birinin hanesi, seninle görkemli bir siyasi evlilik ittifakı öneriyor.',
        en: 'A cousin of the monarch proposes a prestigious political alliance with your house.'
      },
      minAge: 18,
      maxAge: 60,
      weight: 8,
      condition: (state) => hasCourtAccess(state),
      choices: [
        {
          id: 'accept_patronage',
          label: { tr: 'Düğün hediyelerini sun ve ittifakı onayla (50 Altın)', en: 'Send royal gifts and seal the bond (50 Gold)' },
          hint: { tr: 'Büyük Saray Lütfu ve Şöhret', en: 'Major Royal Favor and Fame' },
          canChoose: (state) => state.character.gold >= 50,
          resolve: () => ({
            text: {
              tr: 'Saray çevresi haneni tahtın en yakın dostları arasında görmeye başladı.',
              en: 'The court now regards your house among the closest kin of the crown.'
            },
            effects: { gold: -50, royalFavor: 20, fame: 14, happiness: 8 },
            tone: 'fame'
          })
        },
        {
          id: 'decline_politely',
          label: { tr: 'Nazikçe geri çevir', en: 'Decline politely' },
          hint: { tr: 'Altını koru, biraz lütuf kaybet', en: 'Save gold, lose minor favor' },
          resolve: () => ({
            text: {
              tr: 'Kibar mektubun kabul gördü ancak sarayda ufak bir soğukluk oluştu.',
              en: 'Your polite refusal is accepted, though a slight chill lingers at court.'
            },
            effects: { royalFavor: -5 },
            tone: 'neutral'
          })
        }
      ]
    },
    {
      id: 'court_treason_accusation',
      stage: 'adulthood',
      icon: '⚖️',
      tag: { tr: 'İHANET', en: 'TREASON' },
      title: { tr: 'İhanet Suçlaması', en: 'Accusation of Treason' },
      description: {
        tr: 'Kıskanç bir saray rakibi, düşman elçileriyle gizlice mektuplaştığını iddia ederek seni yargıya çıkardı!',
        en: 'A jealous rival accuses you before the royal council of secretly corresponding with enemy envoys!'
      },
      minAge: 18,
      maxAge: 120,
      weight: 9,
      condition: (state) => hasCourtAccess(state) && state.character.titleId !== 'monarch',
      choices: [
        {
          id: 'defend_with_wit',
          label: { tr: 'Divanda kanıtlarla kendini savun', en: 'Defend yourself before the council' },
          hint: { tr: 'Okuryazarlık & İdare ile beraat et', en: 'High Literacy & Stewardship clears your name' },
          resolve: (state) => {
            const score = state.character.skills.literacy + state.character.skills.stewardship;
            if (score >= 35 || Math.random() < 0.5) {
              return {
                text: {
                  tr: 'Sahte mühürleri kanıtlayıp rakibini rezil ettin! Divan seni akladı.',
                  en: 'You prove the letters were forged! The council clears you and disgraces your rival.'
                },
                effects: { fame: 12, royalFavor: 12, happiness: 8 },
                tone: 'fame'
              };
            }
            return {
              text: {
                tr: 'Divan şüpheyle dağıldı; itibarın ve saray lütfun ağır darbe aldı.',
                en: 'Doubt lingers in the chamber; your standing and Royal Favor suffer.'
              },
              effects: { fame: -12, royalFavor: -16, happiness: -8 },
              tone: 'bad'
            };
          }
        },
        {
          id: 'blackmail_accuser_cunning',
          requiresTrait: 'Cunning',
          label: { tr: 'Rakibinin gizli mektuplarıyla şantaj yap', en: 'Blackmail your accuser with secret letters' },
          hint: { tr: 'Kurnaz özelliği: Ücretsiz beraat ve tazminat altını', en: 'Cunning bonus: Free acquittal & hush-money gold' },
          resolve: () => ({
            text: {
              tr: 'Rakibin kendi sırlarının açığa çıkmasından korkup suçlamayı geri çekti ve sus payı ödedi!',
              en: 'Terrified of your leverage, your rival withdraws the charges and pays hush gold!'
            },
            effects: { gold: 40, fame: 8, royalFavor: 6, trait: 'Cunning' },
            tone: 'fame'
          })
        },
        {
          id: 'bribe_judges',
          label: { tr: 'Yargıçlara gizlice altın dağıt (45 Altın)', en: 'Quietly bribe the councilors (45 Gold)' },
          hint: { tr: 'Suçlamayı hızla düşür', en: 'Dismiss charges swiftly' },
          canChoose: (state) => state.character.gold >= 45,
          resolve: () => ({
            text: {
              tr: 'Dava ertesi sabah delil yetersizliğinden sessizce kapatıldı.',
              en: 'By morning, the charges are quietly dropped for lack of evidence.'
            },
            effects: { gold: -45, royalFavor: 2 },
            tone: 'neutral'
          })
        }
      ]
    },
    {
      id: 'court_rival_feud',
      stage: 'adulthood',
      icon: '🦅',
      tag: { tr: 'HANE REKABETİ', en: 'HOUSE FEUD' },
      title: { tr: 'Rakip Hane Kan Davası', en: 'Rival House Feud' },
      description: {
        tr: 'Komşu bir soylu hane, sınır taşlarını kaydırıp arazilerine göz diktiğini ilan etti.',
        en: 'A rival noble house moves boundary stones and challenges your claim in open court.'
      },
      minAge: 18,
      maxAge: 120,
      weight: 9,
      condition: (state) => hasCourtAccess(state),
      choices: [
        {
          id: 'duel_rival',
          label: { tr: 'Onur düellosuna meydan oku', en: 'Challenge their champion to a duel' },
          hint: { tr: 'Savaşçılıkla kazanıp büyük Şöhret al', en: 'Win with Combat for huge Fame' },
          resolve: (state) => {
            const chance = 0.4 + Math.min(0.45, (state.character.skills.combat || 0) * 0.01);
            if (Math.random() < chance) {
              return {
                text: {
                  tr: 'Rakibin şövalyesini silahsız bıraktın! Sınırların ve şanın korundu.',
                  en: 'You disarm their champion in the lists! Your lands and honor stand unchallenged.'
                },
                effects: { fame: 14, royalFavor: 8, skills: { combat: 4 } },
                tone: 'fame'
              };
            }
            return {
              text: {
                tr: 'Düelloda yaralandın ve rakip hane uzlaşma tazminatı aldı.',
                en: 'You are wounded in the duel and forced to pay a settlement.'
              },
              effects: { health: -16, gold: -25, affliction: 'battle_wound' },
              tone: 'bad'
            };
          }
        },
        {
          id: 'negotiate_truce',
          label: { tr: 'Diplomatik ateşkes teklif et', en: 'Negotiate a diplomatic truce' },
          hint: { tr: 'Barışçıl çözüm, İdare kazan', en: 'Peaceful resolution, gain Stewardship' },
          resolve: () => ({
            text: {
              tr: 'Sakin müzakerelerle kan dökülmeden adil bir sınır antlaşması imzalandı.',
              en: 'Calm diplomacy secures a fair boundary treaty without bloodshed.'
            },
            effects: { royalFavor: 6, skills: { stewardship: 4 }, happiness: 4 },
            tone: 'good'
          })
        }
      ]
    },

    {
      id: 'realm_peasant_revolt',
      stage: 'adulthood',
      icon: '🔥',
      tag: { tr: 'İSYAN', en: 'REVOLT' },
      title: { tr: 'Köylü Ayaklanması', en: 'Peasant Revolt' },
      description: {
        tr: 'Ağır vergiler ve artan huzursuzluk yüzünden öfkeli köylüler dirgenlerle kalenin önüne yürüdü!',
        en: 'Crushing taxes and rising unrest drive angry peasants with pitchforks to your gates!'
      },
      minAge: 16,
      maxAge: 120,
      weight: 22,
      condition: (state) => App.governance.canGovernRealm(state) && (state.realm.unrest || 0) >= 55,
      choices: [
        {
          id: 'crush_revolt',
          label: { tr: 'Garnizonla isyanı bastır', en: 'Crush the revolt with your garrison' },
          hint: { tr: 'Garnizon gücüne göre huzursuzluğu indirir', en: 'Garrison size determines outcome' },
          resolve: (state) => {
            const gar = App.governance.getGarrisonDef(state.realm.garrison);
            const winChance = gar.id === 'large' ? 0.85 : (gar.id === 'medium' ? 0.6 : 0.35);
            if (Math.random() < winChance) {
              state.realm.unrest = Math.max(15, state.realm.unrest - 35);
              return {
                text: {
                  tr: 'Garnizonun isyancıları dağıttı; düzen sert bir biçimde yeniden sağlandı.',
                  en: 'Your garrison disperses the rebels and restores harsh order across the fief.'
                },
                effects: { fame: 4, happiness: -4 },
                tone: 'neutral'
              };
            }
            state.realm.unrest = Math.max(25, state.realm.unrest - 15);
            return {
              text: {
                tr: 'İsyancılar vergi ambarlarını ateşe verdi! Ağır altın ve itibar kaybettin.',
                en: 'Rebels torch your tax granaries! You lose heavy gold and prestige.'
              },
              effects: { gold: -65, fame: -10, royalFavor: -10, propertyDamage: 15 },
              tone: 'bad'
            };
          }
        },
        {
          id: 'grant_tax_relief',
          label: { tr: 'Vergi indirimi ve tahıl dağıt (45 Altın)', en: 'Grant tax relief & grain (45 Gold)' },
          hint: { tr: 'Barışçıl çözüm, huzursuzluğu hızla düşürür', en: 'Peacefully calms unrest' },
          canChoose: (state) => state.character.gold >= 45,
          resolve: (state) => {
            state.realm.unrest = Math.max(5, state.realm.unrest - 40);
            state.realm.taxRate = 'low';
            return {
              text: {
                tr: 'Cömert affın kalabalığı yatıştırdı; köylüler dualarla köylerine döndü.',
                en: 'Your generous relief calms the crowd; peasants return home blessing your mercy.'
              },
              effects: { gold: -45, fame: 8, happiness: 6 },
              tone: 'good'
            };
          }
        }
      ]
    },

    /* ----- CAREER LADDER RISK EVENTS ----- */
    {
      id: 'career_guild_fine',
      stage: 'adulthood',
      icon: '⚒️',
      tag: { tr: 'LONCA', en: 'GUILD' },
      title: { tr: 'Lonca Denetimi ve Ceza', en: 'Guild Inspection Fine' },
      description: {
        tr: 'Lonca müfettişleri atölyendeki ölçülerin standart dışı olduğunu ileri sürerek ağır ceza kesti.',
        en: 'Guild inspectors claim your wares fail guild standards and levy a steep fine.'
      },
      minAge: 16,
      maxAge: 75,
      weight: 12,
      condition: (state) => state.character.career && state.character.career.trackId === 'craft_track',
      choices: [
        {
          id: 'pay_guild_fine',
          label: { tr: 'Lonca cezasını öde (18 Altın)', en: 'Pay the guild fine (18 Gold)' },
          hint: { tr: 'Lonca itibarını koru', en: 'Keep your guild standing intact' },
          canChoose: (state) => state.character.gold >= 18,
          resolve: () => ({
            text: {
              tr: 'Cezayı ödeyip lonca defterindeki adını temiz tuttun.',
              en: 'You pay the fine and keep your name in good standing with the guild.'
            },
            effects: { gold: -18, happiness: -3 },
            tone: 'neutral'
          })
        },
        {
          id: 'challenge_inspector',
          label: { tr: 'Ustalığını ispatla ve itiraz et', en: 'Prove your craft and appeal' },
          hint: { tr: 'Zanaat yüksekse kazanırsın', en: 'High Craftsmanship wins the appeal' },
          resolve: (state) => {
            if (state.character.skills.craftsmanship >= 28 || Math.random() < 0.45) {
              return {
                text: {
                  tr: 'Üstatlar önünde kusursuz bir parça işledin; ceza iptal edildi ve şöhretin arttı!',
                  en: 'You craft a flawless piece before the elders; the fine is dismissed and your fame grows!'
                },
                effects: { fame: 8, skills: { craftsmanship: 3 } },
                tone: 'fame'
              };
            }
            return {
              text: {
                tr: 'İtirazın reddedildi ve itibarın sarsıldı.',
                en: 'Your appeal fails, costing you both coin and reputation.'
              },
              effects: { gold: -25, fame: -5 },
              tone: 'bad'
            };
          }
        }
      ]
    },
    {
      id: 'career_military_ambush',
      stage: 'adulthood',
      icon: '🩸',
      tag: { tr: 'ORDU', en: 'MILITARY' },
      title: { tr: 'Sınır Devriyesinde Pusu', en: 'Border Patrol Ambush' },
      description: {
        tr: 'Sisli bir geçitte akıncılar birliğine pusu kurdu! Kılıçlar çekildi.',
        en: 'Raiders ambush your patrol in a misty defile! Steel is drawn.'
      },
      minAge: 16,
      maxAge: 65,
      weight: 12,
      condition: (state) => state.character.career && state.character.career.trackId === 'military_track',
      choices: [
        {
          id: 'charge_raiders',
          label: { tr: 'Karşı hücuma geç', en: 'Lead a counter-charge' },
          hint: { tr: 'Yüksek Savaşçılık & Şöhret, yaralanma riski', en: 'High Combat & Fame, risk of wound' },
          resolve: (state) => {
            if (state.character.skills.combat >= 30 || Math.random() < 0.45) {
              return {
                text: {
                  tr: 'Akıncıları bozguna uğrattın! Komutan cesaretini ödüllendirdi.',
                  en: 'You rout the raiders! Your commander rewards your valor.'
                },
                effects: { gold: 22, fame: 10, skills: { combat: 4 } },
                tone: 'fame'
              };
            }
            return {
              text: {
                tr: 'Böğründen derin bir yara aldın ama birliğin kurtuldu.',
                en: 'You take a deep wound to the flank, though your patrol survives.'
              },
              effects: { health: -18, fame: 4, affliction: 'battle_wound' },
              tone: 'bad'
            };
          }
        },
        {
          id: 'defensive_retreat',
          label: { tr: 'Kalkan duvarıyla geri çekil', en: 'Form shield wall and withdraw' },
          hint: { tr: 'Daha güvenli taktik', en: 'Safer tactical withdrawal' },
          resolve: () => ({
            text: {
              tr: 'Düzenli biçimde geri çekilip ağır kayıpları önledin.',
              en: 'You execute an orderly withdrawal and avoid heavy casualties.'
            },
            effects: { health: -5, skills: { combat: 2 } },
            tone: 'neutral'
          })
        }
      ]
    },
    {
      id: 'career_merchant_bankruptcy',
      stage: 'adulthood',
      icon: '⛵',
      tag: { tr: 'TİCARET RİSKİ', en: 'TRADE CRISIS' },
      title: { tr: 'Batan Kargo & İflas Tehlikesi', en: 'Sunken Cargo & Bankruptcy' },
      description: {
        tr: 'Alacaklıların kapına dayandı; mal taşıyan nehir mavnan fırtınada battı!',
        en: 'Creditors pound at your door—your cargo barge sank in a river squall!'
      },
      minAge: 16,
      maxAge: 75,
      weight: 12,
      condition: (state) => state.character.career && state.character.career.trackId === 'merchant_track',
      choices: [
        {
          id: 'cover_debts',
          label: { tr: 'Kendi kesenden borçları kapat (35 Altın)', en: 'Cover the debts yourself (35 Gold)' },
          hint: { tr: 'Tüccar onurunu koru', en: 'Preserve your merchant credit' },
          canChoose: (state) => state.character.gold >= 35,
          resolve: () => ({
            text: {
              tr: 'Zararı cebinden karşıladın; lonca dürüstlüğüne hayran kaldı.',
              en: 'You absorb the loss; the guild respects your ironclad honor.'
            },
            effects: { gold: -35, fame: 6 },
            tone: 'neutral'
          })
        },
        {
          id: 'restructure_debt',
          label: { tr: 'Alacaklılarla pazarlık yap', en: 'Negotiate debt restructuring' },
          hint: { tr: 'İdare yüksekse kurtul, yoksa ağır kayıp', en: 'High Stewardship saves you, else heavy loss' },
          resolve: (state) => {
            if (state.character.skills.stewardship >= 30 || Math.random() < 0.4) {
              return {
                text: {
                  tr: 'Kurnazca bir taksit anlaşmasıyla iflastan kıl payı kurtuldun.',
                  en: 'Shrewd bargaining secures a payment plan and averts ruin.'
                },
                effects: { gold: -12, skills: { stewardship: 4 } },
                tone: 'good'
              };
            }
            const loss = Math.min(state.character.gold, 50);
            return {
              text: {
                tr: 'Alacaklılar ambarına el koydu! İtibarın ve servetin ağır darbe aldı.',
                en: 'Creditors seize your stock! Your fortune and credit take a harsh blow.'
              },
              effects: { gold: -loss, fame: -10, happiness: -10 },
              tone: 'bad'
            };
          }
        }
      ]
    },
    {
      id: 'career_heresy_accusation',
      stage: 'adulthood',
      icon: '⛪',
      tag: { tr: 'ENGİZİSYON', en: 'HERESY' },
      title: { tr: 'Sapkınlık Suçlaması', en: 'Accusation of Heresy' },
      description: {
        tr: 'Katı bir engizisyon yargıcı, kaleme aldığın yorumların kilise öğretisine aykırı olduğunu öne sürüyor!',
        en: 'A stern inquisitor claims your scholarly commentaries border on heresy!'
      },
      minAge: 16,
      maxAge: 80,
      weight: 11,
      condition: (state) => state.character.career && state.character.career.trackId === 'scholar_track',
      choices: [
        {
          id: 'defend_doctrine',
          label: { tr: 'Latince kaynaklarla tezini savun', en: 'Defend your thesis with Latin scripture' },
          hint: { tr: 'Okuryazarlık yüksekse büyük saygı kazan', en: 'High Literacy wins great acclaim' },
          resolve: (state) => {
            if (state.character.skills.literacy >= 32 || Math.random() < 0.45) {
              return {
                text: {
                  tr: 'Hitabetin ve bilgin engizisyon kurulunu susturdu; bilge olarak ün saldın!',
                  en: 'Your eloquence silences the tribunal; you emerge celebrated as a true scholar!'
                },
                effects: { fame: 12, royalFavor: 8, skills: { literacy: 4 } },
                tone: 'fame'
              };
            }
            return {
              text: {
                tr: 'Kefaret cezasına çarptırıldın ve kitapların yakıldı.',
                en: 'You are fined for penance and your manuscripts are burned.'
              },
              effects: { gold: -22, fame: -10, happiness: -10 },
              tone: 'bad'
            };
          }
        },
        {
          id: 'recant_humbly',
          label: { tr: 'Alçakgönüllülükle geri adım at', en: 'Humbly recant your writings' },
          hint: { tr: 'Güvenle sıyrıl, biraz şöhret kaybet', en: 'Escape safely, lose minor fame' },
          resolve: () => ({
            text: {
              tr: 'Tövbe edip huzuru seçtin; yargıç seni serbest bıraktı.',
              en: 'You recant publicly and are released without further punishment.'
            },
            effects: { fame: -4, happiness: -3 },
            tone: 'neutral'
          })
        }
      ]
    },

    /* ----- WORLD CRISIS EVENTS ----- */
    {
      id: 'crisis_hoard_grain',
      stage: 'adulthood',
      icon: '🌾',
      tag: { tr: 'KITLIK KRİZİ', en: 'FAMINE CRISIS' },
      title: { tr: 'Tahıl Ambarı ve Açlık', en: 'Granaries in the Famine' },
      description: {
        tr: 'Büyük Kıtlık sırasında tahıl fiyatları tavan yaptı. Ambarındaki erzakla ne yapacağına karar vermelisin.',
        en: 'Grain prices skyrocket during the Great Famine. You must decide what to do with your spare stores.'
      },
      minAge: 16,
      maxAge: 120,
      weight: 22,
      condition: (state) => state.worldCrisis && state.worldCrisis.id === 'famine',
      choices: [
        {
          id: 'hoard_sell_high',
          label: { tr: 'Tahılı stoklayıp yüksek fiyattan sat', en: 'Hoard grain and sell at steep prices' },
          hint: { tr: 'Büyük altın kârı, Açgözlü özelliği kazan', en: 'Huge gold profit, gain Greedy trait' },
          resolve: () => ({
            text: {
              tr: 'Kıtlık piyasasından büyük kâr elde ettin, ancak ahali arkandan lanet okuyor.',
              en: 'You reap huge profits from starving buyers, though the populace curses your name.'
            },
            effects: { gold: 55, fame: -8, trait: 'Greedy' },
            tone: 'neutral'
          })
        },
        {
          id: 'feed_starving',
          label: { tr: 'Aç köylülere erzak dağıt (20 Altın)', en: 'Distribute food to the starving (20 Gold)' },
          hint: { tr: 'Büyük Şöhret, Mutluluk ve Cömert özelliği', en: 'High Fame, Joy, and Generous trait' },
          canChoose: (state) => state.character.gold >= 20,
          resolve: () => ({
            text: {
              tr: 'Cömertliğin onlarca aileyi açlıktan kurtardı; adın hayırla anılıyor.',
              en: 'Your generosity saves dozens from starvation; songs of praise spread across the realm.'
            },
            effects: { gold: -20, fame: 14, happiness: 12, royalFavor: 6, trait: 'Generous' },
            tone: 'fame'
          })
        },
        {
          id: 'pious_clergy_aid',
          requiresTrait: 'Pious',
          label: { tr: 'Ruhban ambarlarını açtırıp ortak yardım kur', en: 'Rally clergy granaries for relief' },
          hint: { tr: 'Dindar özelliği: Altın harcamadan Şöhret ve Lütuf', en: 'Pious bonus: Free Fame, Joy, and Royal Favor' },
          resolve: () => ({
            text: {
              tr: 'İnancın sayesinde din adamları ambarlarını açtı; tüm bölge seni kurtarıcı bildi.',
              en: 'Moved by your piety, clergy open their granaries and hail you as a savior.'
            },
            effects: { fame: 16, royalFavor: 10, happiness: 10 },
            tone: 'fame'
          })
        }
      ]
    },
    {
      id: 'crisis_plague_doctors',
      stage: 'adulthood',
      icon: '☠️',
      tag: { tr: 'VEBA KRİZİ', en: 'PLAGUE CRISIS' },
      title: { tr: 'Veba Hekimleri', en: 'Funding Plague Doctors' },
      description: {
        tr: 'Kara Veba sokakları boşalttı. Gagalı maskeli hekimler karantina ve şifalı otlar için destek istiyor.',
        en: 'The Black Plague empties the streets. Beaked doctors seek funding for quarantine and herbs.'
      },
      minAge: 16,
      maxAge: 120,
      weight: 22,
      condition: (state) => state.worldCrisis && state.worldCrisis.id === 'plague',
      choices: [
        {
          id: 'fund_doctors',
          label: { tr: 'Hekimleri finanse et (28 Altın)', en: 'Fund the plague doctors (28 Gold)' },
          hint: { tr: 'Sağlık, Şöhret ve Cömert özelliği', en: 'Health, Fame, and Generous trait' },
          canChoose: (state) => state.character.gold >= 28,
          resolve: () => ({
            text: {
              tr: 'Hekimler salgın ateşini yavaşlattı; hem hanen hem mahallen güvende kaldı.',
              en: 'The doctors slow the pestilence, shielding both your household and the parish.'
            },
            effects: { gold: -28, health: 8, fame: 12, royalFavor: 8, trait: 'Generous' },
            tone: 'good'
          })
        },
        {
          id: 'seal_gates',
          label: { tr: 'Kapıları mühürle ve kimseyi alma', en: 'Seal your gates and admit no one' },
          hint: { tr: 'Ücretsiz korunma, Acımasız özelliği', en: 'Free protection, gain Ruthless trait' },
          resolve: () => ({
            text: {
              tr: 'Kapına gelen hastaları geri çevirdin; güvende kaldın ama kalpler soğudu.',
              en: 'You turn away the sick at your gate; you remain safe, though neighbors grow bitter.'
            },
            effects: { health: 4, fame: -6, trait: 'Ruthless' },
            tone: 'neutral'
          })
        }
      ]
    },
    {
      id: 'crisis_distressed_estate',
      stage: 'adulthood',
      icon: '🏚️',
      tag: { tr: 'KRİZ FIRSATI', en: 'CRISIS DEAL' },
      title: { tr: 'Krizde Satılık Mülk', en: 'Distressed Estate Sale' },
      description: {
        tr: 'Kriz yüzünden borca batan bir mülk sahibi, taş kulübesini yarı fiyatına elden çıkarmaya çalışıyor.',
        en: 'Crushed by the crisis, a desperate owner offers to sell a stone cottage at half its market price.'
      },
      minAge: 16,
      maxAge: 120,
      weight: 18,
      condition: (state) => state.worldCrisis && ['famine', 'plague', 'harsh_winter'].includes(state.worldCrisis.id),
      choices: [
        {
          id: 'buy_distressed',
          label: { tr: 'Yarı fiyatına kulübeyi satın al (25 Altın)', en: 'Buy the cottage at half price (25 Gold)' },
          hint: { tr: 'Yeni mülk kazan, Kurnaz özelliği', en: 'Gain a Peasant Cottage & Cunning trait' },
          canChoose: (state) => state.character.gold >= 25,
          resolve: () => ({
            text: {
              tr: 'Kriz fırsatını değerlendirip tapuyu çok ucuza hanene kattın!',
              en: 'You seize the opportunity and acquire the cottage deed for a fraction of its value!'
            },
            effects: { gold: -25, grantEstate: 'cottage', trait: 'Cunning' },
            tone: 'good'
          })
        },
        {
          id: 'offer_fair_aid',
          label: { tr: 'Mülke dokunmadan yardım et (10 Altın)', en: 'Offer relief without taking the deed (10 Gold)' },
          hint: { tr: 'Şöhret, Mutluluk ve Dindar özelliği', en: 'Gain Fame, Joy, and Pious trait' },
          canChoose: (state) => state.character.gold >= 10,
          resolve: () => ({
            text: {
              tr: 'Aile yuvasını korudu; merhametin tüm kasabada takdir topladı.',
              en: 'The family keeps their home; your mercy earns deep admiration across town.'
            },
            effects: { gold: -10, fame: 10, happiness: 8, trait: 'Pious' },
            tone: 'fame'
          })
        }
      ]
    },

    /* ===================== ELDER (55+) ===================== */
    {
      id: 'elder_counsel',
      stage: 'elder',
      icon: '🦉',
      tag: { tr: 'YAŞLILIK', en: 'ELDER' },
      title: { tr: 'Tecrübenin Sesi', en: 'Voices of Experience' },
      description: {
        tr: 'Genç köylüler ocak başında toplanıp eski bir sınır anlaşmazlığını çözmeni istiyor.',
        en: 'Younger folk gather by the tavern hearth asking you to settle a bitter boundary dispute.'
      },
      minAge: 55,
      maxAge: 120,
      weight: 12,
      choices: [
        {
          id: 'mediate_peace',
          label: { tr: 'Sabırlı ve adil bir hüküm ver', en: 'Offer patient, impartial counsel' },
          hint: { tr: 'Kalıcı saygı ve mutluluk', en: 'Earn lasting respect and joy' },
          resolve: () => ({
            text: {
              tr: 'İki taraf da hükmünü kabul etti. Topluluğun bilge büyüğü olarak anılıyorsun.',
              en: 'Both sides accept your judgment. You are remembered as a pillar of the community.'
            },
            effects: { fame: 10, happiness: 10, skills: { stewardship: 2 } },
            tone: 'fame'
          })
        },
        {
          id: 'rest_hearth',
          label: { tr: 'Gençlere bırakıp dinlen', en: 'Leave it to the young and rest' },
          hint: { tr: 'Sağlığını koru', en: 'Preserve your health' },
          resolve: () => ({
            text: {
              tr: 'Ateş başında sıcak şarabını yudumlayıp gençlerin kendi işini görmesini izledin.',
              en: 'You sip spiced wine by the fire and let the younger generation mend their own fences.'
            },
            effects: { health: 6, happiness: 4 },
            tone: 'good'
          })
        }
      ]
    },
    {
      id: 'elder_winter_ache',
      stage: 'elder',
      icon: '❄️',
      tag: { tr: 'YAŞLILIK', en: 'ELDER' },
      title: { tr: 'Kemiklerdeki Ayaz', en: 'Frost in the Bones' },
      description: {
        tr: 'Kış rüzgârı her yıl biraz daha derine işliyor; eklemlerin sızlıyor ve nefesin daralıyor.',
        en: 'The winter wind bites deeper each year, leaving your joints stiff and your breath short.'
      },
      minAge: 55,
      maxAge: 120,
      weight: 10,
      choices: [
        {
          id: 'hire_physician',
          label: { tr: 'Usta bir hekim çağır (18 Altın)', en: 'Summon a skilled physician (18 Gold)' },
          hint: { tr: 'İleri yaşta sağlığını koru', en: 'Maintain your health in old age' },
          canChoose: (state) => state.character.gold >= 18,
          resolve: () => ({
            text: {
              tr: 'Sıcak sargılar ve şifalı şuruplar sızını dindirdi; kışı dinç geçirdin.',
              en: 'Warm compresses and tonic wines ease the ache and keep you spry through winter.'
            },
            effects: { gold: -18, health: 8, happiness: 4 },
            tone: 'good'
          })
        },
        {
          id: 'bear_winter',
          label: { tr: 'Yünlere sarınıp dayan', en: 'Wrap in wool and endure' },
          hint: { tr: 'Altını koru, biraz güç kaybet', en: 'Save gold, lose some vigor' },
          resolve: () => ({
            text: {
              tr: 'Karanlık ayları sessizce içeride geçirdin; bahara daha zayıf çıktın.',
              en: 'You pass the dark months quietly indoors, emerging thinner when spring thaws.'
            },
            effects: { health: -8, happiness: -3 },
            tone: 'bad'
          })
        }
      ]
    },
    {
      id: 'elder_memoirs',
      stage: 'elder',
      icon: '📖',
      tag: { tr: 'MİRAS', en: 'LEGACY' },
      title: { tr: 'Bir Ömrün Günlüğü', en: 'Chronicle of a Lifetime' },
      description: {
        tr: 'Bir kilise kâtibi, gelecek kuşaklar için hayat hikâyeni ve derslerini kaleme almayı teklif ediyor.',
        en: 'A parish scribe offers to record the deeds and lessons of your life for future generations.'
      },
      minAge: 55,
      maxAge: 120,
      weight: 10,
      choices: [
        {
          id: 'dictate_chronicle',
          label: { tr: 'Hayat hikâyeni yazdır (10 Altın)', en: 'Dictate your life story (10 Gold)' },
          hint: { tr: 'Şöhret ve mutluluk kazan', en: 'Boost Fame and Joy' },
          canChoose: (state) => state.character.gold >= 10,
          resolve: () => ({
            text: {
              tr: 'Adın ve başarıların ince parşömene işlendi; hanen asla unutulmayacak.',
              en: 'Your name and deeds are inked onto fine vellum, ensuring your house is not forgotten.'
            },
            effects: { gold: -10, fame: 14, happiness: 12 },
            tone: 'fame'
          })
        },
        {
          id: 'share_with_kin',
          label: { tr: 'Anılarını ocak başında anlat', en: 'Share stories freely around the hearth' },
          hint: { tr: 'Ücretsiz sıcak mutluluk', en: 'Warm happiness at no cost' },
          resolve: () => ({
            text: {
              tr: 'Onlarca yıllık sınavları ve zaferleri anlatırken odayı kahkaha ve duygulu anlar doldurdu.',
              en: 'Laughter and quiet tears fill the room as you recount decades of trial and triumph.'
            },
            effects: { happiness: 10, fame: 4 },
            tone: 'good'
          })
        }
      ]
    }
  ];

  function getEventById(id) {
    return EVENTS.find((evt) => evt.id === id) || null;
  }

  function shouldTriggerYearlyEvent(state) {
    const since = state.yearsSinceEvent || 0;
    if (since >= 2) return true;
    return Math.random() < 0.72;
  }

  function pickRandomEvent(state) {
    const age = state.character.age;
    const stageId = getLifeStage(age).id;
    const wealthTier = state.family.wealthTier;
    const professionId = state.character.professionId;

    const eligible = EVENTS.filter((evt) => {
      if (evt.stage && evt.stage !== stageId) {
        if (!evt.professions) return false;
      }
      if (typeof evt.minAge === 'number' && age < evt.minAge) return false;
      if (typeof evt.maxAge === 'number' && age > evt.maxAge) return false;
      if (evt.wealthTiers && !evt.wealthTiers.includes(wealthTier)) return false;
      if (evt.professions) {
        if (!professionId || !evt.professions.includes(professionId)) return false;
      }
      if (evt.condition && !evt.condition(state)) return false;
      return true;
    });

    if (eligible.length === 0) return null;

    const recent = Array.isArray(state.recentEventIds) ? state.recentEventIds : [];
    const nonRecent = eligible.filter((evt) => !recent.includes(evt.id));
    let pool = nonRecent.length > 0 ? nonRecent : eligible;
    if (pool.length > 1 && state.lastEventId) {
      const noImmediate = pool.filter((evt) => evt.id !== state.lastEventId);
      if (noImmediate.length > 0) pool = noImmediate;
    }

    const totalWeight = pool.reduce((sum, evt) => sum + (evt.weight || 1), 0);
    let roll = Math.random() * totalWeight;

    for (const evt of pool) {
      roll -= evt.weight || 1;
      if (roll <= 0) return evt;
    }

    return pool[0];
  }

  function getAnnualPassiveChanges(state) {
    const age = state.character.age;
    const effects = {};

    if (age < 16) {
      const allowanceMap = {
        Destitute: 0,
        Peasant: 1,
        Artisan: 3,
        Merchant: 6,
        Noble: 12
      };
      const allowance = allowanceMap[state.family.wealthTier] || 0;
      if (allowance > 0) effects.gold = allowance;
    } else if (!state.character.professionId) {
      const subsistenceMap = {
        Destitute: 1,
        Peasant: 3,
        Artisan: 5,
        Merchant: 8,
        Noble: 14
      };
      effects.gold = subsistenceMap[state.family.wealthTier] || 3;
    }

    if (age >= 52) {
      effects.health = -Math.min(5, 1 + Math.floor((age - 52) / 7));
    }

    if (state.seasonId === 'bountiful' && age >= 12) {
      effects.gold = (effects.gold || 0) + 3;
      effects.happiness = 2;
    } else if (state.seasonId === 'winter') {
      effects.health = (effects.health || 0) - 2;
    } else if (state.seasonId === 'tax' && state.character.gold >= 5 && age >= 16) {
      effects.gold = (effects.gold || 0) - 4;
    }

    return effects;
  }

  App.events = {
    EVENTS,
    getEventById,
    shouldTriggerYearlyEvent,
    pickRandomEvent,
    getAnnualPassiveChanges
  };
})(window.AshAndCrown = window.AshAndCrown || {});
