const isEmail = value => value.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@.]{2,}$/.test(value)

const sourceOf = search => Object.fromEntries([...new URLSearchParams(search)].filter(([key]) => /^utm_(source|medium|campaign)$/.test(key)).map(([key, value]) => [key, value.slice(0, 80)]))

async function sendEmail({ endpoint, key, email, source, website, fetcher, isLocal }) {
  if (!endpoint) return isLocal ? 'test' : 'closed'
  try {
    const response = await fetcher(endpoint, { method: 'POST', headers: { 'content-type': 'application/json', apikey: key }, body: JSON.stringify({ p_email: email, p_source: source, p_website: website }) })
    return response.ok ? 'done' : response.status === 400 ? 'invalid' : 'failed'
  } catch { return 'failed' }
}

const WRONG_EMAIL = 'Confira o e-mail: falta algo, como nome@exemplo.com.'

function startWaitlist(form) {
  const field = form.elements.email, error = form.querySelector('[data-error]'), button = form.querySelector('button')
  const done = form.parentElement.querySelector('[data-done]')
  const contact = form.dataset.contact
  let isSending = false
  const showError = text => { error.textContent = text; field.toggleAttribute('aria-invalid', Boolean(text)); if (text) { field.setAttribute('aria-invalid', 'true'); field.focus() } }
  field.addEventListener('input', () => { if (error.textContent) showError('') })
  form.addEventListener('submit', async event => {
    event.preventDefault()
    if (isSending) return
    const email = field.value.trim()
    if (!isEmail(email)) return showError(email ? WRONG_EMAIL : 'Escreva o seu e-mail.')
    showError('')
    isSending = true
    button.setAttribute('aria-disabled', 'true')
    button.textContent = 'Enviando...'
    const result = await sendEmail({ endpoint: form.dataset.endpoint, key: form.dataset.key, email, source: sourceOf(location.search), website: form.elements.website.value, fetcher: (...args) => fetch(...args), isLocal: ['localhost', '127.0.0.1'].includes(location.hostname) || location.protocol === 'file:' })
    isSending = false
    button.removeAttribute('aria-disabled')
    button.textContent = button.dataset.label
    if (result === 'closed') return showError(`A lista ainda não abriu. Escreva para ${contact}.`)
    if (result === 'invalid') return showError(WRONG_EMAIL)
    if (result === 'failed') return showError(`Não deu para enviar agora. Tente de novo ou escreva para ${contact}.`)
    done.querySelector('[data-email]').textContent = email
    done.querySelector('[data-test]').hidden = result !== 'test'
    form.hidden = true
    done.hidden = false
    showJoined(form.closest('section'))
    done.focus()
    if (result === 'done') document.dispatchEvent(new CustomEvent('waitlist_joined'))
  })
}

function copyPhone(slot, source) {
  if (!slot || !source || slot.querySelector('.phone')) return null
  const phone = source.cloneNode(true)
  slot.insertBefore(phone, slot.firstChild)
  return phone
}

function showJoined(section) {
  if (!section) return
  section.setAttribute('data-joined', '')
  const mail = section.querySelector('[data-mail]')
  if (mail) mail.hidden = false
  const phone = section.querySelector('[data-phone-slot] .phone')
  if (phone && phone.scenePlayer) phone.scenePlayer.pause('joined')
}

if (typeof document !== 'undefined') {
  copyPhone(document.querySelector('[data-phone-slot]'), document.querySelector('.hero .phone'))
  const form = document.querySelector('[data-waitlist]')
  if (form) {
    startWaitlist(form)
    for (const link of document.querySelectorAll('a[href="#lista-de-espera"]')) link.addEventListener('click', () => setTimeout(() => form.elements.email.focus({ preventScroll: true }), 500))
  }
}
if (typeof module !== 'undefined') module.exports = { isEmail, sourceOf, sendEmail, copyPhone, showJoined }
