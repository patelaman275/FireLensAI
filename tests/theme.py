from playwright.sync_api import sync_playwright
from pathlib import Path
import os
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('CHROME_BIN','/tmp/chromium'),args=['--no-sandbox'])
 for width,reduce in [(1366,False),(390,False),(390,True)]:
  t=b.new_page(viewport={'width':width,'height':845},reduced_motion='reduce' if reduce else 'no-preference')
  errors=[];t.on('pageerror',lambda e:errors.append(str(e)))
  t.goto(Path('START.html').resolve().as_uri());t.wait_for_selector('#space7')
  t.evaluate("window.anims=[];const animate18=Element.prototype.animate;Element.prototype.animate=function(k,o){const a=animate18.call(this,k,o);if(o?.duration===550)anims.push(o.pseudoElement||'wave');return a};true")
  for dark in [False,True]:
   t.click('#theme10');t.wait_for_timeout(350)
   assert t.evaluate("document.body.classList.contains('night')")==dark
   assert t.locator("#theme10 .sun21" if dark else "#theme10 .moon21").evaluate("e=>getComputedStyle(e).opacity")=="1"
   assert t.get_attribute("#theme10","aria-label")==("Switch to light theme" if dark else "Switch to dark theme")
  count=t.evaluate("anims.length")
  print(width,reduce,count,errors,t.evaluate('[typeof document.startViewTransition,lite8,anims]'))
  assert count==(0 if reduce else 2)
  t.evaluate('toggleTheme10();toggleTheme10()');t.wait_for_function('!wave18?.isConnected')
  assert t.evaluate("document.body.classList.contains('night')") and not errors
  t.close()
