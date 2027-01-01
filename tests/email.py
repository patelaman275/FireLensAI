from playwright.sync_api import sync_playwright
import os
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ.get('CHROME_BIN'),args=['--no-sandbox'])
 t=b.new_page();t.set_default_timeout(4000)
 t.route('**/api/account',lambda r:r.fulfill(json={'configured':True,'apiKey':'fake'} if r.request.method=='GET' else {'user':None if r.request.post_data_json.get('logout') else {'uid':'test','email':'test@example.org','expires':__import__('time').time()+1800}}))
 calls=[]
 def mock(r):
  k=r.request.url.split(':')[-1].split('?')[0];calls.append(k)
  r.fulfill(json={'idToken':'mock','users':[{'emailVerified':'signInWithPassword' in calls}]})
 t.route('https://identitytoolkit.googleapis.com/**',mock)
 t.goto('http://127.0.0.1:8115');t.wait_for_selector('#left3')
 t.click('#account5');t.click('#other5');t.fill('[name=email]','test@example.org');t.fill('[name=password]','test-example-123');t.click('#mail5 button')
 t.wait_for_selector('text=Open the verification link');assert calls==['signUp','lookup','sendOobCode']
 t.click('#forgot5');t.click('#mail5 button');t.wait_for_selector('text=If an account exists')
 t.click('#other5');t.fill('[name=password]','test-example-123');t.click('#mail5 button')
 t.wait_for_selector('text=● test');t.click('#account5');t.click('text=Sign out');t.wait_for_function("document.querySelector('#account5').textContent==='Sign in'");print(calls);b.close()
