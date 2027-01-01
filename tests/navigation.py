from playwright.sync_api import sync_playwright
import sys,os
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('CHROME_BIN'),args=['--no-sandbox','--disable-dev-shm-usage'])
 t=b.new_page(viewport={'width':1400,'height':1000});t.set_default_timeout(7000)
 errors=[]
 t.on('pageerror',lambda e:errors.append(str(e)))
 t.goto(sys.argv[1] if len(sys.argv)>1 else 'file://'+os.getcwd()+'/START.html')
 t.wait_for_selector("#nav button",timeout=30000);t.evaluate("navigate(14)")
 t.wait_for_selector('#left3')
 t.wait_for_function('document.querySelector("#left3").naturalWidth>0')
 t.wait_for_timeout(900);t.screenshot(path='/tmp/home5.png')
 t.click('#account5');t.wait_for_timeout(450);print(t.inner_text('#notice5'));t.keyboard.press('Escape')
 country=t.locator('[aria-label=Country]');place=t.locator('[aria-label=Location]')
 assert country.locator('option').count()==13
 for name in country.locator('option').all_text_contents():
  country.select_option(label=name)
  assert country.input_value()==name
  print(name,place.locator('option').count(),t.inner_text('#where3'))
  t.locator('button.arrow5').last.click()
  assert country.input_value()==name
 t.evaluate('navigate(1)');t.select_option('#cat5',label='Australia')
 assert t.locator('#app tbody tr:visible').count()==12
 t.evaluate('navigate(14)');t.set_viewport_size({'width':390,'height':940});t.wait_for_timeout(700);t.screenshot(path='/tmp/phone5.png')
 for i in range(23):
  t.evaluate(f'navigate({i})')
  if t.evaluate('document.documentElement.scrollWidth')>390:print('overflow',i)
 print('errors',errors);assert not errors
