"""Read-only Chromium fixtures for the marketing audit fixes in PR #5."""
import os
from contextlib import contextmanager
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from urllib.parse import urlsplit, unquote

from playwright.sync_api import expect, sync_playwright

ROOT = Path(__file__).resolve().parents[1]
PAGES = ("index", "business", "developers", "pricing", "contact-sales", "resources", "scan", "products")
LEGACY = {"contact-sales", "resources", "scan"}
CHECKOUT = {
    "basic": (299, "5kQ3cugFu4rXakpae50x203"),
    "standard": (399, "8x27sK1KAgaFcsx1Hz0x200"),
    "premium": (499, "6oUdR83SIcYt649cmd0x204"),
    "re-scan": (149, "bJe5kCah61fLgINgCt0x201"),
    "quarterly-monitoring": (129, "7sYfZgblabUpgIN85X0x202"),
}
MENU = ["Products", "Business", "Developer", "Resources"]
CONTRAST = r"""(elements) => {
 const rgb=s => {
   if(!/^rgba?\(/.test(s)) throw new Error('Unexpected color format: '+s);
   return (s.match(/[\d.]+/g)||[]).map(Number);
 };
 const lum=a=>a.slice(0,3).map(x=>x/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4)
    .reduce((acc,x,i)=>acc+x*[.2126,.7152,.0722][i],0);
 return elements.filter(e=>e.getClientRects().length&&e.innerText.trim()).map(e=>{
   let bg;
   for(let node=e;node;node=node.parentElement){
     const current=rgb(getComputedStyle(node).backgroundColor);
     if(current.length===3||current[3]===1){bg=current;break;}
   }
   if(!bg) throw new Error('No opaque background found');
   const a=lum(rgb(getComputedStyle(e).color)), b=lum(bg);
   return [e.innerText.trim().slice(0,65),(Math.max(a,b)+.05)/(Math.min(a,b)+.05)];
 });
}"""


class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, *_):
        pass


@contextmanager
def fixture_site():
    handler = partial(QuietHandler, directory=str(ROOT))
    with ThreadingHTTPServer(("127.0.0.1", 0), handler) as server:
        worker = Thread(target=server.serve_forever, daemon=True)
        worker.start()
        try:
            yield f"http://127.0.0.1:{server.server_port}/"
        finally:
            server.shutdown()
            worker.join()


def check_sample_gallery(page, base):
    gallery = page.locator("[data-kryft-gallery]")
    featured = gallery.locator("[data-kg-name]")
    dialog = gallery.get_by_role("dialog")
    for label, asset in (
        ("Sample scan", "sample-scan.svg"),
        ("Sample report", "sample-report.svg"),
        ("Sample re-scan", "sample-rescan.svg"),
    ):
        card = gallery.locator(f'button[data-sample="{label}"]')
        card.focus()
        expect(card).to_be_focused()
        if card.get_attribute("aria-haspopup") != "dialog":
            page.keyboard.press("Enter")
            expect(featured).to_have_text(label)
            expect(card).to_have_attribute("aria-haspopup", "dialog")
            expect(dialog).not_to_be_visible()
        page.keyboard.press("Enter")
        expect(dialog).to_be_visible()
        expect(dialog.get_by_role("heading", name=label, exact=True)).to_be_visible()
        enlarged = dialog.get_by_role("img")
        assert enlarged.evaluate("(img) => img.src") == base + "kryft-home/assets/" + asset
        assert enlarged.get_attribute("alt") == card.locator("img").get_attribute("alt")
        expect(dialog.get_by_role("button", name="Close", exact=True)).to_be_focused()
        dialog.evaluate("""node => {
            delete node.dataset.testClosed;
            node.addEventListener('close', () => { node.dataset.testClosed = 'true'; }, {once: true});
        }""")
        page.keyboard.press("Escape")
        expect(gallery.locator("dialog")).to_have_attribute("data-test-closed", "true")
        expect(dialog).not_to_be_visible()
        expect(card).to_be_focused()


def check_sample_demo(page):
    demo = page.locator(".kryft-demo")
    tablist = demo.get_by_role("tablist", name="Kryft sample demo")
    scan, report, rescan = [tablist.get_by_role("tab", name=n, exact=True)
                            for n in ("Scan", "Report", "Re-scan")]
    expect(demo.get_by_text("Sample only. This demo does not run a live scan or contact the target.")).to_be_visible()
    scan.focus()
    for key, tab, label in (
        ("ArrowRight", report, "Report"),
        ("ArrowRight", rescan, "Re-scan"),
        ("ArrowRight", scan, "Scan"),
        ("ArrowLeft", rescan, "Re-scan"),
        ("Home", scan, "Scan"),
        ("End", rescan, "Re-scan"),
    ):
        page.keyboard.press(key)
        expect(tab).to_be_focused()
        expect(tab).to_have_attribute("aria-selected", "true")
        expect(tab).to_have_attribute("tabindex", "0")
        assert tablist.locator('[role="tab"][aria-selected=true]').count() == 1
        assert tablist.locator('[role="tab"][tabindex="0"]').count() == 1
        expect(demo.get_by_role("tabpanel", name=label, exact=True)).to_be_visible()
        assert demo.get_by_role("tabpanel").count() == 1
    page.keyboard.press("Tab")
    expect(demo.get_by_role("tabpanel", name="Re-scan")).to_be_focused()
    expect(demo.get_by_text("This example shows how a fix would appear in a re-scan.")).to_be_visible()
    expect(demo.get_by_text("✓ Fixed", exact=True)).to_be_visible()

    report.click()
    expect(demo.locator(".kd-bars li strong")).to_have_text(["0", "0", "4", "10", "27"])
    expect(demo.get_by_role("heading", name="Report overview")).to_be_visible()

    scan.click()
    demo.get_by_role("button", name="Replay sample").click()
    expect(demo.locator("[data-demo-status]")).to_have_text("Sample replay complete. 41 findings.")
    expect(demo.locator(".kd-steps li[data-state=done]")).to_have_count(4)
    expect(demo.locator(".kd-steps li[data-state=running]")).to_have_count(0)
    expect(demo.get_by_role("tabpanel", name="Scan", exact=True).get_by_text("41 findings", exact=True)).to_be_visible()


