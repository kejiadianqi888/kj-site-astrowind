# -*- coding: utf-8 -*-
"""把源码推到 main（保留 .github/workflows，删除旧的 dist 产物），触发 Actions 构建。"""
import os, json, base64, urllib.request, urllib.error, time, sys

TOKEN = os.environ['GITHUB_TOKEN']
OWNER = 'kejiadianqi888'
REPO = 'kj-site-astrowind'
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
API = f'https://api.github.com/repos/{OWNER}/{REPO}'
SKIP_TOP = {'node_modules', 'dist', '.astro', '_work', '_gen', '_shots', '_shots2', '.git', 'output'}


def call(method, url, payload=None):
    data = json.dumps(payload).encode() if payload is not None else None
    req = urllib.request.Request(url, data=data, method=method, headers={
        'Authorization': 'Bearer ' + TOKEN, 'Accept': 'application/vnd.github+json',
        'Content-Type': 'application/json', 'User-Agent': 'kj-publisher'})
    for attempt in range(5):
        try:
            with urllib.request.urlopen(req, timeout=180) as r:
                return json.load(r)
        except urllib.error.HTTPError as e:
            body = e.read().decode()[:300]
            if e.code in (500, 502, 503) and attempt < 4:
                time.sleep(4)
                continue
            raise SystemExit(f'{method} {url} -> {e.code} {body}')


def local_files():
    out = []
    for dirpath, _, names in os.walk(ROOT):
        for n in names:
            full = os.path.join(dirpath, n)
            rel = os.path.relpath(full, ROOT).replace('\\', '/')
            top = rel.split('/')[0]
            if top in SKIP_TOP:
                continue
            if rel.startswith('.github/workflows/'):
                continue
            if rel.startswith('.env'):
                continue
            out.append(rel)
    return sorted(out)


def main():
    files = local_files()
    print('源文件', len(files))

    entries = []
    for i, rel in enumerate(files, 1):
        with open(os.path.join(ROOT, rel), 'rb') as f:
            b = base64.b64encode(f.read()).decode()
        blob = call('POST', API + '/git/blobs', {'content': b, 'encoding': 'base64'})
        entries.append({'path': rel, 'mode': '100644', 'type': 'blob', 'sha': blob['sha']})
        if i % 40 == 0:
            print('  blob', i)

    ref = call('GET', API + '/git/ref/heads/main')
    parent = ref['object']['sha']
    parent_commit = call('GET', API + '/git/commits/' + parent)
    base_tree = parent_commit['tree']['sha']
    cur = call('GET', API + '/git/trees/' + base_tree + '?recursive=1')

    keep = set(files)
    deletes = []
    for e in cur['tree']:
        p = e['path']
        if e['type'] != 'blob':
            continue
        if p in keep or p.startswith('.github/workflows/'):
            continue
        deletes.append({'path': p, 'mode': '100644', 'type': 'blob', 'sha': None})
    print('删除旧文件', len(deletes))

    tree = call('POST', API + '/git/trees', {'base_tree': base_tree, 'tree': entries + deletes})
    commit = call('POST', API + '/git/commits', {
        'message': 'feat: 关键词驱动生成 3000 产品页 + 3000 新闻页，改为 Actions 构建部署',
        'tree': tree['sha'], 'parents': [parent]})
    print('commit', commit['sha'])
    call('PATCH', API + '/git/refs/heads/main', {'sha': commit['sha'], 'force': True})
    print('已推送，等待 Actions 构建')


if __name__ == '__main__':
    main()
