from playwright.sync_api import sync_playwright
from pathlib import Path
import os
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROME_BIN','/tmp/chromium'),args=['--no-sandbox'])
 t=b.new_page();t.goto(Path('START.html').resolve().as_uri()+'#view=12&record=29')
 t.wait_for_selector('#calc')
 t.click('#calc')
 t.wait_for_function("document.querySelector('#diagnostic').textContent.includes('stopped')")
 for j,name in enumerate(['pre_fire','post_fire']):t.locator('#pair input').nth(j).set_input_files('sample9/'+name+'.tif')
 t.click('#calc');t.wait_for_selector('#pairCSV',timeout=10000)
 print(t.inner_text('#diagnostic'));assert '288' in t.inner_text('#diagnostic')
 t.reload();t.wait_for_selector('#calc')
