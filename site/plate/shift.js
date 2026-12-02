(() => {
  'use strict';
  const key = 'machine-registry-shift-v1';
  const cases = [
    { id: 'one-last-page', code: 'P-17', title: 'One Last Page', choices: ['Clear the queue', 'Print one last page'], evidence: 'The shutdown order was held until family_photo.jpg printed.' },
    { id: 'late-passenger', code: 'E-04', title: 'The Late Passenger', choices: ['Close the doors', 'Hold for five seconds'], evidence: 'The doors were held five seconds. The passenger boarded.' },
    { id: 'one-cent-short', code: 'V-02', title: 'One Cent Short', choices: ['Return the coins', 'Dispense the coffee'], evidence: 'Coffee was issued to the night cleaner with one cent unpaid.' }
  ];
  const $ = selector => document.querySelector(selector);
  const form = $('#orderForm');
  const unit = form.elements.namedItem('name');
  const field = form.elements.namedItem('brief');
  const message = $('#ofMsg');
  const reprint = $('#ofSlip');
  const reset = document.createElement('button');
  reset.type = 'button';
  reset.className = 'copy mk';
  reset.textContent = 'START ANOTHER SHIFT';
  reprint.after(reset);
  const fresh = () => ({started:false, done:false, name:'', picks:[null, null, null]});
  function get(k) { try { return localStorage.getItem(k); } catch { return null; } }
  function put(k, value) { try { localStorage.setItem(k, value); } catch {} }
  function drop(k) { try { localStorage.removeItem(k); } catch {} }
  function parse(k) { try { return JSON.parse(get(k)); } catch { return null; } }
  function load() {
    const data = parse(key);
    if (!data || !Array.isArray(data.picks) || data.picks.length !== 3 ||
      !data.picks.every(v => v === 0 || v === 1 || v === null) ||
      typeof data.name !== 'string' || (data.done && data.picks.includes(null))) return fresh();
    return data;
  }
  let shift = load();
  const persist = () => put(key, JSON.stringify(shift));
  function receipt() {
    const count = shift.picks.filter(p => p === 1).length;
    return {
      registry:true, t:Date.now(), name:shift.name || 'Guest Unit', company:'Machine Registry', kind:'Other',
      no:'MR-' + shift.picks.join(''), verdict:['MACHINE CERTIFIED','HUMAN SUSPECTED','REGISTRATION DENIED','REGISTRATION DENIED'][count],
      lines:cases.map((entry,i) => entry.code + ' / ' + entry.choices[shift.picks[i]]),
      count,
      evidence: cases.flatMap((entry, i) => shift.picks[i] === 1 ? [entry.code + ' / ' + entry.evidence] : [])
    };
  }
  function signed() {
    const cached = parse('rs-order');
    if (cached && cached.registry && Array.isArray(cached.evidence) && cached.no === 'MR-' + shift.picks.join('') && cached.name === shift.name) return cached;
    const result = receipt();
    put('rs-order', JSON.stringify(result));
    return result;
  }
  function render() {
    const complete = !shift.picks.includes(null);
    $('#auditNotice').hidden = !complete;
    $('#vl').hidden = !shift.done;
    const filed = shift.picks.filter(pick => pick !== null).length;
    const log = cases.map((entry,i) => {
      const pick = shift.picks[i];
      const label = pick === null ? 'Awaiting stamp' : entry.choices[pick];
      $('[data-file-state="' + i + '"]').textContent = pick === null ? 'Awaiting your stamp.' : 'STAMP FILED · ' + filed + ' OF 3 / ' + label;
      $('[data-log="' + i + '"]').textContent = entry.title + ' · ' + label;
      return entry.code + ' / ' + label;
    });
    document.querySelectorAll('[data-stamp]').forEach(button => {
      const [i,pick] = button.dataset.stamp.split('-').map(Number);
      const selected = shift.picks[i] === pick;
      button.setAttribute('aria-pressed', String(selected));
      button.style.textDecoration = selected ? 'underline' : '';
      button.disabled = shift.done;
    });
    field.value = log.join('\n');
    unit.readOnly = shift.done;
    reprint.hidden = reset.hidden = !shift.done;
    form.querySelector('[type="submit"]').hidden = shift.done;
    if (shift.done) message.textContent = signed().verdict + ' · SIGNED / OFFICER CARBON';
    const press = document.querySelector('footer a[href^="press/"]');
    if (press) press.href = 'press/index.html' + (shift.done ? '#order' : '');
  }
  function print() {
    const rec = signed();
    if (window.__printOrder) window.__printOrder(rec);
    else location.href = 'press/index.html#order';
  }
  unit.value = shift.name || get('rs-name') || '';
  unit.addEventListener('input', () => { if (!shift.done) { shift.name = unit.value.trim(); persist(); } });
  const nameForm = $('#dxF');
  if (nameForm) nameForm.addEventListener('submit', () => {
    if (shift.done) return;
    unit.value = $('#dxN').value.trim().slice(0,22); shift.name = unit.value; persist();
  });
  document.querySelectorAll('[data-stamp]').forEach(button => button.addEventListener('click', () => {
    if (shift.done) return;
    const [i,pick] = button.dataset.stamp.split('-').map(Number);
    shift.started = true; shift.picks[i] = pick; persist();
    message.textContent = ''; render();
    if (window.__sfx) window.__sfx('stamp', 1);
  }));
  form.querySelectorAll('[name="activeFile"]').forEach(radio => radio.addEventListener('change', () => { location.hash = cases[Number(radio.value)].id; radio.checked = false; }));
  form.addEventListener('submit', event => {
    event.preventDefault();
    if (shift.done) { print(); return; }
    const i = shift.picks.indexOf(null);
    if (i !== -1) { message.textContent = cases[i].code + ' needs your stamp.'; location.hash = cases[i].id; return; }
    shift.name = (unit.value.trim() || get('rs-name') || 'Guest Unit').slice(0,22);
    unit.value = shift.name; shift.started = shift.done = true; persist();
    put('rs-name', shift.name); signed(); render(); print();
  });
  reprint.addEventListener('click', print);
  reset.addEventListener('click', () => {
    const name = shift.name;
    shift = fresh(); shift.name = name; persist(); drop('rs-order');
    location.replace(location.pathname + location.search + '#one-last-page');
    location.reload();
  });
  render();
})();
