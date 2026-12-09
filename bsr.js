'use strict';

// Γ3 has one terminal transition and two return transitions that emit BSR entries.
// Replay successful transitions, including those whose destination pair already exists.
function gamma3Bsr(chart, tokens) {
  const entries = new Map();
  function record(rule, start, pivot, end) {
    entries.set(JSON.stringify([rule, start, pivot, end]), {rule, start, pivot, end});
  }

  for (let end = 1; end < chart.length; end++) {
    for (const {p, k: start} of chart[end].values()) {
      if (p === 2 && end === start + 1) record('S → b', start, start, end);
      if (start === end || !T[p][tokens[end] ?? '$']?.[1].includes('S')) continue;
      for (const {p: caller, k: origin} of chart[start].values()) {
        if (caller === 1) {
          record('S S', origin, start, end);
          record('S → S S', origin, start, end);
        }
        if (caller === 3) record('S → S S S', origin, start, end);
      }
    }
  }

  const bySpan = new Map();
  for (const entry of entries.values()) {
    const kind = entry.rule === 'S S' ? 'prefix' : 'S';
    const key = [kind, entry.start, entry.end].join('/');
    if (!bySpan.has(key)) bySpan.set(key, []);
    bySpan.get(key).push(entry);
  }

  const groups = new Map();
  function expand(kind, start, end) {
    const key = [kind, start, end].join('/');
    if (groups.has(key)) return groups.get(key);
    const results = [];
    for (const entry of bySpan.get(key) ?? []) {
      if (entry.rule === 'S → b') {
        results.push({text: 'b', used: new Set([entry])});
        continue;
      }
      const leftKind = entry.rule === 'S → S S S' ? 'prefix' : 'S';
      for (const left of expand(leftKind, start, entry.pivot)) {
        for (const right of expand('S', entry.pivot, end)) {
          const used = new Set([entry, ...left.used, ...right.used]);
          const pair = left.text + ' ' + right.text;
          results.push({text: kind === 'prefix' ? pair : '(' + pair + ')', used});
        }
      }
    }
    groups.set(key, results);
    return results;
  }

  const trees = expand('S', 0, tokens.length);
  const usedEntries = [...new Set(trees.flatMap(tree => [...tree.used]))];
  return {trees, entries: usedEntries};
}

const bsrResults = document.querySelector('#bsrResults');
const bsrSummary = document.querySelector('#bsrSummary');
const bsrTree = document.querySelector('#bsrTree');
const bsrGrouping = document.querySelector('#bsrGrouping');
const renderTraversal = render;
let displayedChart;
let groupings = [];

bsrTree.onchange = () => {
  const selected = groupings[Number(bsrTree.value)];
  bsrGrouping.textContent = selected.text + ' · ' + selected.used.size + ' entries used by this parse';
  document.querySelectorAll('#bsrTuples tr').forEach(row => {
    row.classList.toggle('selected-parse', selected.used.has(resultEntries[Number(row.dataset.entry)]));
  });
};
let resultEntries = [];

render = function renderWithBsr() {
  renderTraversal();
  const complete = cursor === actions.length;
  bsrResults.hidden = !complete;
  if (!complete) {
    bsrSummary.textContent = 'Step through the traversal to reveal the parses.';
    return;
  }
  if (displayedChart === E) {
    bsrSummary.textContent = displayedSummary;
    return;
  }

  const result = gamma3Bsr(E, input);
  displayedChart = E;
  groupings = result.trees;
  displayedSummary = groupings.length + (groupings.length === 1 ? ' parse' : ' parses') +
    ' · ' + result.entries.length + ' BSR entries used by the complete parses.';
  bsrSummary.textContent = displayedSummary;
  resultEntries = result.entries;
  bsrTree.replaceChildren(...groupings.map((_, index) =>
    new Option(String(index + 1), String(index))));
  bsrTree.onchange();
  document.querySelector('#bsrTuples').innerHTML = result.entries.map(({rule, start, pivot, end}, index) =>
    '<tr data-entry="' + index + '"><td>' + rule + '</td><td>' + start + '</td><td>' + pivot + '</td><td>' + end + '</td></tr>'
  ).join('');
};
let displayedSummary = '';
render();
