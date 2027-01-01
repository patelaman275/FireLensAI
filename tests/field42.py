"""Run from repository root with Playwright and CHROME_BIN; no account needed."""
from pathlib import Path
import os,sys
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv("CHROME_BIN"),args=['--no-sandbox'])
 errors=[]
 t=b.new_page(viewport={'width':1366,'height':820})
 t.set_default_timeout(16000);t.on('pageerror',lambda e:errors.append(e))
 t.goto(Path("START.html").resolve().as_uri())
 t.wait_for_selector('#lookup42')
 assert t.locator('#nav button').count()==5
 t.fill('#lookup42','new south wales walcha');t.press('#lookup42','Enter')
 assert t.input_value('#site7')=='24'
 t.click('#fieldPrefs');t.check('#pref1');t.check('#pref2');t.check('#pref3');t.click('#exit42')
 t.click('.quick42');t.get_by_role('button',name='Damage map',exact=True).click()
 assert t.locator('.heat42 button').count()==256
 t.locator('.heat42 button').first.click();assert 'Square 0' in t.inner_text('#cell42')
 t.click('#exit42')
 t.click('#recent42');t.wait_for_timeout(300);assert 'unavailable' in t.inner_text('#note42');t.click('#off42')
 t.click('#nav button:nth-child(4)');assert not t.locator('#language42').count()
 for question,expected in [('hey','Hey!'),('what this project do?','satellite images'),('Hello! What does FireLens do?','satellite images'),('tell me more','Choose a country'),('unrelated','couldn’t find')]:
  t.fill('#query42',question);t.press('#query42','Enter')
  reply=t.locator('#history42 .reply42').last
  assert expected in reply.inner_text(),reply.inner_text()
  assert not reply.locator('details').count()
 t.fill('#query42','Show evidence');t.press('#query42','Enter')
 assert t.locator('#history42 details').count()==1
 t.click('#new42')
 assert not t.locator('.mine42').count()
 print('English chat passed',flush=True)
 t.click('#exit42')
 t.click('#nav button:nth-child(2)');assert t.evaluate('s.event_id')=='event_025'
 t.evaluate('Field.open(24,0)');t.wait_for_selector('#seek42:enabled');t.select_option('#speed42','500')
 with t.expect_download(timeout=10000) as ev:
  t.click('#export42')
 print('video',ev.value.suggested_filename,ev.value.path().stat().st_size)
 assert ev.value.path().stat().st_size>1000
 t.click('#exit42')
 t.evaluate('Field.open(24,4)');t.wait_for_selector('#print42')
 for btn in ['#img42','#csv42']:
  with t.expect_download() as ev:t.click(btn)
  assert ev.value.path().stat().st_size>1000
 t.click('#exit42')
 for i in range(40):
  assert t.evaluate('i=>Field.bins(sites[i]).counts.reduce((x,y)=>x+y)===256',i)
  assert t.evaluate('i=>!Field.report(i).match(/NaN|undefined/)',i)
 print('core ok',errors)
 assert not errors
 t.set_viewport_size({'width':390,'height':844})
 t.evaluate("navigate(8)");t.select_option('#site7','40')
 t.wait_for_timeout(500)
 assert t.evaluate("document.querySelector('.search7').getBoundingClientRect().bottom<=document.querySelector('.buttons7').getBoundingClientRect().top")
 t.click('.quick42');t.get_by_role('button',name='Time machine',exact=True).click()
 t.wait_for_selector('#seek42:enabled')
 assert t.evaluate("document.querySelector('#desk42').scrollWidth<=document.querySelector('#desk42').clientWidth+2")
 print('Mobile passed')
