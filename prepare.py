import os, json, tqdm
from bs4 import BeautifulSoup
import firebase_admin
from firebase_admin import credentials, db
import pyuca
import datetime
from generate_sitemap import generate_sitemap


links = {}

LANGUAGES = ("ru", "en", "es")


def data_path(lang, *parts):
    return "/".join(("backend-data", lang) + parts)


def html_files(folder):
    return sorted(name for name in os.listdir(folder) if name.endswith(".html"))

def get_final_date(s):
    months = {"января":1, "февраля":2, "марта":3, "апреля":4, "мая":5, "июня":6, "июля":7, "августа":8, "сентября":9, "октября":10, "ноября":11, "декабря":12}
    month_length = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]
    if not s or not s[0] in "0123456789":
        return datetime.date(2000, 1, 1)
    parts = s.split(" ")
    year_parts = [p for p in parts if (len(p) == 4) and p[0] in "12"]
    if len(year_parts) > 1:
        s = s.split("-")[1]
        parts = s.split(" ")
    days = []
    start_date = None
    year = -1
    last_year = int(parts[-1])
    for p in parts:
        if p.strip() == "":
            continue
        if p.strip() == "-":
            if len(days) == 1:
                start_date = [days[0][0], month]
                if year > 0:
                    start_date.append(year)
                days = days[:-1]
                year = -1
                continue
            else:
                start_date = [days[-1][0], month]
                if year > 0:
                    start_date.append(year)
                days = days[:-1]
                year = -1
                continue
        if p in months or p.replace(",", "") in months:
            month = months[p.replace(",", "")]
            for d in days:
                if d[1] == -1:
                    d[1] = month
        else:
            
            try:
                val = int(p.replace(",", " "))
                if val < 1900:
                    raise
                year = val
                for d in days:
                    if d[2] == -1:
                        d[2] = year
            except:
                # this is day
                days_parts = p.split(",")
                for p2 in days_parts:
                    if p2.strip() == "":
                        continue
                    if "-" in p:
                        day1 = int(p2.split("-")[0])
                        day2 = int(p2.split("-")[1])
                        days += [[x, -1, -1] for x in range(day1, day2+1)]
                    else:
                        days.append([int(p2), -1, -1])
                        
            if start_date:
                end_date = [days[-1][0], month]
                if days[-1][2] == -1:
                    days = days[:-1]
                #print(s, start_date, days, month, year)
                if start_date[1] == 2:
                    month_end = 28
                    #if year % 4 == 0:
                    #    month_end = 29
                else:
                    month_end = month_length[start_date[1] - 1]
                days += [[x, start_date[1], -1] for x in range(start_date[0], month_end + 1)]
                next_month = start_date[1] + 1
                if next_month == 13:
                    next_month = 1
                days += [[x, next_month, -1] for x in range(1, end_date[0] + 1)]
                start_date = None
                #print(s, days, month, year)
    for day in days[::-1]:
        try:
            return datetime.date(day[2], day[1], day[0])
        except:
            continue
    return datetime.date(2000, 1, 1)
    

