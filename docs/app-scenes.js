(() => {
  const next = ui => ui.classList.add('next')
  const back = ui => ui.classList.remove('next')
  const compare = {
    actions: { open: next, back, flash: (ui, el) => el?.classList.add('flash') },
    steps: [{ do: 'wait', ms: 350 }, { do: 'opening' }, { do: 'wait', ms: 900 }, { do: 'show' }, { do: 'tap', to: '.a-where', act: 'open' }, { do: 'wait', ms: 700 }, { do: 'move', to: '.shop.best .seal' }, { do: 'act', act: 'flash', to: '.shop.best' }, { do: 'wait', ms: 5200 }, { do: 'hide' }],
    final: [{ act: 'open' }],
  }
  const confirm = {
    actions: {
      confirm(ui) {
        const voted = ui.querySelector('.a-vote').classList.toggle('voted')
        ui.querySelector('[data-count]').textContent = voted ? '7 confirmaram' : '6 confirmaram'
      },
    },
    steps: [{ do: 'wait', ms: 800 }, { do: 'show' }, { do: 'move', to: '[data-count]' }, { do: 'wait', ms: 600 }, { do: 'tap', to: '[data-tap="confirm"]', act: 'confirm' }, { do: 'wait', ms: 3200 }, { do: 'hide' }],
    final: [{ act: 'confirm' }],
  }
  const pick = (ui, row) => { if (!row) return; for (const p of ui.querySelectorAll('.pick')) p.classList.toggle('on', p === row); ui.querySelector('.view-first .pub-cta').classList.remove('off') }
  const publish = {
    actions: { pick, go(ui) { if (ui.querySelector('.pick.on')) next(ui) }, back },
    steps: [{ do: 'wait', ms: 700 }, { do: 'show' }, { do: 'tap', to: '.pick', act: 'pick' }, { do: 'wait', ms: 500 }, { do: 'tap', to: '.view-first .pub-cta', act: 'go' }, { do: 'wait', ms: 600 }, { do: 'move', to: '.pub-price' }, { do: 'wait', ms: 3200 }, { do: 'hide' }],
    final: [{ act: 'pick', to: '.pick' }],
  }
  const missing = {
    actions: { flash: (ui, el) => el?.classList.add('flash') },
    steps: [{ do: 'wait', ms: 800 }, { do: 'show' }, { do: 'move', to: '.shop.best .seal' }, { do: 'wait', ms: 900 }, { do: 'drag', to: '[data-stop]' }, { do: 'wait', ms: 400 }, { do: 'move', to: '.shop.partial .lack' }, { do: 'act', act: 'flash', to: '.shop.partial' }, { do: 'wait', ms: 3400 }, { do: 'hide' }],
    final: [{ do: 'scroll', to: '[data-stop]' }],
  }

  const brl = value => 'R$ ' + value.toFixed(2).replace('.', ',')
  const STEP = 0.5
  const alert = {
    actions: {
      bell(ui) { ui.querySelector('.a-sheet-wrap').classList.add('open') },
      close(ui) { ui.querySelector('.a-sheet-wrap').classList.remove('open') },
      plus(ui, _t, { animate }) { change(ui, STEP, animate) },
      minus(ui, _t, { animate }) { change(ui, -STEP, animate) },
      km(ui, chip) {
        if (!chip) return
        for (const c of ui.querySelectorAll('.a-km [data-tap="km"]')) c.classList.toggle('on', c === chip)
      },
      save(ui) {
        ui.querySelector('.a-sheet-wrap').classList.remove('open')
        ui.querySelector('[data-tap="bell"]').classList.add('on')
      },
    },
    steps: [
      { do: 'wait', ms: 600 },
      { do: 'show' },
      { do: 'tap', to: '[data-tap="bell"]', act: 'bell' },
      { do: 'wait', ms: 800 },
      { do: 'tap', to: '[data-tap="plus"]', act: 'plus' },
      { do: 'wait', ms: 700 },
      { do: 'tap', to: '[data-tap="save"]', act: 'save' },
      { do: 'wait', ms: 2600 },
      { do: 'hide' },
    ],
    final: [{ act: 'bell' }, { act: 'plus' }],
  }

  function change(ui, delta, animate) {
    const value = ui.querySelector('.a-target')
    const next = Math.max(STEP, Math.round((Number(value.dataset.value) + delta) * 100) / 100)
    value.dataset.value = String(next)
    value.textContent = brl(next)
    if (animate) value.animate([{ transform: 'translateY(6px)', opacity: 0.4 }, { transform: 'none', opacity: 1 }], { duration: 220, easing: 'ease-out' })
  }

  const SCRIPTS = { compare, confirm, publish, missing, alert }
  document.querySelectorAll('[data-app-scene]').forEach(phone => { phone.scenePlayer = window.ScenePlayer.startScene(phone, SCRIPTS[phone.dataset.appScene]) })
})()
