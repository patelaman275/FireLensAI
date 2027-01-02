"""Exercise the React controls on a local server with deterministic NASA fixtures."""
import os
import time
import subprocess
from datetime import datetime, timezone
from playwright.sync_api import sync_playwright, expect

with subprocess.Popen(["node", "server.js"], env={**os.environ, "PORT":"18248"}) as server, sync_playwright() as pw:
    try:
        browser = pw.chromium.launch(executable_path=os.getenv("CHROME_BIN"), args=["--no-sandbox"])
        page = browser.new_page()
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        now = int(time.time()*1000)
        event = dict(id="test", title="Test wildfire", categories=[dict(id="wildfires")],
                     geometry=[dict(type="Point", coordinates=[145,-32], date=datetime.now(timezone.utc).isoformat())])
        page.route("**/api/events", lambda route: route.fulfill(json={"events":[event, event, dict(event,id="closed",closed=True)]}))
        page.route("**/api/firms", lambda route: route.fulfill(json={"points":[[-32,145,now,"high"],[-31,145,now-36*3600000,"low"]],"asOf":now}))
        page.goto("http://127.0.0.1:18248/")
        page.fill("#lookup42","Walcha")
        page.press("#lookup42","Enter")
        expect(page.locator("#site7")).to_have_value("24")
        page.click("#recent42")
        entries = page.locator("#list42 button")
        expect(entries).to_have_count(1)
        expect(entries.first).to_contain_text("Test wildfire")
        page.select_option("#feed42","firms")
        expect(entries.first).to_contain_text("high confidence")
        expect(entries).to_have_count(1)
        page.select_option("#period42","48")
        expect(entries).to_have_count(2)
        page.click("#reload42")
        expect(page.locator("#reload42")).to_be_enabled()
        page.click("#off42")
        expect(page.locator("#recent42")).to_have_text("Recent Fires")
        page.click("#recent42")
        expect(entries).to_have_count(2)
        page.select_option("#country7","")
        page.select_option("#site7","40")
        expect(page.locator("#feed42")).to_have_count(0)
        assert not errors, errors
        print("React search, feed switching, filtering, refresh, hide and cleanup passed")
        browser.close()
    finally:
        server.terminate()
