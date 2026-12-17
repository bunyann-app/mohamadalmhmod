/* بنيان — إصلاح القائمة الجانبية: منع تمرير الصفحة خلفها */
(function () {
  var css =
    'body.sb-open{position:fixed;left:0;right:0;width:100%;overflow:hidden}' +
    '#sidebar{height:100%;height:100dvh;overscroll-behavior:contain}' +
    '#sidebar .sb-list{flex:1 1 auto;min-height:0;overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch}' +
    '#sidebar .sb-secs{overscroll-behavior:contain;-webkit-overflow-scrolling:touch}' +
    '#shade{overscroll-behavior:contain}';

  var style = document.createElement('style');
  style.id = 'sb-scroll-fix';
  style.textContent = css;
  document.head.appendChild(style);

  var lockY = 0, locked = false, sb = null;

  function lock() {
    if (locked) return;
    lockY = window.pageYOffset || document.documentElement.scrollTop || 0;
    document.body.style.top = (-lockY) + 'px';
    document.body.classList.add('sb-open');
    locked = true;
  }

  function unlock() {
    if (!locked) return;
    document.body.classList.remove('sb-open');
    document.body.style.top = '';
    locked = false;
    window.scrollTo(0, lockY);
  }

  function watch() {
    sb = document.getElementById('sidebar');
    if (!sb) { setTimeout(watch, 200); return; }
    var sync = function () {
      if (sb.classList.contains('on')) lock(); else unlock();
    };
    if (window.MutationObserver) {
      new MutationObserver(sync).observe(sb, { attributes: true, attributeFilter: ['class'] });
    }
    sync();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', watch);
  } else {
    watch();
  }

  window.addEventListener('resize', function () {
    if (locked && sb && !sb.classList.contains('on')) unlock();
  });
})();
