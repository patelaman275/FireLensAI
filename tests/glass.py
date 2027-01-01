from pathlib import Path
from playwright.sync_api import sync_playwright
import os
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME_BIN','/tmp/chromium'),args=['--no-sandbox'])
 for w in [1366,390]:
  t=b.new_page(viewport={'width':w,'height':844});errors=[]
  t.on('pageerror',lambda e:errors.append(str(e)))
  t.goto(Path('START.html').resolve().as_uri());t.wait_for_selector('#space7')
  for theme in ['dark','light']:
   if theme=='light':t.click('#theme10')
   t.wait_for_timeout(1300)
   t.screenshot(path=f'/tmp/glass{theme}{w}.png')
   for selector in ['.glass7','.home16','.crumb']:
    print(w,theme,selector,t.eval_on_selector(selector,"e=>getComputedStyle(e).backdropFilter"))
   assert t.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
  t.select_option('#site7','29');t.click('#info7>button');t.click('.go15')
  t.wait_for_selector('#brief16');t.click('#theme10');t.wait_for_timeout(800)
  t.screenshot(path=f'/tmp/report{w}.png')
  assert not errors,errors
  print(w,'OK');t.close()
