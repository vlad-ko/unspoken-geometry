"""Run against the Vite production build with a locally installed Chrome."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import shutil
import subprocess
import tempfile
import threading

probe = """<!doctype html><body><iframe height="960"></iframe><script>
const frame = document.querySelector('iframe');
frame.width = location.search.slice(1);
frame.onload = () => {
  const d = frame.contentDocument;
  let attempts = 0;
  const interval = setInterval(() => {
    const get = id => d.getElementById(id);
    if (!get('count')?.textContent && ++attempts < 100) return;
    clearInterval(interval);
    const check = (ok,msg) => {if (!ok) throw new Error(msg)};
    try {
      check(get('count').textContent.startsWith('1 /'), 'shared clock');
      check(get('motion').textContent === 'Play motion', 'reduced motion');
      check(d.documentElement.scrollWidth <= frame.clientWidth,'overflow');
      check(d.querySelectorAll('canvas').length === 5, 'fields');
      check(!get('alternative').hidden,'offer a fork');
      get('backup').click();
      check(get('count').textContent.startsWith('2 /') && get('answer').textContent.includes('Ben'),'alternate timing');
      check(frame.contentWindow.location.search.includes('branch=backup'),'link to fork');
      get('people').children[1].click();
      get('file').querySelector('summary').click();
      check(get('file').open && get('reports').textContent.includes('Assumption') && get('reports').textContent.includes('Set aside'),'inspect evidence');
      check(d.documentElement.scrollWidth <= frame.clientWidth,'file overflow');
      get('sources').children[2].click();
      check(!get('answer').textContent.includes('Ben'),'ticket still required');
      get('undo').click();
      check(get('backup').checked && get('count').textContent.startsWith('2 /'),'restore fork');
      get('undo').click();
      check(!get('backup').checked && get('count').textContent.startsWith('1 /') && !frame.contentWindow.location.search.includes('branch='),'restore original');
      check(!get('reports').textContent.includes('Assumption'),'remove alternate evidence');
      get('sources').children[5].click();
      check(get('count').textContent.startsWith('0 /'), 'second withdrawal');
      get('undo').click();
      get('people').children[3].click();
      check(get('detail').textContent.includes('Live broadcast'), 'independent route');
      get('edition').click();
      check(get('count').textContent.startsWith('0 /') && get('notice').textContent.includes('Dee'),'studio update');
      check(get('reports').textContent.includes('Withdrawn by studio') && get('sources').children[5].disabled,'withdrawal');
      check(frame.contentWindow.location.search.includes('edition=late'),'share update');
      check(d.documentElement.scrollWidth <= frame.clientWidth,'correction overflow');
      get('undo').click();
      check(get('count').textContent.startsWith('1 /') && !get('sources').children[5].disabled,'undo update');
      get('build').click();
      check(get('inspect').open && JSON.parse(get('result').textContent).without[0]==='clock','inspect');
      get('close').click();
      get('reset').click();
      check(get('count').textContent.startsWith('4 /'), 'reset');
      get('reveal').click();
      {
        const choices=get('options').querySelectorAll('button');
        check(choices.length===2,'two ties for Dee');
        choices[0].click();
        check(get('people').children[3].textContent.includes('Reopened'),'apply a complete set');
        get('undo').click();
        check(get('count').textContent.startsWith('4 /'),'one undo restores both');
      }
      document.body.dataset.status='passed';
    } catch (error) { document.body.textContent=String(error); }
  },30);
};
frame.src='/?without=clock';
</script>"""
chrome = shutil.which('google-chrome') or shutil.which('chromium')
if not chrome:
    raise SystemExit('Chrome or Chromium required')
with tempfile.TemporaryDirectory() as temp:
    root = Path(temp) / 'site'
    shutil.copytree('dist',root)
    (root / 'probe.html').write_text(probe,encoding='utf-8')
    handler = partial(SimpleHTTPRequestHandler,directory=str(root))
    with ThreadingHTTPServer(('127.0.0.1',0),handler) as http:
        threading.Thread(target=http.serve_forever,daemon=True).start()
        for width in [320,412,1280]:
            url = f'http://127.0.0.1:{http.server_port}/probe.html?{width}'
            result = subprocess.run([chrome,'--headless','--disable-gpu',
                '--force-prefers-reduced-motion','--virtual-time-budget=5000',
                f'--user-data-dir={temp}/profile-{width}','--dump-dom',url],
                capture_output=True,text=True,timeout=40)
            if 'data-status="passed"' not in result.stdout:
                raise SystemExit(result.stdout[:500]+result.stderr[-600:])
            print(f'Case passed at {width}px')
        http.shutdown()
