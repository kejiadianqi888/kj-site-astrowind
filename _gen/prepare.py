# -*- coding: utf-8 -*-
"""把飞书导出的两张表整理成站点用的紧凑 JSON 数据。"""
import json, csv, io, re, os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'src', 'data')
os.makedirs(OUT, exist_ok=True)


def load(path):
    d = json.load(open(path, encoding='utf-8'))
    return list(csv.reader(io.StringIO(d['csv'])))


CATS = [
    ('freq-converter', '频率转换电源', r'(50Hz转60Hz|60Hz转50Hz|50转60|60转50|双频|频率转换|变频变压)'),
    ('midfreq', '400Hz中频电源', r'(400Hz|中频|航空|飞机地面|军用|400赫兹)'),
    ('shore-power', '岸电电源', r'(岸电|船舶|港口|码头|船用)'),
    ('programmable', '程控可编程电源', r'(程控|可编程|编程|通讯|RS485|远程控制|智能|数字化|数字式)'),
    ('single-phase', '单相变频电源', r'(单相)'),
    ('three-phase', '三相变频电源', r'(三相)'),
    ('stabilizer', '稳频稳压电源', r'(稳压|稳频|净化|隔离变压器|UPS|抗干扰)'),
    ('high-power', '大功率与非标定制', r'(大功率|MW|兆瓦|非标|定制|高压|中高压|并联)'),
    ('industry', '行业专用电源', r'(焊机|家电|机床|冶金|轧机|医疗|电梯|风电|光伏|充电|电机|变压器|测试电源|老化|实验)'),
    ('parts-service', '资料、配件与检修', r'(说明书|使用说明|检修|维修|故障|配件|售后|保养|图纸|培训)'),
    ('buying-guide', '选型、价格与厂家', r'(价格|报价|多少钱|厂家|品牌|十大品牌|批发|供应商|采购)'),
    ('global', '海外市场与英文关键词', r'^[A-Za-z0-9 \-–/\.\(\)\+]+$'),
]


def classify(kw, lang):
    for slug, name, pat in CATS:
        if slug == 'global':
            continue
        if re.search(pat, kw):
            return slug
    if lang == '英文':
        return 'global'
    return 'freq-converter'


REGIONS = ['北京', '上海', '天津', '重庆', '山东', '江苏', '浙江', '广东', '河北', '河南', '四川', '湖北', '湖南',
           '安徽', '福建', '江西', '山西', '陕西', '辽宁', '吉林', '黑龙江', '内蒙古', '甘肃', '宁夏', '青海',
           '新疆', '西藏', '云南', '贵州', '广西', '海南', '深圳', '广州', '东莞', '佛山', '苏州', '无锡',
           '南京', '杭州', '宁波', '温州', '青岛', '济南', '烟台', '潍坊', '淄博', '临沂', '郑州', '武汉',
           '长沙', '成都', '西安', '沈阳', '大连', '哈尔滨', '长春', '石家庄', '唐山', '太原', '合肥', '福州',
           '厦门', '南昌', '昆明', '南宁', '贵阳', '兰州', '乌鲁木齐']


def find_region(kw):
    for r in REGIONS:
        if r in kw:
            return r
    return ''


def slugify(i, p='k'):
    return '%s%04d' % (p, i)


def main():
    kw_rows = load(os.path.join(ROOT, '_gen', 'keywords.json'))[1:]
    nw_rows = load(os.path.join(ROOT, '_gen', 'news.json'))[1:]

    kws = []
    for r in kw_rows:
        if len(r) < 3 or not r[1].strip():
            continue
        i = int(r[0]) if r[0].isdigit() else len(kws) + 1
        kw = r[1].strip()
        lang = r[3].strip() if len(r) > 3 else '中文'
        kws.append({
            'i': i, 's': slugify(i), 'kw': kw,
            'type': r[2].strip() if len(r) > 2 else '',
            'lang': lang,
            'intent': r[4].strip() if len(r) > 4 else '',
            'cat': classify(kw, lang),
            'rg': find_region(kw),
            'note': r[7].strip() if len(r) > 7 else '',
        })

    nws = []
    for r in nw_rows:
        if len(r) < 2 or not r[1].strip():
            continue
        i = int(r[0]) if r[0].isdigit() else len(nws) + 1
        nws.append({
            'i': i, 's': slugify(i, 'n'), 't': r[1].strip(),
            'type': r[2].strip() if len(r) > 2 else '',
            'topic': r[3].strip() if len(r) > 3 else '',
            'cat': r[4].strip() if len(r) > 4 else '',
            'note': r[7].strip() if len(r) > 7 else '',
        })

    json.dump(kws, open(os.path.join(OUT, 'keywords.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    json.dump(nws, open(os.path.join(OUT, 'news.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))

    from collections import Counter
    print('关键词', len(kws), Counter(x['cat'] for x in kws).most_common())
    print('新闻', len(nws), Counter(x['cat'] for x in nws).most_common())


if __name__ == '__main__':
    main()
