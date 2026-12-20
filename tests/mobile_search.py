"""Run against the local Vite preview as described in tests/keyboard.py."""
from playwright.sync_api import sync_playwright, expect
import os

base = 'http://127.0.0.1:4173/coleccion'
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM'))
    page = browser.new_page(viewport={'width': 320, 'height': 568}, is_mobile=True,
                            has_touch=True, reduced_motion='reduce')
    page.set_default_timeout(5000)
    page.goto(base + '/bandolera-nala', wait_until='domcontentloaded')
    add = page.get_by_role('button', name='Agregar a la bolsa').first
    add.wait_for()
    add.click()
    opener = page.get_by_role('button', name='Abrir bolsa (1 pieza)')
    expect(opener).to_be_visible()
    page.reload(wait_until='domcontentloaded')
    opener.click()
    expect(page.get_by_role('dialog').get_by_text('Bandolera Nala')).to_be_visible()
    page.keyboard.press('Escape')
    expect(page.get_by_role('dialog')).to_have_count(0)
    page.locator('a[href="/coleccion#catalogo"]').first.click()
    expect(page.locator('#coleccion article')).to_have_count(7)
    category = base + '?categoria=Bandoleras#catalogo'
    page.goto(category, wait_until='domcontentloaded')
    expect(page.locator('#coleccion article')).to_have_count(2)
    page.locator('article a[href$="bandolera-nala"]').first.click()
    page.wait_for_url('**/bandolera-nala')
    page.go_back()
    expect(page).to_have_url(category)
    expect(page.locator('#coleccion article')).to_have_count(2)
    page.get_by_role('button', name='Buscar carteras').click()
    field = page.get_by_role('searchbox')
    expect(field).to_be_focused()
    dialog = page.get_by_role('dialog')
    results = dialog.locator('button:has(img)')
    expect(results).to_have_count(7)
    for name in ('Bandolera Nala', 'Portacelular Mare XL Natural'):
        label = dialog.get_by_text(name, exact=True)
        assert label.evaluate('e => e.scrollWidth <= e.clientWidth')
    for query in ('', '   '):
        field.fill(query)
        field.press('Enter')
        expect(field).to_be_focused()
        expect(page).to_have_url(category)
    for query in ('VISÓN', 'vison', 'viso\u0301n'):
        field.fill(query)
        expect(results).to_have_count(1)
        expect(results).to_contain_text('Bandolera Tuner')
    field.fill('x' * 70)
    expect(results).to_have_count(0)
    message = dialog.get_by_role('status')
    expect(message).to_be_visible()
    assert message.evaluate('e => e.scrollWidth <= e.clientWidth')
    dialog.get_by_role('button', name='Ver todas las piezas').click()
    expect(field).to_be_focused()
    expect(field).to_have_value('')
    expect(results).to_have_count(7)
    field.fill('vison')
    field.press('Enter')
    page.wait_for_url('**/bandolera-tuner')
    browser.close()
    print('320 × 568 reduced motion OK')
