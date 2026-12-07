"""Kryft public website browser regression tests. Serve and query this checkout only."""
import argparse
from contextlib import contextmanager
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from urllib.parse import urlsplit

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
AMOUNTS = ("$299", "$399", "$499", "$149", "$129")
PLAN_IDS = ("basic", "standard", "premium", "re-scan", "quarterly-monitoring")


class QuietStaticHandler(SimpleHTTPRequestHandler):
    def log_message(self, *_args):
        pass


@contextmanager
def serve_site():
    with ThreadingHTTPServer(
        ("127.0.0.1", 0), partial(QuietStaticHandler, directory=ROOT)
    ) as server:
        thread = Thread(target=server.serve_forever, daemon=True)
        thread.start()
        try:
            yield f"http://127.0.0.1:{server.server_port}/"
        finally:
            server.shutdown()
            thread.join()


def plan_destinations(page):
    links = []
    for name, amount in zip(PLAN_IDS, AMOUNTS):
        card = page.locator("#plan-" + name)
        assert amount in card.inner_text(), name
        href = card.locator("header a").get_attribute("href")
        assert href and urlsplit(href).scheme == "https", name
        assert urlsplit(href).hostname == "buy.stripe.com", name
        links.append(href)
    assert len(set(links)) == len(PLAN_IDS)
    return links


def verify(browser, origin, width, theme):
    page = browser.new_page(
        viewport={"width": width, "height": 940},
        color_scheme=theme,
        reduced_motion="reduce",
    )
    mistakes, blocked_requests = [], []

    def local_reads_only(route):
        request = route.request
        if request.method in {"GET", "HEAD"} and request.url.startswith(origin):
            route.continue_()
        else:
            blocked_requests.append((request.method, request.resource_type))
            route.abort()

    page.route("**/*", local_reads_only)
    page.on("pageerror", lambda error: mistakes.append(str(error)))
    try:
        page.goto(origin + "index.html#plans")
        links = plan_destinations(page)
        assert not page.locator("[data-kryft-booking]").count()
        assert page.locator("html").evaluate(
            "(element, dark)=>element.classList.contains('dark') === dark", theme == "dark"
        )
        cta = page.locator("[data-kryft-sample-cta]")
        picker = cta.get_by_label("Choose a sample")
        picker.select_option("report")
        assert not cta.locator("[data-typing]").count()
        cta.get_by_role("link", name="Open the sample report").click()
        page.wait_for_url("**/index.html?demo=report#app")
        demo = page.locator(".kryft-demo")
        selected = demo.locator("[role=tab][aria-selected=true]")
        assert selected.inner_text().strip() == "Report"
        selected.focus()
        page.keyboard.press("End")
        assert selected.inner_text().strip() == "Re-scan"
        assert "Fixed" in demo.locator("[role=tabpanel]:visible").inner_text()
        page.keyboard.press("Home")
        assert selected.inner_text().strip() == "Scan"
        demo.locator(".kd-replay").click()
        assert "41" in demo.locator(".kd-result").inner_text()
        assert len(demo.locator(".kd-steps li[data-state=done]").all()) == 4

        page.goto(origin + "index.html#voice")
        orb = page.locator("[data-kryft-quarterly]")
        orb.locator("[data-quarter='3']").click()
        assert orb.locator("[data-quarter='3']").get_attribute("aria-pressed") == "true"
        assert orb.locator("[data-quarter='3']").get_attribute("data-playing") == "false"
        assert "Illustrative changes only" in orb.inner_text()

        page.goto(origin + "business.html")
        toggle = page.locator("[data-kryft-menu-button]")
        if width < 1024:
            toggle.focus()
            page.keyboard.press("ArrowDown")
            menu = page.locator("#kryft-device-nav")
            assert menu.locator("summary").all_text_contents() == [
                "Products", "Business", "Developer", "Resources"
            ]
            assert not menu.locator("details[open]").count()
            assert menu.locator("summary").first.evaluate(
                "element=>element===document.activeElement"
            )
            page.keyboard.press("Enter")
            assert menu.get_by_role("link", name="Sample gallery", exact=False).is_visible()
            page.keyboard.press("Escape")
            assert not menu.is_visible() and toggle.evaluate(
                "element=>element===document.activeElement"
            )
            toggle.click()
            menu.get_by_role("link", name="Pricing", exact=True).click()
        else:
            assert not toggle.is_visible()
            page.locator("[data-kryft-topnav]").get_by_role("link", name="Pricing", exact=True).click()
        page.wait_for_url("**/pricing.html")
        assert plan_destinations(page) == links
        page.get_by_role("link", name="Written authorization", exact=True).click()
        page.wait_for_url("**/pricing.html#written-authorization")
        page.locator("#written-authorization summary").click()
        assert "exact targets" in page.locator("#written-authorization").inner_text()
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth + 1")
        assert not mistakes, mistakes
        assert not any(method not in {"GET", "HEAD"} for method, _ in blocked_requests)
        assert not any(kind in {"fetch", "xhr"} for _, kind in blocked_requests)
    finally:
        page.close()


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--chromium", help="Optional installed Chromium executable")
    args = parser.parse_args()
    with serve_site() as origin, sync_playwright() as browser_api:
        config = {"headless": True}
        if args.chromium:
            config["executable_path"] = args.chromium
        browser = browser_api.chromium.launch(**config)
        for width in (320, 390, 820, 1440):
            for theme in ("light", "dark"):
                verify(browser, origin, width, theme)
                print(f"PASS {width}px {theme}: samples, menu, five plans and authorization", flush=True)
        browser.close()


if __name__ == "__main__":
    main()
