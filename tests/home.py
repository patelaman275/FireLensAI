from pathlib import Path
import os
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME_BIN','/tmp/chromium'),args=['--no-sandbox'])
 t=b.new_page(viewport=dict(width=390,height=844));errors=[];t.on('pageerror',lambda e:errors.append(str(e)))
 t.goto(Path('START.html').resolve().as_uri());t.wait_for_selector('#route16 button')
 assert t.evaluate("el('planet7').getBoundingClientRect().bottom<el('intro16').getBoundingClientRect().top")
 t.locator('#intro16').scroll_into_view_if_needed()
 t.locator('.home16').screenshot(path='/tmp/home16.png')
 t.click('#route16 button')
 assert t.evaluate("document.activeElement.id==='lookup42'")
 t.select_option('#site7','29');t.click('#route16 button')
 assert '218 of 218' in t.inner_text('#brief16')
 assert t.locator('#brief16 article').count()==3
 t.select_option('#area15',index=1)
 assert '1 of 1' in t.inner_text('#brief16')
 assert t.evaluate("el('brief16').scrollWidth<=el('brief16').clientWidth+1")
 t.evaluate('navigate(8)');t.select_option('#site7','24');t.click('#route16 button')
 assert 'EVENT_025' in t.inner_text('#brief16').upper()
 assert t.evaluate("""sites.every(site=>{const h=brief16(site,exposed15(site),'study');return h.includes('Year 3')&&!/NaN|undefined|Infinity/.test(h)})""")
 print('40 sites OK',errors);assert not errors
