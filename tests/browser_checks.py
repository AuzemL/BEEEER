"""Contrôles navigateur. Chrome doit être disponible."""

import os
from pathlib import Path
from urllib.parse import urljoin

from playwright.sync_api import sync_playwright

BASE = os.environ.get('BASE_URL', 'http://127.0.0.1:8000/').rstrip('/') + '/'
OUT = Path('output/browser-qa')
OUT.mkdir(parents=True, exist_ok=True)
PAGES = [
    'index.html',
    'produits.html',
    'service.html',
    'commandes.html',
    'contact.html',
    'FAQ.html',
    'Avis.html',
    'compte.html',
    'mentions.html',
]

with sync_playwright() as playwright:
    browser = playwright.chromium.launch(channel='chrome', args=['--no-sandbox'])
    context = browser.new_context()
    context.add_init_script("sessionStorage.setItem('age_verified','true')")
    page = context.new_page()
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))

    for width in (390, 768, 1440):
        page.set_viewport_size({'width': width, 'height': 1000})
        for name in PAGES:
            response = page.goto(urljoin(BASE, name), wait_until='networkidle')
            assert response and response.ok, name
            assert page.locator('h1').count() == 1, name
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth + 1'), (
                f'débordement : {name} à {width}px'
            )
            page.evaluate('window.scrollTo(0, document.body.scrollHeight)')
            page.wait_for_function(
                '() => [...document.images].every((img) => img.complete && img.naturalWidth > 0)'
            )
            page.evaluate('window.scrollTo(0, 0)')
            page.screenshot(path=str(OUT / f'{width}-{name}.png'), full_page=False)

    page.set_viewport_size({'width': 1440, 'height': 1000})
    page.goto(BASE)
    assert page.locator('button.menu-toggle').is_hidden()
    assert 'vendredi' in page.locator('#next-tasting').inner_text().lower()
    page.goto(urljoin(BASE, 'produits.html'))
    page.locator('#citrik a').click()
    assert page.locator('#request').input_value() == 'Citri’K'
    page.goto(urljoin(BASE, 'service.html'))
    page.locator('#tireuses a.button').click()
    assert page.locator('#request').input_value() == 'Une location de tireuse'
    page.goto(urljoin(BASE, 'FAQ.html'))
    page.locator('summary').first.click()
    assert page.locator('details').first.get_attribute('open') is not None

    page.set_viewport_size({'width': 390, 'height': 844})
    page.goto(BASE)
    page.locator('button.menu-toggle').click()
    assert page.locator('#navigation').is_visible()
    page.keyboard.press('Escape')
    assert page.locator('#navigation').is_hidden()

    page.emulate_media(reduced_motion='reduce')
    page.set_viewport_size({'width': 1440, 'height': 1000})
    page.goto(BASE)
    assert page.locator('h1').is_visible()

    fresh = browser.new_context()
    gate = fresh.new_page()
    gate.goto(BASE)
    assert gate.locator('dialog[open]').is_visible()
    gate.locator('dialog button').click()
    gate.goto(urljoin(BASE, 'index.html'))
    assert gate.locator('dialog[open]').count() == 0
    fresh.close()

    assert not errors, errors
    browser.close()
    print('PASS : contrôles Chromium. Les captures restent à relire.')
