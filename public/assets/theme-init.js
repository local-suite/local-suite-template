(function () {
  try {
    var stored = localStorage.getItem('ls-template-theme');
    var isDark = stored === 'dark';
    document.documentElement.classList.toggle('dark', isDark);
    var meta = document.getElementById('metaThemeColor');
    if (meta) meta.setAttribute('content', isDark ? '#3730a3' : '#4f46e5');
  } catch (e) {
    // Ignore storage errors in restricted contexts.
  }
})();
