"""Rebuild the modern Luffy catalog from Bandai's public card-finder listings.

Requires requests and lxml. Run from the repository root with a fresh cache,
e.g. python3 scripts/import-luffy-modern.py --cache /tmp/bandai-refresh.
Only public catalog facts and links are stored in the project.
"""
import argparse
import concurrent.futures
from datetime import date, datetime
from hashlib import sha1
import json
from pathlib import Path
import re
import time
import unicodedata
from urllib.parse import parse_qs, quote, urlencode, urljoin, urlsplit

from lxml import html
import requests

REGIONS = {
    "jp": ("www", "ルフィ", "Japanese"),
    "en": ("en", "Luffy", "English"),
    "fr": ("fr", "Luffy", "French"),
}
CN_API = "https://webadmin.windoent.com/front/op-public/cardList/cardlist/"
KR_LIST = "https://onepiece-cardgame.kr/cardlist.do"
TYPES = {
    "LEADER": "Leader", "CHARACTER": "Character", "EVENT": "Event",
    "PERSONNAGE": "Character", "ÉVÉNEMENTS": "Event",
    "캐릭터": "Character", "리더": "Leader", "이벤트": "Event",
    "角色": "Character", "领袖": "Leader", "事件": "Event", "漫画": "Manga",
}
COLORS = {
    "赤": "Red", "緑": "Green", "黒": "Black", "黄": "Yellow", "紫": "Purple", "青": "Blue",
    "Rouge": "Red", "Vert": "Green", "Noir": "Black", "Jaune": "Yellow", "Violet": "Purple", "Bleu": "Blue",
    "적색": "Red", "녹색": "Green", "흑색": "Black", "황색": "Yellow", "자색": "Purple", "청색": "Blue",
    "红": "Red", "绿": "Green", "黑": "Black", "黄": "Yellow", "紫": "Purple", "蓝": "Blue",
}
MONTHS_FR = "janvier février mars avril mai juin juillet août septembre octobre novembre décembre".split()
DATE_LABELS = {"発売日", "Release Date", "Release date", "Date de sortie", "Date de Sortie", "발매일"}


def clean(s):
    return " ".join(str(s or "").replace("\u200b", "").split())


def fetch(url, path, params=None):
    if path.exists():
        return path.read_bytes()
    path.parent.mkdir(parents=True, exist_ok=True)
    for attempt in range(3):
        try:
            response = requests.get(url, params=params, timeout=25)
            response.raise_for_status()
            path.write_bytes(response.content)
            return response.content
        except requests.RequestException:
            if attempt == 2:
                raise
            time.sleep(2 ** attempt)


def doc(data):
    return html.fromstring(data.decode("utf-8"))


def is_named(name):
    # Japanese ダブルフィンガー spells Doublefinger; the middle syllables
    # accidentally match the search for ルフィ. Effects can match too.
    return ("luffy" in name.lower() or "루피" in name or "路飞" in name or
            ("ルフィ" in name and "ダブルフィンガー" not in name))


def byclass(node, cls):
    return clean(node.xpath(f'string(.//*[@class="{cls}"])'))


def after_label(node, cls):
    return clean(node.xpath(f'string(.//*[@class="{cls}"]/h3/following-sibling::text()[1])'))


def printing_id(region, key):
    safe = re.sub(r"[^a-z0-9-]+", "-", key.lower()).strip("-")
    return f"op-{region}-{safe}"


def number_of(key):
    # Retain the official printed number, stripping only catalog image suffixes.
    m = re.match(r"^(?:[A-Z]+\d*|P)-\d+", key.upper())
    return m.group(0) if m else key


def base_record(region, key, name, product, number, language, kind, promo, source, scan):
    category = TYPES[kind]
    return {
        "id": printing_id(region, key), "name": clean(name), "series": "ONE PIECE CARD GAME",
        "set": clean(product), "number": number, "language": language, "year": None,
        "era": "Modern Card Game", "kind": "Promo " + category.lower() if promo else category,
        "source": source, "scan": scan, "variant": key,
    }


