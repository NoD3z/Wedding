"""Run from the repository root with Python Playwright and Chromium."""
import os
import json
import subprocess
import shutil
import tempfile
import threading
import zipfile
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from playwright.sync_api import sync_playwright


def check(page, url):
    page.goto(url)
    page.locator("#code").fill("0000")
    assert "Incorrect" in page.locator("#message").inner_text()
    page.locator("#code").fill("2018")
    page.wait_for_selector("main:not([hidden])")
    page.wait_for_function("document.querySelector('#first').naturalWidth > 0")


with ThreadingHTTPServer(("127.0.0.1", 0), SimpleHTTPRequestHandler) as server, \
        tempfile.TemporaryDirectory() as tmp, sync_playwright() as pw:
    threading.Thread(target=server.serve_forever, daemon=True).start()
    root = f"http://127.0.0.1:{server.server_port}/"
    browser = pw.chromium.launch(executable_path=shutil.which(os.environ.get("PLAYWRIGHT_BROWSER", "chromium")))
    page = browser.new_page(reduced_motion="reduce")
    page.set_default_timeout(10000)
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    # Exercise the actual publish directory without using production credentials.
    original = json.loads(subprocess.check_output(["node", "-e",
        "console.log(JSON.stringify(require('./js/defaults').initialContent([{group:'maids',path:'',name:'',role:''}])))"]))
    urls = {str(path.relative_to("assets")): root + str(path)
            for folder in ("photos", "party", "audio")
            for path in Path("assets", folder).iterdir()}
    state = dict(content=original, revision=0, urls=urls, history=[])
    def admin(route):
        request = route.request
        if request.headers["x-party-code"] != "test-admin":
            return route.fulfill(status=401,json={})
        if request.headers["content-type"] == "image/jpeg":
            assert request.post_data_buffer.startswith(b"\xff\xd8")
            return route.fulfill(json={"path":"party/bridesmaid-1.jpg"})
        body = request.post_data_json
        if body["action"] in ("draft","publish"):
            state.update(content=body["content"],revision=state["revision"]+1)
        route.fulfill(json=state)

    page.route("**/.netlify/functions/party", admin)
    page.goto(root + "dist/admin/")
    page.fill("#password","test-admin")
    page.click("#login button")
    def section(title):
        page.locator("nav").get_by_text(title,exact=True).click()
    section("Wedding party")
    page.locator("#maids input[type=file]").set_input_files("assets/party/bridesmaid-1.jpg")
    page.wait_for_selector("#maids img")
    page.locator("#maids input:not([type=file])").first.fill("Example A")
    page.click("#addMen")
    page.locator("#men input:not([type=file])").first.fill("Example B")
    section("Our story")
    page.locator(".tools").first.get_by_text("↓").click()
    section("Gallery")
    page.get_by_text("Add photo",exact=True).click()
    page.locator("#fields input[type=file]").set_input_files("assets/party/bridesmaid-2.jpg")
    page.wait_for_selector("#fields img")
    page.click("#preview")
    page.frame_locator("iframe").locator("#ribbon:not([hidden])").wait_for()
    page.click("#close")
    section("Travel")
    page.get_by_label("Transport information").fill("Coach leaves at seven")
    page.click("#preview")
    page.frame_locator("iframe").get_by_text("Coach leaves at seven",exact=True).wait_for()
    page.click("#close")
    page.click("#draft")
    page.get_by_text("Draft saved.",exact=False).wait_for()
    assert state["content"]["items"][0]["year"]=="2020"
    assert state["content"]["travel"]=="Coach leaves at seven"
    page.set_viewport_size({"width":375,"height":812})
    for name in ("Homepage","Gallery","Wedding details","Accommodation","Ákwà Òtù","Recommendations","RSVP","FAQs","Music","Settings","Version history"):
        section(name)
        assert page.locator("#heading").inner_text()==name
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"), name
    page.set_viewport_size({"width":1280,"height":800})
    section("Ákwà Òtù")
    for i in range(2):
        page.get_by_label("Ankoo order URL").nth(i).fill(f"https://ankoo.example/{i}")
        page.get_by_text("Add fabric photo",exact=True).nth(i).click()
        photo=page.locator("#fields input[type=file]").nth(i)
        photo.set_input_files("assets/party/bridesmaid-1.jpg")
        preview=page.locator("#fields img").nth(i)
        preview.wait_for()
        old=preview.get_attribute("src")
        photo.set_input_files("assets/party/bridesmaid-2.jpg")
        page.wait_for_function("([i,old])=>document.querySelectorAll('#fields img')[i].src!==old",arg=[i,old])
    page.once("dialog",lambda d:d.accept())
    page.get_by_text("Remove",exact=True).nth(1).click()
    section("RSVP")
    page.get_by_label("Zola RSVP URL").fill("https://www.zola.com/wedding/test/rsvp")
    page.click("#publish")
    page.get_by_text("Published.",exact=False).wait_for()
    saved=state["content"]["partyRows"]
    assert saved[0]["path"] == "party/bridesmaid-1.jpg"
    assert saved[1]["group"] == "men"
    page.goto(root + "dist/?edit=photos")
    assert not page.locator("#editor").is_visible()
    page.route("**/.netlify/functions/invitation", lambda route: route.fulfill(status=401,json={}))
    page.fill("#code", "wrong")
    page.press("#code","Enter")
    page.get_by_text("Incorrect password.", exact=False).wait_for()
    urls = dict(content=state["content"],urls=urls)
    page.route("**/.netlify/functions/invitation", lambda route: route.fulfill(json=urls))
    page.locator("#code").press_sequentially("example-only-test", delay=35)
    page.wait_for_selector("#gate.opening",state="attached")
    page.wait_for_selector("#gate", state="hidden")
    page.wait_for_function("document.querySelector('#first').naturalWidth > 1")
    assert page.evaluate("document.querySelector('audio').src").endswith("golibe-live.mp3")
    assert not page.locator("#editLink").is_visible()
    assert not any(Path("dist/assets", folder).exists() for folder in ("photos","party","audio"))
    for tab in range(1,9):
        page.evaluate("tab=>go(tab)",tab)
        assert page.locator("#inside .pageheading").inner_text()
    page.evaluate("go(7)")
    page.get_by_text("Example A", exact=True).wait_for()
    page.get_by_text("Example B", exact=True).wait_for()
    page.wait_for_function("music.loop && !music.paused && music.currentTime>0")
    start=page.evaluate("music.currentTime")
    page.set_viewport_size({"width":375,"height":812})
    page.click("#menu")
    page.locator("#tabs button").nth(3).click()
    assert page.locator(".fabric img").count()==1
    for i in range(2):
        assert page.locator(".fabric a").nth(i).get_attribute("href")==f"https://ankoo.example/{i}"
    assert page.evaluate("!music.paused && music.currentTime")>=start
    page.evaluate("go(0); window.open=url=>window.destination=url")
    for selector in ("#respond","#tabs button:nth-child(2)"):
        if "tabs" in selector: page.click("#menu")
        page.click(selector)
        assert page.evaluate("window.destination") == state["content"]["rsvp"]
        page.evaluate("window.destination=null")
    page.context.grant_permissions(["clipboard-write","clipboard-read"])
    page.emulate_media(reduced_motion="no-preference")
    page.goto(root+"dist/")
    page.evaluate("""() => {
        const audio=document.querySelector('audio');
        audio.play=()=>{delete audio.play; return Promise.reject(new Error('blocked'))}
        return navigator.clipboard.writeText('example-only-test')
    }""")
    page.press("#code","Control+v")
    page.wait_for_selector("#gate.opening",state="attached")
    page.wait_for_selector("#gate",state="hidden")
    assert page.evaluate("music.paused")
    page.click("#menu")
    page.wait_for_function("!music.paused && music.currentTime>0")
    page.emulate_media(reduced_motion="reduce")
    page.goto(root+"dist/")
    page.fill("#code", "example-only-test")
    page.press("#code","Enter")
    page.wait_for_selector("#gate",state="hidden")
    page.click("#day")
    assert page.locator("#tabs button[aria-current]").inner_text()=="Event"
    check(page, root)
    assert page.locator("#respond").inner_text()=="RSVP"
    assert page.locator("#rsvpStatus").inner_text()=="RSVP link coming soon"
    assert page.locator("#ceremony").inner_text()=="Ịgba Nkwụ Nwanyị"
    for width in (375,390):
        page.set_viewport_size({"width":width,"height":812})
        page.evaluate("document.fonts.ready")
        page.evaluate("document.querySelector('#invite').scrollIntoView({behavior:'instant'})")
        card=page.locator("#invite").bounding_box()
        assert card["y"]>=page.locator("header").bounding_box()["height"]
        assert card["y"]+card["height"]<=812
        assert abs(card["height"]-width*1.4)<4
        assert page.locator("#day").bounding_box()["y"]==page.locator("#respond").bounding_box()["y"]
        assert page.evaluate("""[...document.querySelector('#weddingNames').childNodes]
          .filter(node=>node.nodeType===3).every(node=>{
            const range=document.createRange();range.selectNodeContents(node);
            return range.getClientRects().length===1;
          })""")
    page.evaluate("go(3)")
    assert page.get_by_text("Ordering link coming soon",exact=True).count()==2
    page.goto(root + "music-test.html?edit=photos")
    page.wait_for_selector("#editor[open]")
    assert page.evaluate("""async () => {
        const file = await (await fetch("assets/photos/photo-0.webp")).blob();
        const image = new Image();
        image.src = await preparePhoto(file, 64);
        await image.decode();
        return image.src.startsWith("data:image/jpeg;base64,") &&
            Math.max(image.width, image.height) === 64;
    }""")
    page.evaluate("""() => {
        data.men = [{name:'Test',src:'assets/party/bridesmaid-1.jpg'}];
        data.reel = [{caption:'Test',src:'assets/party/bridesmaid-2.jpg'}];
    }""")
    for action in ("backup", "publishZip", "export"):
        with page.expect_download() as result:
            page.evaluate("id => document.getElementById(id).click()", action)
        result.value.save_as(Path(tmp) / action)
    page.evaluate("text => validateBackup(JSON.parse(text)) && true",
                  (Path(tmp) / "backup").read_text())
    with zipfile.ZipFile(Path(tmp) / "publishZip") as archive:
        assert archive.testzip() is None
        assert {"index.html", "men-0.jpg", "reel-0.jpg"} <= set(archive.namelist())
        assert b"script data-app src=" not in archive.read("index.html")
    offline = Path(tmp) / "guest.html"
    (Path(tmp) / "export").rename(offline)
    page.context.set_offline(True)
    page.route(root + "guest.html", lambda route: route.fulfill(path=offline))
    check(page, root + "guest.html")
    assert page.evaluate("""['men','reel','maids','items'].every(
        key => data[key][0].src.startsWith('data:image/'))""")
    assert not errors, errors
    browser.close()
    server.shutdown()
