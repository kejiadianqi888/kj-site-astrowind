# -*- coding: utf-8 -*-
"""用 Git Data API 的 inline content 一次性发布 dist（少请求、避开 blob 限流）。"""
import os, json, base64, urllib.request, time, sys

TOKEN = os.environ['GITHUB_TOKEN']
OWNER = 'kejiadianqi888'
REPO = 'kj-site-astrowind'
ROOT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'dist')
API = f'https://api.github.com/repos/{OWNER}/{REPO}'


def call(method, url, payload=None):
    data = json.dumps(payload).encode() if payload is not None else None
    req = urllib.request.Request(url, data=data, method=method, headers={
        'Authorization': 'Bearer ' + TOKEN,
        'Accept': 'application/vnd.github+json',
        'Content-Type': 'application/json',
        'User-Agent': 'kj-publisher',
    })
    for attempt in range(5):
        try:
            with urllib.request.urlopen(req, timeout=300) as r:
                return json.load(r)
        except urllib.error.HTTPError as e:
            body = e.read().decode()[:300]
            if e.code in (502, 503, 500) and attempt < 4:
                time.sleep(5)
                continue
            raise SystemExit(f'{method} {url} -> {e.code} {body}')
    raise SystemExit('retries exhausted')


def entries_for(paths, prefix_len):
    out = []
    for p in paths:
        full = os.path.join(ROOT, p)
        rel = p[prefix_len:]
        if p.lower().endswith(('.jpg', '.jpeg', '.png', '.webp', '.gif', '.ico', '.woff2', '.woff', '.ttf')):
            b = base64.b64encode(open(full, 'rb').read()).decode()
            blob = call('POST', API + '/git/blobs', {'content': b, 'encoding': 'base64'})
            out.append({'path': rel, 'mode': '100644', 'type': 'blob', 'sha': blob['sha']})
        else:
            content = open(full, 'r', encoding='utf-8', errors='replace').read()
            out.append({'path': rel, 'mode': '100644', 'type': 'blob', 'content': content})
    return out


def main():
    files = []
    for dirpath, _, names in os.walk(ROOT):
        for n in names:
            p = os.path.relpath(os.path.join(dirpath, n), ROOT).replace('\\', '/')
            files.append(p)
    print('dist files', len(files))

    tops = {}
    for p in files:
        tops.setdefault(p.split('/')[0] if '/' in p else '', []).append(p)

    root_entries = []
    for top, paths in tops.items():
        if top == '':
            root_entries.extend(entries_for(paths, 0))
        else:
            sub = entries_for(paths, len(top) + 1)
            print(f'  {top}: {len(sub)} files, 提交树...')
            tree = call('POST', API + '/git/trees', {'tree': sub})
            root_entries.append({'path': top, 'mode': '040000', 'type': 'tree', 'sha': tree['sha']})

    print('root entries', len(root_entries))
    tree = call('POST', API + '/git/trees', {'tree': root_entries})
    print('tree', tree['sha'])

    ref = call('GET', API + '/git/ref/heads/main')
    commit = call('POST', API + '/git/commits', {
        'message': 'deploy: 3000 产品页 + 3000 新闻页（关键词/标题生成）',
        'tree': tree['sha'],
        'parents': [ref['object']['sha']],
    })
    print('commit', commit['sha'])
    call('PATCH', API + '/git/refs/heads/main', {'sha': commit['sha'], 'force': True})
    print('pushed')


if __name__ == '__main__':
    main()
