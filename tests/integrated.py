from playwright.sync_api import sync_playwright
import os
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROME_BIN','/tmp/chromium'),args=['--no-sandbox'])
 t=b.new_page();errors=[];t.on('pageerror',lambda e:errors.append(str(e)))
 t.goto('http://127.0.0.1:8090/')
 t.wait_for_selector('#space7');t.set_default_timeout(10000)
 t.select_option('#site7','29');t.click('#info7>button')
 t.click('text=Ask about this site')
 t.fill('#q11','Year 2 error');t.press('#q11','Enter');print(t.inner_text('#answer11'))
 t.evaluate("document.querySelectorAll('dialog[open]').forEach(d=>d.close())")
 t.evaluate('navigate(18)');t.locator('summary').filter(has_text='How well did it work').first.click();assert '0.03221' in t.inner_text('#app')
 t.click("text=What changed the prediction?");t.select_option(".extra8 select:visible","3");assert "82.0%" in t.inner_text("#app")
 t.evaluate('navigate(12)')
 for j,name in enumerate(['pre_fire','post_fire']):t.locator('#pair input').nth(j).set_input_files('sample9/'+name+'.tif')
 with t.expect_download() as d:t.click('text=Align & export')
 print(d.value.suggested_filename);assert d.value.failure() is None
 t.evaluate('navigate(8)');t.click('text=Recent fire reports');t.click('text=Fetch reports')
 t.wait_for_function("!document.querySelector('.extra8 button').disabled",timeout=24000)
 print(t.locator('.extra8 [role=status]').inner_text());print(errors);assert not errors