def run_matrix(browser, base, width, theme):
    context = browser.new_context(viewport={"width": width, "height": 950},
                                  color_scheme=theme, reduced_motion="reduce")
    blocked = []
    targets = set()
    anchors = {}

    def intercept(route):
        request = route.request
        if (request.method == "GET" and request.url.startswith(base)
                and request.resource_type not in ("fetch", "xhr")):
            return route.continue_()
        blocked.append((request.method, urlsplit(request.url).hostname, request.resource_type))
        route.abort()

    context.route("**/*", intercept)
    try:
        for stem in PAGES:
            page = context.new_page()
            errors = []
            page.on("pageerror", lambda error: errors.append(str(error)))
            response = page.goto(base + stem + ".html", wait_until="networkidle")
            assert response and response.ok, (stem, "page not loaded")
            assert page.locator("main").count() == 1, stem
            assert page.locator("html").get_attribute("data-theme") == theme, stem
            assert page.evaluate("document.documentElement.scrollWidth===innerWidth"), (stem, "overflow")
            assert page.locator('meta[name=description]').count() == 1, stem
            assert page.locator('meta[property="og:image"]').count() == 1, stem
            anchors[stem + ".html"] = set(page.locator("[id]").evaluate_all("(nodes)=>nodes.map(e=>e.id)"))

            if stem == "index":
                check_sample_demo(page)
                check_sample_gallery(page, base)
            if stem in {"index", "pricing"}:
                for plan, (amount, key) in CHECKOUT.items():
                    card = page.locator("#plan-" + plan)
                    button = card.locator('a[href^="https://buy.stripe.com/"]')
                    assert button.count() == 1, (stem, plan)
                    assert button.get_attribute("href") == "https://buy.stripe.com/" + key, (stem, plan)
                    assert f"${amount}" in card.inner_text(), (stem, plan)
                assert page.locator('a[href^="https://buy.stripe.com/"]').count() == len(CHECKOUT)
            if stem in LEGACY:
                scores = page.locator("main :is(p,label,summary,small,h1,h2,h3)").evaluate_all(CONTRAST)
                assert scores and all(s >= 4.5 for _, s in scores), (stem, [(t, s) for t, s in scores if s < 4.5])
            if stem == "scan":
                assert page.locator("h1").inner_text() == "Public DNS lookup."
            if stem == "products":
                assert page.url.endswith("/index.html#products"), page.url
            if stem == "contact-sales":
                assert not page.locator("#sales-email").is_visible(), "Unconfigured inbox shown"
                assert page.locator("#salesform").get_attribute("method") == "post"
                assert page.get_by_role("button", name="Download inquiry").is_enabled()
            if stem == "developers":
                page.locator("#api [data-example=report]").click()
                assert '"sample": true' in page.locator("#response").inner_text()
                assert "Not available in production" in page.locator(".kd-caption").inner_text()
            if width >= 1024:
                nav = page.locator("[data-kryft-topnav] [aria-label=Sections] a[data-card]")
                assert nav.all_text_contents() and [t.strip() for t in nav.all_text_contents()] == MENU, stem
                for trigger in nav.all():
                    trigger.hover()
                    dropdown = page.locator("#kryft-desktop-dropdown")
                    links = dropdown.locator("a[href]")
                    links.first.hover()
                    assert dropdown.is_visible(), stem
                    targets.update(links.evaluate_all("elements=>elements.map(a=>a.href)"))
                    page.keyboard.press("Escape")
                    assert not dropdown.is_visible(), stem
            else:
                page.get_by_role("button", name="Open menu").click()
                nav = page.locator("#kryft-device-nav")
                assert nav.is_visible(), stem
                assert [t.strip() for t in nav.locator("summary").all_text_contents()] == MENU, stem
                targets.update(nav.locator("a[href]").evaluate_all("elements=>elements.map(a=>a.href)"))
                page.keyboard.press("Escape")
                assert not nav.is_visible(), stem
            assert not errors, (stem, errors)
            page.close()

        for link in targets:
            assert link.startswith(base), f"Unexpected menu destination: {link}"
            url = urlsplit(link)
            filename = url.path.rsplit("/", 1)[-1] or "index.html"
            assert filename in anchors, f"Menu page not covered: {link}"
            assert not url.fragment or unquote(url.fragment) in anchors[filename], f"Missing menu anchor: {link}"
        assert not blocked, ("Unexpected network activity blocked", blocked)
    finally:
        context.close()


if __name__ == "__main__":
    with fixture_site() as base, sync_playwright() as driver:
        browser = driver.chromium.launch(executable_path=os.environ.get("CHROMIUM") or None)
        try:
            for width in (320, 390, 820, 1440):
                for theme in ("light", "dark"):
                    run_matrix(browser, base, width, theme)
                    print(f"PASS {width}px {theme}: {len(PAGES)} public routes", flush=True)
        finally:
            browser.close()
