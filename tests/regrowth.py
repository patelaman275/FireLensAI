from pathlib import Path
from playwright.sync_api import sync_playwright
import os
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME_BIN','/tmp/chromium'),args=['--no-sandbox'])
 t=b.new_page(viewport=dict(width=390,height=844));errors=[];t.on('pageerror',lambda e:errors.append(str(e)))
 t.goto(Path('START.html').resolve().as_uri());t.wait_for_selector('#space7')
 t.select_option('#site7','29');t.click('#info7>button');t.click('.go15')
 print(t.inner_text('#trend15'))
 with t.expect_download() as download:t.click("text=Download readings (CSV)")
 assert len(download.value.path().read_text().splitlines())==219
 print(t.evaluate('sites.map(v=>series15(exposed15(v))?.n??0)'))
 assert t.evaluate('!series15([])&&!series15([[1,1,.5,0,0,0,0,null,.7,.8]])')
 assert t.evaluate('series15([[1,1,.5,0,0,0,0,.5,.75,1]]).years[1].pct===50')
 if t.locator('#area15 option').count()>1:
  t.select_option('#area15',index=1);print(t.inner_text('#trend15')[:120])
 assert t.evaluate("document.querySelector('#grow15').scrollWidth<=document.querySelector('#grow15').clientWidth+1")
 assert not errors,errors
