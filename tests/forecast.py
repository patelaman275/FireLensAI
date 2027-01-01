import os
from pathlib import Path
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv("CHROME_BIN","/usr/bin/chromium"),args=['--no-sandbox','--disable-dev-shm-usage'])
 t=b.new_page()
 errors=[]
 t.on('pageerror',lambda e:errors.append(str(e)))
 t.goto(os.getenv("SITE_URL",Path('START.html').resolve().as_uri()))
 t.wait_for_selector('#space7')
 t.select_option('#country7','Australia')
 t.select_option('#site7','24')
 print(t.inner_text('#info7'))
 t.wait_for_function('document.querySelector(".strip8 img").naturalWidth>0')
 t.click('#info7>button')
 t.wait_for_timeout(1200)
 print(t.evaluate('[page,s.event_id,document.querySelector("#app").innerText.slice(0,180)]'),errors)
 assert t.evaluate('page===0 && s.event_id==="event_025"')
 t.wait_for_function("document.querySelector('#left')?.naturalWidth>0")
 assert t.locator('[aria-label="Forecast model"]').input_value()=='4'
 assert all(v in t.inner_text('#app') for v in ['12 mo','24 mo','36 mo'])
 t.screenshot(path='/tmp/walcha.png')
 t.set_viewport_size(dict(width=390,height=900))
 t.emulate_media(reduced_motion='reduce')
 for i in range(40):
  t.evaluate('navigate(8)')
  t.select_option('#site7',str(i))
  t.locator('#info7>button').click()
  assert t.evaluate('(i)=>page===0 && sites[i]===s && pr.length>0 && pr.every(r=>r.length===3 && r.every(Number.isFinite))',i),i
 print('40 mobile forecasts passed')
 for i,target in [(40,11),(48,17)]:
  t.evaluate('navigate(8)');t.select_option('#site7',str(i))
  t.locator('#info7>button').click()
  assert t.evaluate('page')==target
 print('India and inventory passed',errors)
 assert not errors
