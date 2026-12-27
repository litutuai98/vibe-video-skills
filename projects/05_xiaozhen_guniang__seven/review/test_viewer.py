"""Smoke-test local navigation and playback in an isolated browser context."""
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
with sync_playwright() as playwright:
    chrome=playwright.chromium.launch(channel="chrome",headless=True)
    page=chrome.new_page(viewport={'width':1440,'height':900})
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.goto((root/'index.html').as_uri())
    video=page.locator('video')
    def ready():
        page.wait_for_function("!loading && !v.seeking && v.readyState >= 2 && v.videoWidth >= 1280",timeout=8000)
    ready()
    page.get_by_role('button',name='车窗',exact=False).click()
    ready()
    for key in '23456701':
        page.keyboard.press(key)
        ready()
        now=video.evaluate('v=>v.currentTime')
        assert abs(now-8.84)<.05,now
        print(key, page.locator('#title').text_content(), now)
    video.evaluate('v=>v.play()')
    page.wait_for_function('v.currentTime>9')
    page.keyboard.press('3')
    ready()
    page.wait_for_function('!v.paused && v.currentTime > 9.2',timeout=5000)
    video.evaluate('v=>v.pause()')
    assert not errors,errors
    assert page.evaluate('Array.from(document.images).every(i=>i.naturalWidth>0)')
    for w,h in [(1440,900),(390,844)]:
        page.set_viewport_size({'width':w,'height':h})
        assert page.evaluate('document.documentElement.scrollWidth<=window.innerWidth')
        page.screenshot(path=str(root/f'review/viewer-{w}.png'),full_page=True)
    chrome.close()