def stats(row, rarity, cost, power, color, counter=None, block=None, traits=None):
    data = [f"Rarity {rarity}"] if rarity else []
    category = row["kind"].lower()
    if cost and cost != "-":
        data.append(("Life " if "leader" in category else "Cost ") + str(cost))
    if power and power != "-":
        data.append(f"Power {power}")
    if counter and counter not in ("-", "0"):
        data.append(f"Counter {counter}")
    if color:
        data.append(" / ".join(COLORS.get(clean(c), clean(c)) for c in re.split("[/,、，]", color)))
    if block and block != "-":
        data.append(f"Block {block}")
    row["stats"] = " · ".join(data)
    if traits and traits != "-":
        row["detail"] = f"Printed traits: {traits}."


def collect_html(region, cache):
    host, term, language = REGIONS[region]
    base = f"https://{host}.onepiece-cardgame.com/cardlist/"
    listing = doc(fetch(base, cache / f"list-{region}.html", {"search": "true", "freewords": term}))
    rows = {}
    products = {}
    for node in listing.xpath('//dl[@class="modalCol"]'):
        name = byclass(node, "cardName")
        if not is_named(name):
            continue
        key = node.get("id")
        number, rarity, kind = [clean(i.text_content()) for i in node.xpath('.//*[@class="infoCol"]/span')]
        product = after_label(node, "getInfo")
        scan = urljoin(base, node.xpath('.//*[@class="frontCol"]//img/@data-src')[0]).split("?")[0]
        links = node.xpath('.//*[@class="getInfo"]//a/@href')
        promo = number.startswith("P-") or any("901" in link for link in links if "series=" in link)
        source = base + "?" + urlencode({"search": "true", "freewords": number}) + "#" + quote(key)
        row = base_record(region, key, name, product, number, language, kind, promo, source, scan)
        stats(row, rarity, after_label(node, "cost"), after_label(node, "power"), after_label(node, "color"),
              after_label(node, "counter"), after_label(node, "block"), after_label(node, "feature"))
        product_urls = [urljoin(base, link) for link in links if link.startswith("/products/")]
        if product_urls:
            row["sources"] = product_urls
            products[key] = product_urls[0]
        if key in rows:
            # An image can be listed twice with different distribution labels.
            assert rows[key]["scan"] == scan and rows[key]["number"] == number
            if product != rows[key]["set"]:
                rows[key]["set"] += " / " + product
        else:
            rows[key] = row
    if not rows:
        raise ValueError(f"Empty Bandai catalog: {region}")
    return rows, products


def release_date(url, cache):
    try:
        node = doc(fetch(url, cache / "dates" / sha1(url.encode()).hexdigest()))
    except requests.RequestException:
        return None
    for tag in node.xpath('//dt|//h3|//h4|//th|//span[not(*)]|//div[@class="label"]'):
        if clean(tag.text_content()) not in DATE_LABELS or tag.getnext() is None:
            continue
        text = clean(tag.getnext().text_content())
        jp = re.search(r"(20\d\d)[.年/-](\d{1,2})[.月/-](\d{1,2})", text)
        if jp:
            return date(*map(int, jp.groups())).isoformat()
        en = re.search(r"[A-Z][a-z]+ \d{1,2}, 20\d\d", text, re.I)
        if en:
            try:
                return datetime.strptime(en.group(0), "%B %d, %Y").date().isoformat()
            except ValueError:
                pass
        fr = re.search(r"(\d{1,2})(?:er)? (\w+) (20\d\d)", text.lower())
        if fr and fr.group(2) in MONTHS_FR:
            return date(int(fr.group(3)), MONTHS_FR.index(fr.group(2)) + 1, int(fr.group(1))).isoformat()
    return None


