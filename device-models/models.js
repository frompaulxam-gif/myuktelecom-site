'use strict';
const tools = document.querySelector('.model-tools');
const search = document.querySelector('#model-search');
const groups = Array.from(document.querySelectorAll('.model-group'));
const filters = Array.from(tools.querySelectorAll('[data-kind]'));
const statusLine = document.querySelector('#results');
const normalise = text => text.toLowerCase().replaceAll('+', ' plus ').replace(/[^a-z0-9]/g, '');
const devices = groups.map(group => ({
  group,
  rows: Array.from(group.querySelectorAll('li'), row => ({
    row,
    key: normalise(group.querySelector('strong').textContent + ' ' + row.querySelector('.model-name').textContent + ' ' + (row.querySelector('small')?.textContent || ''))
  }))
}));
let type = 'all';
function filterModels() {
  const terms = search.value.trim().split(/\s+/).map(normalise).filter(Boolean);
  let total = 0;
  for (const {group, rows} of devices) {
    const included = type === 'all' || type === group.dataset.kind;
    let count = 0;
    for (const {row, key} of rows) {
      row.hidden = !included || !terms.every(term => key.includes(term));
      if (!row.hidden) count++;
    }
    group.hidden = !count;
    group.open = count > 0 && terms.length > 0;
    group.querySelector('summary small').textContent = count;
    total += count;
  }
  statusLine.textContent = total ? total.toLocaleString('en-GB') + (total === 1 ? ' match' : ' matches') : 'No matching models. You can ask the shop below.';
}
for (const button of filters) {
  button.addEventListener('click', () => {
    type = button.dataset.kind;
    for (const item of filters) item.setAttribute('aria-pressed', String(item === button));
    filterModels();
  });
}
search.addEventListener('input', filterModels);
tools.hidden = false;
filterModels();
function openLinkedGroup() {
  if (location.hash === '#galaxy-a32') {
    search.value = 'Galaxy A32';
    filterModels();
    search.focus();
    return;
  }
  const group = groups.find(item => '#' + item.id === location.hash);
  if (group) { group.open = true; group.scrollIntoView(); }
}
openLinkedGroup();
window.addEventListener('hashchange', openLinkedGroup);
