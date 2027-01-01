from pathlib import Path
import os
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME_BIN','/tmp/chromium'),args=['--no-sandbox'])
 for w in (1366,390):
  t=b.new_page(viewport={'width':w,'height':840})
  errors=[];t.on('pageerror',lambda e:errors.append(str(e)))
  t.goto(Path('START.html').resolve().as_uri());t.wait_for_selector('.sky10 canvas',state='attached')
  t.wait_for_selector('#space7')
  def sample():
   t.wait_for_timeout(350)
   return t.evaluate("document.querySelector('.sky10 canvas').toDataURL().slice(-12000)")
  assert t.is_visible('.sky10 canvas') and sample()!=sample()
  t.click('[aria-label="Pause motion"]');assert sample()==sample()
  t.click('#theme10');light=sample();t.click('#theme10');assert light!=sample()
  t.evaluate('navigate(16)');t.wait_for_selector('#brief16')
  print(w,errors);assert not errors;t.close()
