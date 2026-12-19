(function () {
  'use strict';
  var button = document.getElementById('copyOffice');
  var result = document.getElementById('officeStatus');
  var page = document.querySelector('link[rel="canonical"]');
  if (!button || !result || !page || !navigator.clipboard || !navigator.clipboard.writeText) return;
  button.hidden = false;
  button.addEventListener('click', async function () {
    try {
      await navigator.clipboard.writeText(page.href);
      result.textContent = '事務所案内のURLをコピーしました。';
    } catch (error) {
      result.textContent = '次のURLを選んでコピーしてください。' + page.href;
    }
  });
})();
