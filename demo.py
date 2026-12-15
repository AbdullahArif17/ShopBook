"""Run with playwright, Chrome and FFmpeg installed. Only uses temporary browser profiles."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import subprocess
root=Path(__file__).parent
out=root/'portfolio'
out.mkdir(exist_ok=True)
url=(root/'app/src/main/assets/index.html').resolve().as_uri()
with sync_playwright() as engine:
    browser=engine.chromium.launch(channel='chrome')
    page=browser.new_page(viewport={'width':390,'height':844})
    page.set_default_timeout(2500)
    errors=[]
    page.on('pageerror',lambda e: errors.append(e))
    page.goto(url)
    def click(action):
        page.locator('[data-a="'+action+'"]').first.click()
    def fill(key,value):
        page.locator('[name="'+key+'"]').fill(value)
    def save():
        page.locator('form button.primary').click()
    click('add')
    for key,val in [('name','Tea'),('qty','6'),('cost','10.25'),('price','19.75')]:
        fill(key,val)
    save()
    click('sale')
    fill('qty','2')
    assert '39.5' in page.inner_text('#summary')
    assert page.locator('#credit').is_hidden()
    page.select_option('[name=mode]','credit')
    fill('person','Ali')
    fill('paid','10')
    save()
    page.reload()
    assert page.locator('.hero strong').inner_text()=='Rs 39.5'
    assert page.locator('.stats b').all_inner_texts()==['Rs 19','Rs 29.5']
    click('pay')
    fill('paid','9.50')
    save()
    assert page.locator('.stats b').all_inner_texts()==['Rs 19','Rs 20']
    click('page1')
    assert '4 left' in page.inner_text('main')
    click('item0')
    fill('cost','15')
    save()
    click('page0')
    assert page.locator('.stats b').first.inner_text()=='Rs 19'
    page.click('#lang')
    assert page.locator('html').get_attribute('dir')=='rtl'
    page.close()
    ctx=browser.new_context(viewport={'width':390,'height':844},record_video_dir=str(out),record_video_size={'width':390,'height':844})
    page=ctx.new_page()
    page.on('pageerror',lambda e: errors.append(e))
    page.set_default_timeout(3000)
    page.goto(url)
    click('demo')
    def shot(name):
        page.wait_for_timeout(1600)
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
        page.screenshot(path=str(out/(name+'.png')))
    shot('overview')
    click('sale')
    fill('qty','2')
    page.select_option('[name=mode]','credit')
    fill('person','Ali Khan')
    fill('paid','260')
    shot('sale')
    save()
    page.wait_for_timeout(1400)
    click('page2')
    click('person0')
    shot('khata')
    click('pay0')
    fill('paid','500')
    page.wait_for_timeout(1400)
    save()
    page.wait_for_timeout(1700)
    click('page3')
    click('entry5')
    shot('receipt')
    page.pdf(path=str(out/'receipt.pdf'))
    click('close')
    click('page0')
    page.click('#lang')
    shot('urdu')
    video=page.video
    ctx.close()
    subprocess.run(['ffmpeg','-loglevel','error','-y','-i',str(video.path()),'-c:v','libx264','-pix_fmt','yuv420p','-movflags','+faststart',str(out/'demo.mp4')],check=True)
    video.delete()
    browser.close()
    assert not errors,errors
print('Passed')