def collect_korea(cache):
    def page(index):
        return doc(fetch(KR_LIST, cache / "kr" / f"page-{index}.html",
                         {"series": "all", "freewords": "루피", "page": index, "size": 20}))
    first = page(0)
    last = first.xpath('//a[@class="pagi_last"]/@href')
    total = int(parse_qs(urlsplit(last[0]).query)["page"][0]) if last else 0
    rows = []
    with concurrent.futures.ThreadPoolExecutor(3) as workers:
        for tree in workers.map(page, range(total + 1)):
            for tag in tree.xpath('//*[@class="cardName"]'):
                name = clean(tag.text_content())
                if not is_named(name):
                    continue
                node = tag.getparent()
                key = byclass(node, "cardNumber")
                number = number_of(key)
                scan = urljoin(KR_LIST, node.xpath('.//img[@class="image"]/@src')[0])
                source = KR_LIST + "?" + urlencode({"series": "all", "freewords": number})
                row = base_record("kr", key, name, byclass(node, "cardGet"), number, "Korean",
                                  byclass(node, "cardType"), number.startswith("P-") or any(word in byclass(node, "cardGet") for word in ("대회", "프로모션", "챔피언십", "대항전")), source, scan)
                stats(row, byclass(node, "rarity"), byclass(node, "life"), byclass(node, "power"),
                      byclass(node, "cardColor"), byclass(node, "cardCounter"), byclass(node, "blockNumber"),
                      byclass(node, "cardPoint"))
                rows.append(row)
    # Different official scan assets can carry exactly the same displayed ID.
    merged = {}
    for row in rows:
        key = row["id"]
        if key in merged and row["scan"] != merged[key]["scan"]:
            key += "-" + sha1(row["scan"].encode()).hexdigest()[:8]
            row["id"] = key
        merged[key] = row
    return list(merged.values())


def korean_product_dates(rows, cache):
    index = "https://onepiece-cardgame.kr/products.do"
    def archive(page):
        return doc(fetch(index, cache / "kr" / f"products-{page}.html", {"page": page, "size": 12}))
    start = archive(0)
    last = start.xpath('//a[@class="pagi_last"]/@href')
    end = int(parse_qs(urlsplit(last[0]).query)["page"][0]) if last else 0
    urls = {}
    with concurrent.futures.ThreadPoolExecutor(3) as pool:
        for listing in pool.map(archive, range(end + 1)):
            for anchor in listing.xpath('//a[contains(@href,"products/view.do")]'):
                codes = re.findall(r"\[((?:OP|ST|EB|PRB)K?-\d+)\]", anchor.text_content())
                for code in codes:
                    urls[code] = urljoin(index, anchor.get("href"))
        by_code = {code: (url, stamp) for (code, url), stamp in
                   zip(urls.items(), pool.map(lambda u: release_date(u, cache), urls.values())) if stamp}
    for row in rows:
        match = re.search(r"\[((?:OP|ST|EB|PRB)K?-\d+)\]", row["set"])
        if match and match[1] in by_code:
            url, stamp = by_code[match[1]]
            row.update(sources=[url], date=stamp, year=int(stamp[:4]))


def china_product_dates(rows, cache):
    base = "https://webadmin.windoent.com/front/op-public/products/productsinfo/webList"
    def label(s):
        text = unicodedata.normalize("NFKC", clean(s)).lower()
        return re.sub(r"[\s·]", "", text)
    products = {}
    for group in (1, 2, 3):
        file = fetch(base, cache / "cn" / f"products-{group}.json", {"type": group})
        for product in json.loads(file)["list"]:
            if not product.get("saleTime"):
                continue
            for key in [product.get("name"), product.get("cardOfferType")]:
                if key:
                    products.setdefault(label(key), []).append(product)
    for row in rows:
        key = label(row["set"])
        bare = re.sub(r"【[^】]+】|\[[^\]]+\]", "", key)
        matches = products.get(key) or products.get(bare) or []
        if len({m["id"] for m in matches}) != 1:
            continue
        product = matches[0]
        route = "detail" if product.get("newDetail") else "newDetail"
        product_url = f"https://www.onepiece-cardgame.cn/products/{route}?id={product['id']}&type={product['type']}"
        row["sources"].append(product_url)
        row["year"] = int(product["saleTime"][:4])
        # The distributor's historical product detail pages may show month only.
        # Only preserve a precise date when its date and scheduled release agree
        # with the published product index. Never use the card database timestamp.
        if product.get("saleTime", "").endswith("00:00:00"):
            row["date"] = product["saleTime"][:10]