def load_trip(name, lang="ru"):
    fname = data_path(lang, "trips", name)
    f = open(fname, "r", encoding="utf-8")
    #print(name)
    data = f.read().replace("<p/>", "</p>").replace("href=\"../", "href=\"../trip/")
    f.close()
    result = {"title":"", "dates": "", "content":[], "bookmarks": []}
    soup = BeautifulSoup(data, 'html.parser')
    cur_section = ""
    bookmark = 1
    part = 1
    for tag in soup:
        if tag.name == "h1":
            result["title"] = tag.string
            if ":" in result["title"]:
                cur_section = result["title"].split(":")[1].replace(" ", "")
            else:
                cur_section = result["title"]
        if tag.name == "i":
            result["dates"] = tag.string
            #result["date"] = get_final_date(tag.string)
        if tag.name == "h2":
            cur_section = tag.string
            links[tag.string] = name.replace(".html", "")
            result["content"].append({"type": "section", "src": tag.string, "bookmark": "#book" + str(bookmark)})
            result["bookmarks"].append([cur_section, "#book" + str(bookmark)])
            bookmark += 1
            part = 1
        if tag.name == "img":
            image = {"type": "image", "src": tag["src"]}
            width, height = tag.get("width", ""), tag.get("height", "")
            if width.isdecimal() and height.isdecimal() and int(width) and int(height):
                image.update(width=int(width), height=int(height))
            result["content"].append(image)
        if tag.name == "center":
            result["content"].append({"type": "separator", "bookmark": "#book" + str(bookmark)})
            part += 1
            result["bookmarks"].append([cur_section + " (" + str(part) + ")", "#book" + str(bookmark)])
            bookmark += 1
        if tag.name == "p":
            p = "".join([str(s) for s in tag.contents]).strip()
            result["content"].append({"type": "text", "src": p})
    preview = []
    for e in result["content"]:
        if e["type"] == "section":
            continue
        if e["type"] != "image":
            preview.append(e["src"])
        else:
            dimensions = f' width="{e["width"]}" height="{e["height"]}"' if "width" in e else ""
            result["preview"] = "<br/>".join(preview) + f'<br/><img src="{e["src"]}"{dimensions}>'
            break
    if not "preview" in result:
        result["preview"] = "<br/>".join(preview)
    result["post_type"] = "trip"
    return result
    
# Stored on cards whose trip HTML has no image. The app maps this to src/assets/black-square.png.
MISSING_CARD_IMAGE = "/black-square.png"

def get_preview(trip, trip_data, bookmark=""):
    if not trip in trip_data:
        return MISSING_CARD_IMAGE
    content = trip_data[trip]["content"]
    if bookmark:
        i = 0
        while i < len(content):
            if "bookmark" in content[i] and content[i]["bookmark"] == bookmark:
                content = content[i:]
                break
            i += 1
    images = [c for c in content if c["type"] == "image"]
    if not images:
        return MISSING_CARD_IMAGE
    else:
        return images[0]["src"]
    
def prepare_contents(trip_data, country_names, lang="ru", fallback_trips=None):
    f = open(data_path(lang, "index.html"), "r", encoding='utf-8')
    data = f.read()
    f.close()
    soup = BeautifulSoup(data, 'html.parser')
    cur_year = 0
    result = []
    for tag in soup:
        if tag.name == "h2":
            cur_year = int(tag.string)
        if tag.name == "p":
            name = "".join([str(s) for s in tag.contents]).strip()
            link = ""
            for child in tag.children:
                if child.name == "a":
                    link = child["href"]
                    name = "".join([str(s) for s in child.contents]).strip()
            slug = link.split("/")[1] if "/" in link else ""
            if "/" in link:
                if not link.split("/")[1] in trip_data:
                    link = ""
            try:
                country = name.split(":")[0]
            except:
                country = ""
                print(name)
            entry = {"year": cur_year, "name": name, "link": link, "id": link.split("/")[1] if link else "", "country_rus": country}
            entry["preview"] = get_preview(entry["id"], trip_data)
            if fallback_trips and not link and slug in fallback_trips:
                entry["preview"] = get_preview(slug, fallback_trips)
            try:
                entry["country_eng"] = country_names[entry["country_rus"]]
            except Exception as e:
                print(e)
                pass
            result.append(entry)
    return result
    
    
def prepare_list(lang = "ru"):
    f = open(data_path(lang, "country-list.html"), "r", encoding="utf-8")
    contents = f.read()
    f.close()
    soup = BeautifulSoup(contents, 'html.parser')
    names = {}
    result = []
    collator = pyuca.Collator()
    for tag in soup:
        if tag.name == "div":
            for child in tag.children:
                cities = ""
                if child.name == "b":
                    txt = "".join([str(s) for s in child.contents]).strip()
                    rus_name = txt.replace(":", "")
                    try:
                        eng_name = child["id"]
                        names[rus_name] = eng_name
                    except:
                        pass
                else:
                    if "," in child:
                        cities = child.split(",")
                        cities = sorted([s.strip() for s in cities], key=collator.sort_key)
                    elif child:
                        if child.strip():
                            cities = [child.strip()]
            result.append({"eng_name": eng_name, "rus_name": rus_name, "cities": cities})
            #print(eng_name, cities)
    
    if lang == "es":
        result = sorted(result, key = lambda x: collator.sort_key(x["rus_name"]))
    else:
        result = sorted(result, key = lambda x: x["rus_name"])
    for link in links:
        contents = contents.replace(link, "<a href=\"" + links[link] + "\">" + link + "</a>")
        
    #f = open("tmp.html", "w", encoding="utf-8")
    #f.write(contents)
    #f.close()  
    return names, result

