import json
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit


class Page(HTMLParser):
    def __init__(self):
        super().__init__()
        self.ids = []
        self.links = []
        self.headings = 0
        self.images = []

    def handle_starttag(self, tag, raw_attrs):
        attrs = dict(raw_attrs)
        if "id" in attrs:
            self.ids.append(attrs["id"])
        if tag in ("a", "link") and "href" in attrs:
            self.links.append(attrs["href"])
        if tag == "img":
            self.images.append(attrs)
        if tag == "h1":
            self.headings += 1


root = Path(__file__).resolve().parents[1]
public = root / json.loads((root / "vercel.json").read_text())["outputDirectory"]
page = Page()
page.feed((public / "index.html").read_text())
assert page.headings == 1
assert len(page.ids) == len(set(page.ids))
assert {"main", "projects", "about", "contact", "homeos-case-study", "clipper-case-study"} <= set(page.ids)
for link in page.links:
    url = urlsplit(link)
    if link.startswith("#"):
        assert url.fragment in page.ids, link
    elif link.startswith("/") and link != "/":
        assert (public / url.path.lstrip("/")).is_file(), link
    elif url.netloc:
        assert url.scheme == "https" and url.netloc == "github.com", link
    else:
        assert link == "/" or url.scheme == "data", link
for img in page.images:
    assert img.get("alt")
    assert img.get("src", "").startswith("/images/")
    assert (public / img["src"].lstrip("/")).is_file()
    assert int(img["width"]) > 0 and int(img["height"]) > 0
assert len(page.images) == 2
assert len({link for link in page.links if link.startswith("https://github.com/Aarish-khatib/")}) >= 5
print("Portfolio structure, navigation, styles, and public contact links passed.")
