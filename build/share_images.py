# Renders every screen to share/NN.jpg (1080x1920) for Instagram stories.
# Needs: pip install playwright && playwright install chromium
# Run after build.py: python3 build/share_images.py
import pathlib
from playwright.sync_api import sync_playwright
ROOT=pathlib.Path(__file__).resolve().parent.parent
(ROOT/'share').mkdir(exist_ok=True)
with sync_playwright() as p:
    b=p.chromium.launch()
    pg=b.new_page(viewport={'width':540,'height':960},device_scale_factor=2)
    pg.goto((ROOT/'index.html').as_uri()); pg.wait_for_timeout(1500)
    pg.evaluate("paused=true;stage.classList.add('capture')")
    for i in range(pg.locator('section').count()):
        pg.evaluate(f'go({i})'); pg.wait_for_timeout(1300)
        pg.screenshot(path=ROOT/'share'/f'{i+1:02d}.jpg',type='jpeg',quality=86)
    b.close()
