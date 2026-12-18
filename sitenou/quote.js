// The preview shares only the public submission contract with the production site.
const dialog = document.createElement('dialog');
dialog.id = 'cg-quote';
dialog.lang = 'ro';
dialog.setAttribute('aria-labelledby', 'cg-quote-title');
dialog.innerHTML = `
  <div class="cq-panel">
    <div class="cq-head">
      <span>Condr Grup &nbsp; / &nbsp; Ofertă</span>
      <button class="cq-close" type="button" aria-label="Închide formularul" data-cq-close>
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.3" aria-hidden="true"><path d="M5 5l14 14M5 19L19 5"/></svg>
      </button>
    </div>
    <form>
      <h2 id="cg-quote-title" tabindex="-1" autofocus>Despre proiectul tău</h2>
      <p>Lasă-ne datele de contact. Te sunăm pentru a discuta lucrarea și a pregăti oferta.</p>
      <div class="cq-fields">
        <label>Tipul lucrării
          <select name="Lucrare" required>
            <option value="">Alege un serviciu</option>
            <option value="beton-platforme">Beton și platforme</option>
            <option value="fundatii-structuri">Fundații și structuri</option>
            <option value="renovari">Renovări și amenajări</option>
            <option value="drumuri-amenajari">Drumuri și amenajări</option>
            <option value="case-la-cheie">Case la cheie</option>
            <option value="demolari">Demolări</option>
            <option value="altele">Alte lucrări</option>
          </select>
        </label>
        <div class="cq-pair">
          <label>Nume<input name="Nume" autocomplete="name" required maxlength="120" placeholder="Numele tău"></label>
          <label>Telefon<input name="Telefon" autocomplete="tel" type="tel" required maxlength="40" placeholder="+373 …"></label>
        </div>
        <label>Detalii (opțional)
          <textarea name="Detalii" rows="2" maxlength="3000" placeholder="Localitatea, suprafața și termenul dorit"></textarea>
        </label>
        <input type="text" name="_honey" tabindex="-1" autocomplete="off" hidden>
        <label class="cq-consent">
          <input type="checkbox" required>
          <span>Sunt de acord ca datele mele să fie folosite pentru a răspunde solicitării.
            <a href="/confidentialitate.html" target="_blank" rel="noopener">Confidențialitate<span aria-hidden="true"> ↗</span></a>
          </span>
        </label>
      </div>
      <div class="cq-actions">
        <button type="submit" class="cq-primary"><span>Trimite solicitarea</span><span aria-hidden="true">↗</span></button>
        <a href="tel:+37369069195">+373 69 069 195</a>
      </div>
      <p class="cq-status" role="status" tabindex="-1"></p>
    </form>
    <section hidden>
      <h2 id="cg-quote-done" tabindex="-1">Îți mulțumim!</h2>
      <p>Am primit solicitarea. Te vom suna pentru a discuta detaliile proiectului.</p>
      <button class="cq-primary" type="button" data-cq-close>Închide</button>
    </section>
  </div>`;
document.body.append(dialog);

const form = dialog.querySelector('form');
const success = dialog.querySelector('section');
const submit = form.querySelector('button');
const status = form.querySelector('[role="status"]');
const { Nume: customer, Telefon: phone, Lucrare: service } = form.elements;
let trigger;

document.addEventListener('click', (event) => {
  const opener = event.target.closest('[data-quote]');
  if (!opener || event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
    return;
  event.preventDefault();
  if (dialog.open) return;
  trigger = opener;
  if (!service.value && opener.dataset.quote) service.value = opener.dataset.quote;
  dialog.showModal();
  dialog.scrollTop = 0;
  dialog.querySelector(form.hidden ? '#cg-quote-done' : '#cg-quote-title').focus({ preventScroll: true });
});

dialog.addEventListener('click', (event) => {
  if (event.target === dialog || event.target.closest('[data-cq-close]')) dialog.close();
});
dialog.addEventListener('close', () => {
  if (dialog.open) return;
  if (form.hidden) {
    form.hidden = false;
    success.hidden = true;
    dialog.setAttribute('aria-labelledby', 'cg-quote-title');
  }
  trigger?.focus({ preventScroll: true });
});
for (const input of [customer, phone]) {
  input.addEventListener('input', () => input.setCustomValidity(''));
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (submit.disabled || form.elements._honey.value) return;
  const number = phone.value.trim();
  const digits = number.replace(/\D/g, '').length;
  customer.setCustomValidity(customer.value.trim() ? '' : 'Introdu numele tău.');
  phone.setCustomValidity(
    /^\+?[\d .()\-]+$/.test(number) && digits >= 6 && digits <= 15
      ? ''
      : 'Introdu un număr de telefon valid, inclusiv prefixul.'
  );
  if (!form.reportValidity()) return;

  const data = {
    Nume: customer.value.trim(),
    Telefon: number,
    Lucrare: service.selectedOptions[0].textContent,
    Detalii: form.elements.Detalii.value.trim(),
    Pagina: location.pathname,
    _subject: 'Cerere de ofertă Condr Grup',
    _template: 'table',
    _captcha: 'false',
  };
  status.textContent = '';
  form.setAttribute('aria-busy', 'true');
  submit.disabled = true;
  submit.firstElementChild.textContent = 'Se trimite…';
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 30000);
  try {
    const response = await fetch('https://formsubmit.co/ajax/condru01@gmail.com', {
      method: 'POST',
      signal: controller.signal,
      referrerPolicy: 'strict-origin-when-cross-origin',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(data),
    });
    if (!response.ok || ![true, 'true'].includes((await response.json()).success)) throw new Error();
    form.reset();
    form.hidden = true;
    success.hidden = false;
    dialog.setAttribute('aria-labelledby', 'cg-quote-done');
    if (dialog.open) success.querySelector('h2').focus();
  } catch {
    status.innerHTML =
      'Nu am putut confirma trimiterea. Încearcă din nou sau scrie-ne la <a href="mailto:condru01@gmail.com">condru01@gmail.com</a>.';
    if (dialog.open) status.focus();
  } finally {
    clearTimeout(timeout);
    form.removeAttribute('aria-busy');
    submit.disabled = false;
    submit.firstElementChild.textContent = 'Trimite solicitarea';
  }
});
