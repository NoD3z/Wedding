"""Run from the repository root with Python Playwright and Chromium."""
import os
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
    saved = []
    def admin(route):
        request = route.request
        if request.headers["x-party-code"] != "test-admin":
            return route.fulfill(status=401,json={})
        if request.headers["content-type"] == "image/jpeg":
            assert request.post_data_buffer.startswith(b"\xff\xd8")
            return route.fulfill(json={"path":"party/portraits/test.jpg"})
        if request.post_data_json["action"] == "load":
            return route.fulfill(json=[{"group":"maids"}])
        saved.extend(request.post_data_json["rows"])
        route.fulfill(json={})

    page.route("**/.netlify/functions/party", admin)
    page.goto(root + "dist/admin/")
    page.fill("#password","test-admin")
    page.click("#login button")
    page.locator("#maids input[type=file]").set_input_files("assets/party/bridesmaid-1.jpg")
    page.locator("#maids input[maxlength]").first.fill("Example A")
    page.click("#addMen")
    page.locator("#men input[maxlength]").first.fill("Example B")
    page.click("#publish")
    page.get_by_text("Published.",exact=False).wait_for()
    assert saved[0]["path"] == "party/portraits/test.jpg"
    assert saved[1]["group"] == "men"
    page.goto(root + "dist/?edit=photos")
    assert not page.locator("#editor").is_visible()
    page.route("**/.netlify/functions/invitation", lambda route: route.fulfill(status=401, json={}))
    page.fill("#code", "wrong")
    page.click("#entry button")
    page.get_by_text("Incorrect password.", exact=False).wait_for()
    urls = {"assets/" + str(path.relative_to("assets")): root + str(path)
            for folder in ("photos", "party", "audio")
            for path in Path("assets", folder).iterdir()}
    saved[0]["src"] = root + "assets/party/bridesmaid-1.jpg"
    urls["party"] = saved
    page.route("**/.netlify/functions/invitation", lambda route: route.fulfill(json=urls))
    page.fill("#code", "example-only-test")
    page.click("#entry button")
    page.wait_for_selector("#gate", state="hidden")
    page.wait_for_function("document.querySelector('#first').naturalWidth > 1")
    assert page.evaluate("document.querySelector('audio').src").endswith("golibe-live.mp3")
    assert not page.locator("#editLink").is_visible()
    assert not any(Path("dist/assets", folder).exists() for folder in ("photos","party","audio"))
    page.evaluate("go(7)")
    page.get_by_text("Example A", exact=True).wait_for()
    page.get_by_text("Example B", exact=True).wait_for()
    check(page, root)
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
