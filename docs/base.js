(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches

  const reveal = new IntersectionObserver(entries => {
    for (const e of entries) if (e.isIntersecting) { e.target.classList.add('in'); reveal.unobserve(e.target) }
  }, { rootMargin: '0px 0px -8% 0px' })
  document.querySelectorAll('[data-reveal]').forEach(el => reveal.observe(el))

  document.querySelectorAll('.faq details').forEach(d => {
    const summary = d.querySelector('summary'), body = document.createElement('div')
    body.className = 'faq-body'
    while (summary.nextSibling) body.appendChild(summary.nextSibling)
    d.appendChild(body)
    if (reduce) return
    let anim = null
    summary.addEventListener('click', e => {
      e.preventDefault()
      const opening = !d.open || d.classList.contains('closing')
      const from = anim ? body.getBoundingClientRect().height : (d.open ? body.scrollHeight : 0)
      anim?.cancel()
      d.classList.toggle('closing', !opening)
      if (opening) d.open = true
      const to = opening ? body.scrollHeight : 0
      anim = body.animate([{ height: from + 'px', opacity: opening ? 0.4 : 1 }, { height: to + 'px', opacity: opening ? 1 : 0 }], { duration: 280, easing: 'cubic-bezier(0.22,1,0.36,1)' })
      anim.onfinish = () => { anim = null; if (!opening) { d.open = false; d.classList.remove('closing') } }
    })
  })

  const timers = new Map()
  function play(scene) {
    clearTimeout(timers.get(scene))
    const steps = Number(scene.dataset.steps || 3), pace = Number(scene.dataset.pace || 900), bars = Number(scene.dataset.bars || 3)
    for (let k = 1; k <= 6; k++) scene.classList.remove('s' + k)
    scene.classList.remove('bars-on')
    if (reduce) { for (let k = 1; k <= steps; k++) scene.classList.add('s' + k); scene.classList.add('bars-on'); return }
    let k = 0
    const next = () => {
      k++
      scene.classList.add('s' + k)
      if (k === bars) scene.classList.add('bars-on')
      scene.dispatchEvent(new CustomEvent('scene-step', { detail: k }))
      if (k < steps) timers.set(scene, setTimeout(next, pace))
    }
    timers.set(scene, setTimeout(next, 300))
  }
  const scenes = new IntersectionObserver(entries => {
    for (const e of entries) if (e.isIntersecting) { play(e.target); scenes.unobserve(e.target) }
  }, { threshold: 0.35 })
  document.querySelectorAll('[data-scene]').forEach(s => scenes.observe(s))
  document.querySelectorAll('[data-replay]').forEach(b => b.addEventListener('click', () => {
    const scene = document.getElementById(b.dataset.replay)
    if (scene) play(scene)
  }))

  window.LandingScenes = { play }


  document.querySelectorAll('[role=tablist]').forEach(list => {
    const tabs = [...list.querySelectorAll('[role=tab]')]
    const select = tab => {
      for (const t of tabs) {
        const on = t === tab
        t.setAttribute('aria-selected', on)
        t.tabIndex = on ? 0 : -1
        const panel = document.getElementById(t.getAttribute('aria-controls'))
        if (panel) panel.hidden = !on
        if (on && panel) panel.querySelectorAll('[data-scene]').forEach(play)
      }
    }
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => select(t))
      t.addEventListener('keydown', e => {
        const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
        if (!d) return
        const n = tabs[(i + d + tabs.length) % tabs.length]
        n.focus(); select(n)
      })
    })
  })
})()
