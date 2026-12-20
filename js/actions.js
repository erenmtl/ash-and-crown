(function (App) {
  const YEARLY_ACTIONS = [
    {
      id: 'work_fields',
      icon: '🪓',
      title: { tr: 'Emek & Ticaret', en: 'Labor & Trade' },
      description: {
        tr: 'Odun taşıyarak, alet onararak veya pazarda mal satarak ek altın kazan.',
        en: 'Spend a season hauling timber, mending tools, or hawking goods at market.'
      },
      costLabel: { tr: '+10 Altın', en: '+10 Gold' },
      canPerform: (state) => state.character.health >= 15,
      execute: () => ({
        text: {
          tr: 'Alın terin keseni doldurdu ama akşam sırtın sızladı.',
          en: 'Honest sweat fills your purse, though your back aches by dusk.'
        },
        effects: { gold: 10, health: -3, happiness: -2 },
        tone: 'good'
      })
    },
    {
      id: 'visit_tavern',
      icon: '🍺',
      title: { tr: 'Hana Uğra', en: 'Visit the Tavern' },
      description: {
        tr: 'Ahaliyle sıcak ocak başında bira iç, sohbet et ve dert dağıt.',
        en: 'Share ale, gossip, and warm hearthfire with the locals.'
      },
      costLabel: { tr: '5 Altın', en: '5 Gold' },
      canPerform: (state) => state.character.gold >= 5,
      execute: () => ({
        text: {
          tr: 'Kahkahalar ve baharatlı bira yılın yorgunluğunu omuzlarından aldı.',
          en: 'Laughter and spiced ale lift the weight of the year from your shoulders.'
        },
        effects: { gold: -5, happiness: 12, fame: 2 },
        tone: 'good'
      })
    },
    {
      id: 'rest_and_herbs',
      icon: '🍵',
      title: { tr: 'Dinlen & Şifa Bul', en: 'Rest & Convalesce' },
      description: {
        tr: 'Şifalı çorbalar ve merhemlerle bedenini toparla.',
        en: 'Take quiet days with broths and poultices to mend your body.'
      },
      costLabel: { tr: '4 Altın', en: '4 Gold' },
      canPerform: (state) => state.character.gold >= 4,
      execute: () => ({
        text: {
          tr: 'Huzurlu uyku ve sıcak bitki çayları dinçliğini geri getirdi.',
          en: 'Restful sleep and warm herbal broths restore your vigor.'
        },
        effects: { gold: -4, health: 12, happiness: 3 },
        tone: 'good'
      })
    },
    {
      id: 'train_arms',
      icon: '⚔️',
      title: { tr: 'Avluda Talim Yap', en: 'Train in the Yard' },
      description: {
        tr: 'Tahta kılıçlarla idman yapıp muhafızlar arasında adından söz ettir.',
        en: 'Spar with wooden swords and build a name among the local watch.'
      },
      costLabel: { tr: '-6 Sağlık', en: '-6 Health' },
      canPerform: (state) => state.character.health >= 20,
      execute: () => ({
        text: {
          tr: 'Morarmış bilekler ve düzenli talim duruşunu keskinleştirip saygı kazandırdı.',
          en: 'Bruised knuckles and steady drills sharpen your bearing and earn onlookers’ respect.'
        },
        effects: { fame: 7, health: -6, happiness: 3, skills: { combat: 3 } },
        tone: 'fame'
      })
    },
    {
      id: 'give_alms',
      icon: '⛪',
      title: { tr: 'Sadaka Dağıt', en: 'Donate Alms' },
      description: {
        tr: 'Yoksullar için mahalle şapeline gümüş bırak.',
        en: 'Leave silver at the parish chapel for the poor and destitute.'
      },
      costLabel: { tr: '10 Altın', en: '10 Gold' },
      canPerform: (state) => state.character.gold >= 10,
      execute: () => ({
        text: {
          tr: 'Rahip pazar ayininde cömertliğini cemaat önünde hayırla andı.',
          en: 'The parish priest blesses your generosity before the Sunday congregation.'
        },
        effects: { gold: -10, fame: 9, happiness: 8 },
        tone: 'fame'
      })
    }
  ];

  function getActionById(id) {
    return YEARLY_ACTIONS.find((action) => action.id === id) || null;
  }

  App.actions = {
    YEARLY_ACTIONS,
    getActionById
  };
})(window.AshAndCrown = window.AshAndCrown || {});