def prepare_all(lang = "ru", fallback_trips=None):
    country_names, country_list = prepare_list(lang)

    trip_data = {}
    dirname = data_path(lang, "trips")
    print("Preraping trip data " + lang)
    for trip in tqdm.tqdm(html_files(dirname)):
        data = load_trip(trip, lang)
        index = trip.replace(".html", "")
        trip_data[index] = data  
        
    entries = prepare_contents(trip_data, country_names, lang, fallback_trips)
    
    cities = {}
    for e in entries[::-1]:
        #print(e)
        url = e["id"]
        if not "country_eng" in e:
            continue
        country = e["country_eng"]
        country_rus = e["country_rus"]
        if not url in trip_data:
            continue
        bookmarks = trip_data[url]["bookmarks"]
        bookmarks = [{"name": b[0], "url": url + b[1], "preview": get_preview(url, trip_data, b[1])} for b in bookmarks]
        if not country in cities:
            cities[country] = []
        cities[country] += bookmarks
        #print(country, cities[country]) 

    return {
        #"links": links, 
        "trips": trip_data, 
        "contents": entries, 
        "country_list": country_list, 
        "cities": cities
    }

def read_json(lang, name):
    with open(data_path(lang, name), "r", encoding="utf-8") as f:
        return json.load(f)


def build_posts(trips, langs=LANGUAGES):
    """Return {'{lang}-{slug}': post}. Dates always come from the Russian trip."""
    dates = {slug: get_final_date(post["dates"]).isoformat() for slug, post in trips["ru"].items()}
    posts = {}
    for lang in langs:
        for slug, post in trips[lang].items():
            post = dict(post)
            post["id"] = slug
            post["language"] = lang
            post["date"] = dates[slug]
            posts[lang + "-" + slug] = post

        for slug, guide in read_json(lang, "guides.json").items():
            try:
                f = open(data_path(lang, "guides", slug + ".html"), "r", encoding="utf-8")
            except OSError:
                continue
            post = dict(guide)
            post["name"] = slug
            post["language"] = lang
            post["id"] = slug
            post["post_type"] = "other"
            post["date"] = datetime.datetime.strptime(post["date"], "%m/%d/%Y").date().isoformat()
            with f:
                post["content"] = f.read()
            i = post["content"].find("<img")
            i2 = post["content"][i+1:].find(">")
            post["preview"] = post["content"][:i+i2+3]
            posts[lang + "-" + slug] = post
    return posts


if __name__ == "__main__":
    cred = credentials.Certificate("google-key.json")
    firebase_admin.initialize_app(cred, {'databaseURL': 'https://homepage-d40ae.firebaseio.com/'})

    ref = db.reference("/")
    trips = {}
    for lang in LANGUAGES:
        db.reference("/" + lang + "/").update({"guides": read_json(lang, "guides-page.json")})

    for lang in LANGUAGES:
        data = prepare_all(lang, trips.get("ru") if lang == "es" else None)
        trips[lang] = data.pop("trips")
        lang_ref = db.reference("/" + lang + "/")
        for k in data:
            lang_ref.update({k: data[k]})
        lang_ref.update({"plans": read_json(lang, "plans.json")})

    posts = build_posts(trips)

    ref.child('posts').delete()
    for lang in LANGUAGES:
        count = sum(1 for post in posts.values() if post["language"] == lang)
        ref.update({lang + "/posts": {}, lang + "/post-count": count})
    for post in tqdm.tqdm(sorted(posts.keys())):
        key = posts[post]["language"] + "/posts/" + post
        ref.update({key: posts[post]})

    generate_sitemap()
