(function () {
  'use strict';

  var checkbox   = document.getElementById('toggleCheckbox');
  var statusText = document.getElementById('statusText');
  var subText    = document.getElementById('subText');
  var toggleRow  = document.getElementById('toggleRow');
  var dot        = document.getElementById('dot');

  function applyState(enabled) {
    checkbox.checked = enabled;
    statusText.textContent = enabled ? 'Auto-answer: ON' : 'Auto-answer: OFF';
    statusText.className = 'status-text ' + (enabled ? 'on' : 'off');
    subText.textContent = enabled
      ? 'Watching for orange/yellow button'
      : 'Paused — calls will not be auto-answered';
    toggleRow.className = 'toggle-row ' + (enabled ? 'on' : 'off');
    dot.className = 'dot' + (enabled ? '' : ' off');
  }

  // Load saved state
  chrome.storage.local.get(['autoClickerEnabled'], function (result) {
    var enabled = result.autoClickerEnabled !== false;
    applyState(enabled);
  });

  // Listen for toggle
  checkbox.addEventListener('change', function () {
    var enabled = checkbox.checked;
    applyState(enabled);
    chrome.storage.local.set({ autoClickerEnabled: enabled });
  });
})();