def collect_china(cache):
    def page(index):
        data = fetch(CN_API + "weblist", cache / "cn" / f"page-{index}.json",
                     {"cardName": "路飞", "page": index, "limit": 20})
        return json.loads(data)["page"]
    def detail(entry):
        key = str(entry["id"])
        data = fetch(CN_API + "webInfo/" + key, cache / "cn" / (key + ".json"))
        return json.loads(data)["info"]
    first = page(1)
    with concurrent.futures.ThreadPoolExecutor(4) as workers:
        entries = [entry for batch in workers.map(page, range(1, first["totalPage"] + 1)) for entry in batch["list"]]
        cards = list(workers.map(detail, entries))
    assert len(entries) == first["totalCount"]
    rows = []
    for card in cards:
        if not is_named(card["cardName"]):
            continue
        key = card["cardNumber"]
        number = number_of(key)
        source = "https://www.onepiece-cardgame.cn/cardlist?" + urlencode({"cardName": number})
        row = base_record("cn", key, card["cardName"], card["cardOfferType"], number, "Simplified Chinese",
                          card["cardType"], number.startswith("P-") or any(word in card["cardOfferType"] for word in ("纪念赛", "特典包", "优胜", "奖品", "锦标赛", "纪念活动", "巡回赛")), source, card["cardImg"])
        row["id"] += "-" + str(card["id"])
        row["variant"] = f"{key} · catalog {card['id']}"
        row["sources"] = [CN_API + "webInfo/" + str(card["id"])]
        stats(row, card.get("cardRarity"), card.get("cardLife"), card.get("cardPower"), card.get("cardColor"),
              card.get("cardAttack"), card.get("subscript"), card.get("cardFeatures"))
        rows.append(row)
    # Bandai's distributor has published duplicate rows with identical images,
    # distribution labels, printed numbers and stats. Preserve both citations.
    unique = {}
    for row in rows:
        same = (row["number"], row["name"], row["set"], row["scan"], row["stats"])
        if same in unique:
            unique[same]["sources"].extend(row["sources"])
        else:
            unique[same] = row
    return list(unique.values())


def english_launch_notes(rows):
    event = "https://en.onepiece-cardgame.com/events/2022/officialevents/super_pre-release.php"
    prizes = {
        "P-001_p1": ("Participation card", "card_07.png"),
        "P-001_p2": ("Champion card in silver foil", "card_06.png"),
    }
    for row in rows:
        if row["variant"] not in prizes:
            continue
        award, image = prizes[row["variant"]]
        row.update(date="2022-09-30", year=2022)
        row["note"] = f"{award} from Bandai’s English Super Pre-Release, held September 30 through October 6, 2022. Both prizes carry P-001."
        row["sources"] = [event, "https://en.onepiece-cardgame.com/images/events/2022/officialevents/super_pre-release/" + image]


def write_region(region, rows, target):
    if not rows or len(rows) != len({r["id"] for r in rows}):
        raise ValueError(f"Empty result or ambiguous IDs in {region}")
    for r in rows:
        if not r["set"] or not r["name"] or not r["scan"] or not r["source"]:
            raise ValueError(f"Incomplete publisher record {r['id']}")
    rows.sort(key=lambda r: (r["number"], r["variant"], r["id"]))
    outdated = set(target.glob(f"modern-{region}-*.json"))
    for i in range(0, len(rows), 70):
        file = target / f"modern-{region}-{i // 70 + 1:02}.json"
        file.write_text(json.dumps(rows[i:i + 70], ensure_ascii=False, indent=2) + "\n", encoding="utf8")
        outdated.discard(file)
    for file in outdated:
        file.unlink()
    print(region, len(rows), "catalog images", sum(bool(r.get("date")) for r in rows), "dated", flush=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--cache", type=Path, required=True)
    parser.add_argument("--target", type=Path, default=Path("data/luffy"))
    parser.add_argument("--regions", nargs="+", choices=[*REGIONS, "kr", "cn"], default=[*REGIONS, "kr", "cn"])
    args = parser.parse_args()
    args.target.mkdir(parents=True, exist_ok=True)
    for region in args.regions:
        if region in REGIONS:
            found, products = collect_html(region, args.cache)
            urls = sorted(set(products.values()))
            with concurrent.futures.ThreadPoolExecutor(4) as pool:
                dates = dict(zip(urls, pool.map(lambda u: release_date(u, args.cache), urls)))
            for key, url in products.items():
                if dates[url]:
                    found[key]["date"] = dates[url]
                    found[key]["year"] = int(dates[url][:4])
            rows = list(found.values())
        else:
            rows = collect_korea(args.cache) if region == "kr" else collect_china(args.cache)
        if region == "en":
            english_launch_notes(rows)
        if region == "kr":
            korean_product_dates(rows, args.cache)
        elif region == "cn":
            china_product_dates(rows, args.cache)
        write_region(region, rows, args.target)


if __name__ == "__main__":
    main()
