let rows = [];
let cols = {};
let settings = { libraryUrl: '', shelf: 'to-read', count: 10 };
let selection = [];

function shuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function detectCols(headerRow) {
  const find = (cands) => headerRow.find(h => cands.includes(h.trim().toLowerCase()));
  return {
    title: find(['title']),
    author: find(['author']),
    shelf: find(['exclusive shelf']),
  };
}

function escapeHtml(s){
  return (s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
}

function mainTitle(title) {
  const idx = (title||'').indexOf(':');
  return idx === -1 ? title : title.slice(0, idx);
}

function buildSearchUrl(title, author) {
  const q = encodeURIComponent(mainTitle(title) + (author ? ' ' + author : ''));
  return settings.libraryUrl.replace('{query}', q);
}

function getWantAll() {
  const target = (settings.shelf || 'to-read').trim().toLowerCase();
  return rows.filter(r => (r[cols.shelf]||'').trim().toLowerCase() === target);
}

function newSelection() {
  const wantAll = getWantAll();
  selection = shuffle(wantAll.slice()).slice(0, settings.count || 10);
}

function persist() {
  chrome.storage.local.set({
    shelfBridgeRows: rows,
    shelfBridgeCols: cols,
    shelfBridgeSelection: selection,
    shelfBridgeSettings: settings
  });
}

function renderWantList() {
  const wantAll = getWantAll();
  const wantBody = document.getElementById('wantBody');
  wantBody.innerHTML = '';
  if (selection.length === 0) {
    wantBody.innerHTML = `<tr><td colspan="2" class="empty">No books found on your "${escapeHtml(settings.shelf)}" shelf.</td></tr>`;
  } else {
    selection.forEach(r => {
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td><div class="title">${escapeHtml(r[cols.title])}</div><div class="author">${escapeHtml(r[cols.author]||'')}</div></td>
        <td><a class="check" target="_blank" href="${buildSearchUrl(r[cols.title], r[cols.author])}">Check →</a></td>`;
      wantBody.appendChild(tr);
    });
  }
  document.getElementById('wantCount').textContent = selection.length + ' of ' + wantAll.length;
}

function showList() {
  document.getElementById('settingsSection').style.display = 'none';
  document.getElementById('uploadSection').style.display = 'none';
  document.getElementById('listSection').style.display = 'block';
  if (selection.length === 0 && getWantAll().length > 0) {
    newSelection();
    persist();
  }
  renderWantList();
}

function showUpload() {
  document.getElementById('settingsSection').style.display = 'none';
  document.getElementById('uploadSection').style.display = 'block';
  document.getElementById('listSection').style.display = 'none';
}

function showSettings(forced) {
  document.getElementById('uploadSection').style.display = 'none';
  document.getElementById('listSection').style.display = 'none';
  document.getElementById('settingsSection').style.display = 'block';
  document.getElementById('libraryUrlInput').value = settings.libraryUrl || '';
  document.getElementById('shelfInput').value = settings.shelf || 'to-read';
  document.getElementById('countInput').value = settings.count || 10;
  document.getElementById('cancelSettingsBtn').style.display = forced ? 'none' : 'inline-block';
}

function handleFile(file) {
  Papa.parse(file, {
    header: true,
    skipEmptyLines: true,
    complete: (res) => {
      cols = detectCols(res.meta.fields || []);
      if (!cols.title || !cols.shelf) {
        alert("Couldn't find expected Goodreads columns (Title / Exclusive Shelf). Make sure this is the standard Goodreads library export.");
        return;
      }
      rows = res.data;
      newSelection();
      persist();
      showList();
    },
    error: (err) => alert('Could not parse that CSV: ' + err.message)
  });
}

// restore saved data on open
chrome.storage.local.get(['shelfBridgeRows', 'shelfBridgeCols', 'shelfBridgeSelection', 'shelfBridgeSettings'], (data) => {
  if (data.shelfBridgeSettings) settings = Object.assign(settings, data.shelfBridgeSettings);
  rows = data.shelfBridgeRows || [];
  cols = data.shelfBridgeCols || {};
  selection = data.shelfBridgeSelection || [];

  if (!settings.libraryUrl) {
    showSettings(true);
  } else if (rows.length && cols.title) {
    showList();
  } else {
    showUpload();
  }
});

document.getElementById('reshuffleBtn').addEventListener('click', () => {
  newSelection();
  persist();
  renderWantList();
});
document.getElementById('reuploadBtn').addEventListener('click', () => {
  document.getElementById('fileInputHidden').click();
});
document.getElementById('fileInputHidden').addEventListener('change', (e) => {
  const f = e.target.files[0];
  if (f) handleFile(f);
});

document.getElementById('settingsBtnUpload').addEventListener('click', () => showSettings(false));
document.getElementById('settingsBtnList').addEventListener('click', () => showSettings(false));
document.getElementById('cancelSettingsBtn').addEventListener('click', () => {
  if (rows.length && cols.title) showList(); else showUpload();
});

document.getElementById('saveSettingsBtn').addEventListener('click', () => {
  const url = document.getElementById('libraryUrlInput').value.trim();
  if (!url || !url.includes('{query}')) {
    alert('Please enter your library search URL, with {query} in place of the search words.');
    return;
  }
  settings.libraryUrl = url;
  settings.shelf = document.getElementById('shelfInput').value.trim() || 'to-read';
  const count = parseInt(document.getElementById('countInput').value, 10);
  settings.count = (count > 0) ? count : 10;

  if (rows.length && cols.title) {
    newSelection();
    persist();
    showList();
  } else {
    persist();
    showUpload();
  }
});

const drop = document.getElementById('drop');
const fileInput = document.getElementById('fileInput');
['dragenter','dragover'].forEach(evt => drop.addEventListener(evt, e => {
  e.preventDefault(); drop.classList.add('over');
}));
['dragleave','drop'].forEach(evt => drop.addEventListener(evt, e => {
  e.preventDefault(); drop.classList.remove('over');
}));
drop.addEventListener('drop', e => {
  const f = e.dataTransfer.files[0];
  if (f) handleFile(f);
});
fileInput.addEventListener('change', e => {
  const f = e.target.files[0];
  if (f) handleFile(f);
});
