from playwright.sync_api import sync_playwright
from pathlib import Path
import os
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME_BIN','/tmp/chromium'),args=['--no-sandbox'])
 for w,h in [(390,844),(1366,768)]:
  t=b.new_page(viewport=dict(width=w,height=h));errors=[];t.on('pageerror',lambda e:errors.append(str(e)))
  t.add_init_script("if(location.protocol==='file:')localStorage.setItem('firelens-review-9','#view=0&record=24')")
  t.goto(Path('START.html').resolve().as_uri());t.wait_for_selector('#space7')
  t.wait_for_function("document.querySelector('#space7').width>300")
  t.wait_for_timeout(1850)
  t.screenshot(path='/tmp/earth'+str(w)+'.png')
  t.click('[aria-label="Pause motion"]')
  t.select_option('#site7','24');t.click('#info7>button')
  for i in [0,5,14]:
   t.evaluate('navigate('+str(i)+')')
   assert all(x not in t.inner_text('body') for x in ['Show research terms','What do these words mean?','Choose a layer.'])
  print(w,errors);assert not errors;t.close()
