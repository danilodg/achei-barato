(() => {
  const top = document.querySelector('[data-floating-nav]'), menu = document.querySelector('.side-menu')
  if (!top || !menu) return
  let last = scrollY
  addEventListener('scroll', () => {
    if (Math.abs(scrollY - last) < 8) return
    top.classList.toggle('small', scrollY > last && scrollY > 160)
    last = scrollY
  }, { passive: true })
  top.querySelector('.menu-open').addEventListener('click', () => menu.showModal())
  menu.addEventListener('click', e => { if (e.target === menu || e.target.closest('a, .menu-close')) menu.close() })
  matchMedia('(min-width: 861px)').addEventListener('change', e => { if (e.matches && menu.open) menu.close() })
})()
