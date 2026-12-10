'use strict';

const tools = document.querySelector('.model-tools');
const searchForm = document.querySelector('.finder-search');
const search = document.querySelector('#model-search');
const browse = document.querySelector('.finder-browse');
const catalogue = document.querySelector('#model-catalogue');
const groups = Array.from(document.querySelectorAll('.model-group'));
const sections = Array.from(document.querySelectorAll('.catalogue-section'));
const filters = Array.from(tools.querySelectorAll('[data-kind]'));
const statusLine = document.querySelector('#results');

const normalise = text => text.toLowerCase().replaceAll('+', ' plus ').replace(/[^a-z0-9]/g, '');
const devices = groups.map(group => {
  const brand = group.querySelector('strong').textContent;
  return {
    group,
    countLabel: group.querySelector('summary small'),
    rows: Array.from(group.querySelectorAll('li'), row => ({
      row,
      key: normalise(brand + ' ' + row.querySelector('.model-name').textContent + ' ' + (row.querySelector('small')?.textContent || ''))
    }))
  };
});
let type = 'all';

function filterModels() {
  const terms = search.value.trim().split(/\s+/).map(normalise).filter(Boolean);
  browse.hidden = terms.length > 0;
  let total = 0;
  for (const { group, countLabel, rows } of devices) {
    const included = type === 'all' || type === group.dataset.kind;
    let count = 0;
    for (const { row, key } of rows) {
      row.hidden = !included || !terms.every(term => key.includes(term));
      if (!row.hidden) count++;
    }
    group.hidden = !count;
    group.open = count > 0 && terms.length > 0;
    countLabel.textContent = count;
    total += count;
  }
  for (const section of sections) {
    section.hidden = !section.querySelector('.model-group:not([hidden])');
  }
  statusLine.textContent = total
    ? total.toLocaleString('en-GB') + (total === 1 ? ' model' : ' models')
    : 'No matching models. Try a different name or code, or ask the shop below.';
}

function selectType(kind) {
  type = kind;
  for (const item of filters) item.setAttribute('aria-pressed', String(item.dataset.kind === kind));
  filterModels();
}

function focusResults() {
  const first = catalogue.querySelector('.model-group[open]:not([hidden]) li:not([hidden]) a');
  (first || catalogue).focus();
  if (!first) catalogue.scrollIntoView();
}

function openLinkedGroup(focus = false) {
  if (location.hash === '#galaxy-a32') {
    search.value = 'Galaxy A32';
    selectType('all');
    if (focus) focusResults();
    return;
  }
  const target = [...groups, ...sections].find(item => '#' + item.id === location.hash);
  if (!target) return;
  search.value = '';
  selectType(target.dataset.kind || target.dataset.category);
  if (target.matches('details')) target.open = true;
  if (focus) (target.querySelector('summary') || target).focus({ preventScroll: true });
  target.scrollIntoView();
}

for (const button of filters) button.addEventListener('click', () => selectType(button.dataset.kind));
search.addEventListener('input', filterModels);
search.addEventListener('keydown', event => {
  if (!search.value) return;
  if (event.key === 'Escape') {
    event.preventDefault();
    search.value = '';
    filterModels();
  }
  if (event.key === 'ArrowDown') {
    event.preventDefault();
    focusResults();
  }
});
searchForm.addEventListener('submit', event => {
  event.preventDefault();
  focusResults();
});
browse.addEventListener('click', event => {
  const link = event.target.closest('a');
  if (link?.hash === location.hash) openLinkedGroup(true);
});
window.addEventListener('hashchange', () => openLinkedGroup(true));

filterModels();
searchForm.hidden = false;
tools.hidden = false;
openLinkedGroup();
