import re # 正则表达式
from datetime import datetime # 日期，结果排序
import requests # 请求
import pandas as pd # 数据处理
from bs4 import BeautifulSoup # 爬虫
from flask import Flask, request, jsonify
from gevent import pywsgi
from flask_cors import CORS  # 网络连接，服务器


def initUrl(x):
    lst = []
    mainText = requests.get(x).text
    soup = BeautifulSoup(mainText, 'html.parser')
    articles = soup.select('nav > ul > li > a')
    for i in articles:
        lst.append(i['href'])
    print(lst)
    return lst


def change_page(i,url):
    return f'{url}/page/{i}/'

def spider_article(url):
    arrayArticle = []
    mainText = requests.get(url).text
    soup = BeautifulSoup(mainText, 'html.parser')
    articles = soup.select('#primary > div >article')

    try:
        for i in articles:
            arrayArticle.append({
                'title': i.select_one('h3').text.strip(),
                'titleUrl': i.select_one('a')['href'].strip() if i.select_one('a') else None,
                'tag': re.split(r'\xa0+', i.select_one('p.tag').text.strip()) if i.select_one('p.tag') else None,
                'image': i.select_one('img')['src'].strip() if i.select_one('img') else None,
                'author': i.select_one('span.recent-author').text.strip() if i.select_one(
                    'span.recent-author') else None,
                'excerpt': i.select_one('p.excerpt.single-thumb-excerpt').text.strip() if i.select_one(
                    'p.excerpt.single-thumb-excerpt') else None,
                'datetime': i.select_one('time.recent-time')['datetime'].strip() if i.select_one(
                    'span.recent-author') else None})
            # print(f'\n{arrayArticle[-1]}')
    except(AttributeError) as e:  # 捕获页面溢出错误
        print('未找到该文章')
        return []

    return arrayArticle


def search_of_key(keys):
    pageArticle = []
    min = 1
    max = 5
    # 页数范围爬取
    for page in keys:
        print(page)
        if page.startswith('*'):
            match = re.search(r'\*(\d+)\s*-\s*(\d+)', page)
            if match:
                min = int(match.group(1))
                max = int(match.group(2))

            if min > max:
                temp = min
                min = max
                max = temp

            if min < 1:
                min = 1

        print(min, max)

    for i in range(min, max + 1):
        pageArticle.extend(spider_article(change_page(i, url)))
        print(f'len{len(pageArticle)}')

    searchResult = pageArticle
    selectorKey = ['author', 'tag', 'title']
    print(searchResult)
    tempResult = []
    for i in keys:
        key = selectorKey[2]
        fromSource = searchResult
        print(f'0{fromSource}')
        print(i)
        try:
            if i.startswith('*'):
                continue

            if i.startswith('+'):
                i = i[1:]
                fromSource = pageArticle
                print(f'x{i}')

            # 作者查找 & '+'
            if re.search(r'@.+',i):
                print(re.search(r'@.+',i))
                i = i[1:]
                key = selectorKey[0]
                print(f'y{i}')

            # 标签查找 & '+'
            if re.search(r'#.+',i):
                i = i[1:]
                key = selectorKey[1]

            print(f'len1_{len(fromSource)}')

            for article in fromSource:
                print(f'01{article}')
                if key == 'tag':
                    for x in (article[key]):
                        if re.search(i, x):
                            print(re.search(i, x))
                            tempResult.append(article)
                            break

                elif re.search(i, article[key]):
                    tempResult.append(article)
                    continue
            searchResult = tempResult
            print(f'2{searchResult}')

        except (KeyError, re.error) as e:
            continue
    searchResult = sorted(searchResult,key=lambda x: datetime.strptime(x["datetime"], "%Y-%m-%d"),reverse=True)
    df = pd.DataFrame(searchResult)
    searchResult = df.drop_duplicates(subset=['titleUrl']).to_dict('records')
    print(searchResult)
    return searchResult


def spider_sub_content(url):
    mainText = requests.get(url).text
    soup = BeautifulSoup(mainText, 'html.parser')
    articles = soup.select_one('div.single-content')
    if articles:
        articles = str(articles)
    print(articles)
    return articles


app = Flask(__name__)
CORS(app)  # 允许所有跨域请求

index = 0
x = "https://www.photoworld.com.cn"
url = initUrl(x)[index]
print(url)

# 爬Article内容 & 翻页爬取
@app.route("/spiderMain", methods=['GET','POST'])
def spider():
    page = (request.get_json())['page']
    print(page)
    data = spider_article(change_page(page, url))
    if len(data) > 0:
        return jsonify(
            {'count': len(data),
             'data': data
             })
    else:
        print("页数溢出")
        return jsonify(
            {'count': len(data),
             'data': data,
             'msg': f'页数错误',
             })

# 二级爬取
@app.route("/getSubHtml", methods=['GET','POST'])
def sub():
    subUrl = request.get_json()['subUrl']
    print(subUrl)
    subHtml = spider_sub_content(subUrl)
    return jsonify(
        {'subHtml': subHtml})


# 搜索
@app.route("/searchArticle", methods=['GET','POST'])
def search():
    lst = request.get_json()['keys']
    print(lst.split())
    data = search_of_key(lst.split())
    return jsonify(
        {'count': len(data),
         'data': data
         })

# 跳转导航栏
@app.route("/index", methods=['GET','POST'])
def set_index():
    global index,url
    i = request.get_json()['index']
    index = i
    url = initUrl(x)[index]
    print(index)
    return jsonify({
        'state': 'succeed'
    })

if __name__ == "__main__":
    server = pywsgi.WSGIServer(('127.0.0.1', 5000), app)
    server.serve_forever()

# 爬取子级主文
