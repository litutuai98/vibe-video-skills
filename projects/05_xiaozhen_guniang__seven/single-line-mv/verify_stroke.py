from pathlib import Path
from playwright.sync_api import sync_playwright
import json
root=Path(__file__).resolve().parent
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome', headless=True)
    page=b.new_page()
    page.goto((root/'studio.html').as_uri()+'?audit')
    page.wait_for_function("window.__STUDIO_READY__")
    data=page.evaluate('window.strokeQA')
    b.close()
print(data)
assert data['M']==1 and not data['failures'] and data['peakJoinGap']<.03
(root/'qa/stroke.json').write_text(json.dumps(data,indent=2)+'\n')
