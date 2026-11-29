/* Fuzzy search for the Ancestral Archive. Classic script, no dependencies. */
(function (root) {
  'use strict';

  function normalize(value) {
    var text = String(value == null ? '' : value).normalize('NFKC').toLowerCase();
    if (text.normalize) {
      text = text.normalize('NFKD').replace(/[\u0300-\u036f]/g, '');
    }
    return text.replace(/\s+/g, ' ').trim();
  }

  function score(text, query) {
    if (!text || !query) return 0;
    if (text === query) return 1000;

    var index = text.indexOf(query);
    if (index === 0) return 850 - Math.min(text.length - query.length, 50);
    if (index > 0) return 700 - Math.min(index, 150);

    var cursor = 0;
    var gaps = 0;
    for (var i = 0; i < query.length; i++) {
      var found = text.indexOf(query.charAt(i), cursor);
      if (found === -1) return 0;
      gaps += found - cursor;
      cursor = found + 1;
    }
    return Math.max(1, 300 - Math.min(gaps, 260));
  }

  function search(entries, query, direction, limit) {
    var q = normalize(query);
    var sourceKey = direction === 'en-zh' ? 'en' : 'zh';
    var targetKey = sourceKey === 'en' ? 'zh' : 'en';
    var matches = [];
    if (!q) return { total: 0, results: [] };

    for (var i = 0; i < entries.length; i++) {
      var entry = entries[i];
      var source = normalize(entry[sourceKey]);
      if (!source) continue;
      var value = score(source, q);
      if (!value) continue;
      matches.push({ entry: entry, source: source, value: value, targetKey: targetKey });
    }

    matches.sort(function (a, b) {
      if (b.value !== a.value) return b.value - a.value;
      if (a.source.length !== b.source.length) return a.source.length - b.source.length;
      return a.entry.key.localeCompare(b.entry.key);
    });

    var max = typeof limit === 'number' && limit > 0 ? limit : 100;
    return { total: matches.length, results: matches.slice(0, max) };
  }

  root.SF_ARCHIVE_SEARCH = {
    normalize: normalize,
    score: score,
    search: search
  };
}(window));
