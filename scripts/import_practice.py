"""Append attributed practice metadata from local, reviewed public index snapshots."""
import argparse
from collections import Counter
from html import unescape
import json
from pathlib import Path
import re
import unicodedata

root = Path(__file__).resolve().parents[1]
data = root / "src/data"
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("directory", type=Path, help="Directory with cses.html, atcoder.json, pairs.json and cf.json")
parser.add_argument("--date", required=True, help="ISO acquisition date of new records")
args = parser.parse_args()
from datetime import date
date.fromisoformat(args.date)


def read(path):
    return json.loads(path.read_text(encoding="utf-8"))


def title_key(value):
    return " ".join(unicodedata.normalize("NFKC", value).casefold().split())


def cses():
    sections = re.split(r"<h2>([^<]+)</h2>", (args.directory / "cses.html").read_text())
    mapped = {"Introductory Problems": 1, "Sorting and Searching": 5, "Graph Algorithms": 17,
              "Tree Algorithms": 13, "Mathematics": 1, "Range Queries": 21, "Dynamic Programming": 19,
              "String Algorithms": 3, "Advanced Graph Problems": 17, "Bitwise Operations": 20,
              "Sliding Window Problems": 7}
    for group, section in zip(sections[1::2], sections[2::2]):
        if group == "Interactive Problems":
            continue
        for num, name in re.findall(r'href="/problemset/task/(\d+)">([^<]+)</a>', section):
            yield ["CSES", num, unescape(name), "https://cses.fi/problemset/task/" + num,
                   mapped.get(group, 22), "Hard" if group.startswith("Advanced") else "Medium", group, 0]


def atcoder():
    # A task can reappear in a training contest. Match its original contest separately.
    titles = {p["id"]: p["name"] for p in read(args.directory / "atcoder.json")}
    for entry in sorted(read(args.directory / "pairs.json"), key=lambda p: p["problem_id"]):
        num, contest = entry["problem_id"], entry["contest_id"]
        if not re.fullmatch(r"abc[2-4]\d\d_[a-f]", num) or num.split("_")[0] != contest:
            continue
        index = num[-1].upper()
        if entry["problem_index"] != index or not titles.get(num):
            continue
        level = "Easy" if index in "AB" else "Medium" if index in "CD" else "Hard"
        yield ["AtCoder", num, titles[num], f"https://atcoder.jp/contests/{contest}/tasks/{num}",
               22, level, "Beginner Contest " + index, 0]


def codeforces():
    api = read(args.directory / "cf.json")
    if api["status"] != "OK":
        raise ValueError("Codeforces API did not return OK")
    def key(p):
        return (p.get("contestId"), p["index"])
    counts = {key(p): p["solvedCount"] for p in api["result"]["problemStatistics"]}
    modules = {"math": 1, "number theory": 1, "matrices": 2, "strings": 3, "hashing": 4,
               "sortings": 5, "binary search": 6, "two pointers": 7, "divide and conquer": 8,
               "trees": 13, "graphs": 17, "dfs and similar": 17, "dsu": 17, "shortest paths": 17,
               "greedy": 18, "dp": 19, "bitmasks": 20, "data structures": 21}
    for p in sorted(api["result"]["problems"], key=lambda p: (-counts.get(key(p), 0), str(key(p)))):
        contest, index = key(p)
        rating, tags = p.get("rating", 0), p.get("tags")
        if not contest or not re.fullmatch(r"[A-Z][0-9]?", index) or not counts.get(key(p)):
            continue
        if p["type"] != "PROGRAMMING" or not 800 <= rating <= 2300 or not tags:
            continue
        if any(t.startswith("*") or t == "interactive" for t in tags):
            continue
        level = "Easy" if rating < 1200 else "Medium" if rating < 1700 else "Hard"
        yield ["Codeforces", str(contest) + index, p["name"], f"https://codeforces.com/problemset/problem/{contest}/{index}",
               modules.get(tags[0], 22), level, ", ".join(tags), rating]


existing = read(data / "practice.json") + read(data / "contests.json")
ids, titles, urls = set(), set(), set()
totals, excluded = Counter(), Counter()
hosts = {"Codeforces": "codeforces.com", "CSES": "cses.fi", "AtCoder": "atcoder.jp",
         "HackerRank": "www.hackerrank.com", "CodeChef": "www.codechef.com",
         "GeeksforGeeks": "www.geeksforgeeks.org", "LeetCode": "leetcode.com"}


def accept(row, new=False):
    site, num, title, url, module, level, tags, rating = row[:8]
    if (not re.fullmatch(r"[A-Za-z0-9_-]+", num) or not url.startswith("https://" + hosts[site] + "/")
            or not title.strip() or not tags or not 1 <= module <= 22 or not isinstance(rating, int)
            or level not in ("Easy", "Medium", "Hard")):
        raise ValueError(row)
    if (site, num) in ids or url in urls or title_key(title) in titles:
        if new:
            excluded[site] += 1
            return False
        raise ValueError("Duplicate existing record " + str(row[:3]))
    ids.add((site, num))
    titles.add(title_key(title))
    urls.add(url)
    totals[site] += 1
    return True


for record in existing:
    accept(record)
for name, source, target in [("supplement", [*read(root / "scripts/practice-curation.json"), *cses()], None),
                             ("beginner", atcoder(), 1000), ("rated", codeforces(), 3000)]:
    path = data / (name + ".json")
    result = read(path) if path.exists() else []
    for row in result:
        accept(row)
    before = len(result)
    for row in source:
        if target and totals[row[0]] >= target:
            break
        if accept(row, new=True):
            result.append([*row, args.date])
    path.write_text("[\n" + ",\n".join(json.dumps(row, ensure_ascii=False) for row in result) + "\n]\n", encoding="utf-8")
    print(name, "added", len(result)-before)
print("Duplicates omitted", dict(excluded))
print("Inventory", dict(totals), sum(totals.values()))
