import os
from pathlib import Path
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME_BIN','/tmp/chromium'),args=['--no-sandbox','--disable-dev-shm-usage'])
 t=b.new_page()
 errors=[]
 t.on('pageerror',lambda e:errors.append(str(e)))
 t.on('console',lambda msg: print(msg.text[:230]) if msg.type=='error' else None)
 t.goto(os.getenv('SITE_URL',Path('START.html').resolve().as_uri()))
 t.wait_for_selector('#space7')
 t.set_default_timeout(5500)
 t.select_option('#site7','24');t.click('#info7>button')
 t.wait_for_selector('#left')
 print(t.url)
 t.go_back();t.wait_for_selector('#space7');assert t.input_value('#site7')=='24'
 t.go_forward();t.wait_for_selector('#left')
 t.click('text=Verify recovery');assert 'Hidden' in t.inner_text('#results9')
 t.click('#reveal9');t.select_option('#method9','2');t.click('#reveal9')
 t.click('text=Close comparison');t.click('text=More tools');t.click('text=Test climate scenarios')
 t.select_option('#years9','0')
 t.evaluate('present8()');t.click('text=Run demonstration');t.click('#pause9')
 for i in range(6):
  t.click('#tour8 button:text("Next")')
  t.wait_for_timeout(320)
  print(t.inner_text('#app')[:65])
  if i==2:assert 'Hidden' in t.inner_text('#results9')
  if i==3:t.screenshot(path='/tmp/review9.png')
 assert t.evaluate('s.split==="test"&&page===5')
 t.click('#tour8 button:text("Exit")')
 t.set_viewport_size(dict(width=390,height=910))
 for i in range(23):
  t.evaluate(f'navigate({i})')
  assert not t.locator('#app [role=alert]').count(),i
  if t.evaluate('document.documentElement.scrollWidth>390'):print('overflow',i)
 print(errors);assert not errors
