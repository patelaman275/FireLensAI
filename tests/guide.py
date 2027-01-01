from pathlib import Path
import os
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME_BIN','/tmp/chromium'),args=['--no-sandbox'])
 t=b.new_page();errors=[];t.on('pageerror',lambda e:errors.append(str(e)))
 t.goto(Path('START.html').resolve().as_uri());t.wait_for_selector('#space7')
 t.evaluate('navigate(14)');t.click('text=Ask about this site')
 for q,w in [('Year 2 error','average error'),('How much green cover came back?','expected'),('what is NDVI','Normalized Difference'),('weather','rainfall'),('5 years','Choose one'),('pizza','could not find')]:
  t.fill('#q11',q);t.press('#q11','Enter');a=t.inner_text('#answer11');print(q,a[:60]);assert w in a
 t.keyboard.press('Escape')
 for i in [0,5,18,21,14]:
  t.evaluate('navigate('+str(i)+')')
 assert not errors,errors
