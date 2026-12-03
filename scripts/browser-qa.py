"""Optional local QA: requires Python Playwright plus a Chromium binary."""
import os
import sys
from playwright.sync_api import sync_playwright

url = sys.argv[1].rstrip("/")
with sync_playwright() as play:
    browser = play.chromium.launch(executable_path=os.getenv("CHROMIUM", "/usr/bin/chromium"), args=["--no-sandbox"] if os.geteuid() == 0 else [])
    for width in (320, 390, 1440):
        page = browser.new_page(viewport={"width": width, "height": 900})
        errors = []
        page.on("pageerror", lambda error: errors.append(str(error)))
        assert page.goto(url + "/").status == 200
        page.keyboard.press("Tab")
        assert page.evaluate("document.activeElement.textContent.trim()") == "跳到正文"
        assert page.locator("h1").inner_text() == "个人博客"
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
        if width == 390 and len(sys.argv) > 2:
            page.evaluate("document.activeElement.blur()")
            page.screenshot(path=sys.argv[2], full_page=True)
        page.get_by_role("link", name="阅读最新文章").click()
        assert page.url.endswith("/posts/hello/")
        assert page.reload().status == 200
        assert page.locator("h1").inner_text() == "第一次构建"
        assert page.evaluate("getComputedStyle(document.body).margin") == "0px"
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
        assert not errors, errors
        page.close()
        print(f"PASS {width}px: keyboard, navigation, direct refresh, CSS, overflow, JS errors")
    browser.close()
