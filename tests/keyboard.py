"""With Python Playwright and Chromium installed, run npm run build,
npm run preview -- --host 127.0.0.1, then python tests/keyboard.py in a second terminal.
Only interacts with the local preview. Never activates checkout.
"""
import os
import re
from playwright.sync_api import sync_playwright, expect


def audit(browser, width):
    page = browser.new_page(viewport={"width": width, "height": 800})
    page.set_default_timeout(6000)
    page.goto("http://127.0.0.1:4173/", wait_until="domcontentloaded")
    press = page.keyboard.press
    button = lambda name: page.get_by_role("button", name=name)
    search = button("Buscar carteras")
    search.wait_for()
    for _ in range(20):
        if search.evaluate("e => e === document.activeElement"):
            break
        press("Tab")
    expect(search).to_be_focused()
    press("Enter")
    field = page.get_by_role("searchbox", name="Buscar por modelo")
    expect(field).to_be_focused()
    page.keyboard.type("Nala")
    dialog = page.get_by_role("dialog", name="Buscar en CH")
    press("Shift+Tab")
    result = dialog.get_by_role("button", name=re.compile("Nala"))
    expect(result).to_be_focused()
    issues = []
    if result.aria_snapshot().splitlines()[0].count("Bandolera Nala") != 1:
        issues.append("duplicate result name")
    if not result.evaluate("""e => e.matches(':focus-visible') &&
        (getComputedStyle(e).outlineStyle !== 'none' || getComputedStyle(e).boxShadow !== 'none')"""):
        issues.append("invisible result focus")
    press("Tab")
    expect(field).to_be_focused()
    press("Escape")
    expect(dialog).to_have_count(0)
    expect(search).to_be_focused()
    press("Enter")
    expect(field).to_be_focused()
    page.keyboard.type("Nala")
    press("Enter")
    page.wait_for_url("**/coleccion/bandolera-nala")
    add = button("Agregar a la bolsa").first
    add.wait_for()
    add.press("Enter")
    review = button("Ir a revisar tu bolsa")
    review.press("Enter")
    cart = page.get_by_role("dialog", name="Bolsa de compra")
    close = button("Cerrar bolsa")
    expect(close).to_be_focused()
    press("Shift+Tab")
    expect(cart.get_by_role("link", name="Finalizar pedido")).to_be_focused()
    press("Tab")
    expect(close).to_be_focused()
    if cart.locator('button[aria-pressed="true"]').count() != 2:
        issues.append("payment or delivery selection missing")
    expect(review).to_have_count(0)
    press("Escape")
    expect(cart).to_have_count(0)
    opener = button("Abrir bolsa")
    if not opener.evaluate("e => document.activeElement === e"):
        issues.append("lost focus after temporary opener expired")
    opener.press("Enter")
    expect(close).to_be_focused()
    remove = "Eliminar Bandolera" if width == 375 else "Quitar una unidad de Bandolera"
    button(remove).press("Enter")
    expect(page.get_by_text("Tu bolsa está vacía.")).to_be_visible()
    if not close.evaluate("e => document.activeElement === e"):
        issues.append("lost focus after deletion")
    press("Tab")
    if not close.evaluate("e => document.activeElement === e"):
        issues.append("Tab escaped empty cart")
    press("Escape")
    expect(cart).to_have_count(0)
    expect(opener).to_be_focused()
    print(width, issues or "OK")
    page.close()
    return issues


with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM"))
    failures = [audit(browser, width) for width in (375, 1280)]
    browser.close()
    assert not any(failures), failures
