from pathlib import Path
import os
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME_BIN','/tmp/chromium'),args=['--no-sandbox'])
 for w,h in [(1366,850),(390,844)]:
  t=b.new_page(viewport=dict(width=w,height=h),reduced_motion='reduce')
  t.set_default_timeout(10000)
  errors=[];t.on('pageerror',lambda e:errors.append(str(e)))
  t.add_init_script("""window.labels=[];const old=CanvasRenderingContext2D.prototype.fillText;CanvasRenderingContext2D.prototype.fillText=function(str,...args){if(this.canvas.id==='space7'&&isNaN(+str))window.labels.push(str);return old.call(this,str,...args)}""")
  t.goto(Path('START.html').resolve().as_uri());t.wait_for_selector('#layers17')
  t.wait_for_function('!!geography17')
  t.click('#theme10');t.click('[aria-label="Zoom in"]')
  t.wait_for_function("labels.length>0");print(w,t.evaluate('labels.slice(-5)'))
  t.screenshot(path='/tmp/globe'+str(w)+'.png')
  t.evaluate("labels=[]");t.select_option('#site7','29')
  t.wait_for_function("labels.length>0");print(t.evaluate("labels.slice(-10)"))
  t.click('[aria-label="Zoom in"]');t.click('[aria-label="Zoom in"]')
  t.wait_for_timeout(350);print(t.evaluate("labels.slice(-10)"))
  t.screenshot(path='/tmp/city'+str(w)+'.png')
  t.click('#layers17');assert t.get_attribute('#layers17','aria-pressed')=='false'
  t.click('#info7>button');t.wait_for_selector('.go15')
  print(errors);assert not errors;t.close()
