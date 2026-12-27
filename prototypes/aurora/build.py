import re, html, sys
src = open('../career-flight/index.html', encoding='utf-8').read()
tpl = open('page.tpl.html', encoding='utf-8').read()
ROLE = {'2026': ('picari', '#ff7744'), '2023': ('tg-em', '#3ecf9e'), '2022': ('tg-lead', '#f2b25c'), '2021': ('hopin', '#6ea8ff'),
        '2020': ('vueai', '#b79bff'), '2019': ('weinvest', '#e6c65a'), '2017': ('freshworks', '#58d6b0'), '2015': ('cognizant', '#7fb4ff')}
arts = re.findall(r'<article class="panel stop" id="stop-(\d{4})".*?</article>', src, re.S)
blocks = re.findall(r'(<article class="panel stop" id="stop-\d{4}".*?</article>)', src, re.S)
assert len(blocks) == 8, len(blocks)
ARROW = '<svg viewBox="0 0 18 10" aria-hidden="true"><path d="M0 5h17M12.5 .8 17 5l-4.5 4.2"/></svg>'
out = []; rail = []
for n, b in enumerate(blocks):
    y = re.search(r'id="stop-(\d{4})"', b).group(1)
    role, acc = ROLE[y]
    g = lambda p: re.search(p, b, re.S).group(1).strip()
    co = g(r'<h2 class="s-co">(<a .*?</a>)').replace('<a ', '<a class="co" ')
    title = g(r'<span class="s-role">(.*?)</span>')
    dates = g(r'<p class="s-dates">(.*?)</p>')
    num = g(r'<span class="num">(.*?)</span>'); cap = g(r'<span class="cap">(.*?)</span>')
    facts = g(r'<ul class="s-facts">(.*?)</ul>')
    tech = g(r'<ul class="s-tech"[^>]*>(.*?)</ul>')
    more = g(r'<details class="s-more"[^>]*>.*?<ul>(.*?)</ul>')
    lead = '\n        <a class="lnk" href="#sheet-lead">How I lead</a>' if role == 'tg-em' else ''
    out.append(f'''  <article class="scene stop" id="stop-{y}" data-role="{role}" style="--acc:{acc}">
    <div class="col">
      <p class="kicker mono"><i></i><span>Stop {n+1:02d} / 08</span><span>{dates}</span></p>
      <p class="year" aria-hidden="true">{y}</p>
      <div class="rule"></div>
      <h2 class="who">{co}<span class="title">{title}</span></h2>
      <p class="head">{num}</p>
      <p class="capt">{cap}</p>
      <ul class="facts">
        {facts}
      </ul>
      <ul class="chips" aria-label="Stack in this role">{tech}</ul>
      <div class="acts">
        <button type="button" class="btn d-only" data-detail="{role}">See what I built {ARROW}</button>
        <a class="lnk d-only" href="#more-{y}">More about this role</a>{lead}
      </div>
      <div class="more" id="more-{y}">
        <h3>More about this role</h3>
        <ul>
          {more}
        </ul>
      </div>
    </div>
  </article>
''')
    rail.append(f'<a href="#stop-{y}" aria-label="{y}"><span class="c">{y[:2]}</span>{y[2:]}</a>')
sheets = re.search(r'(<section class="sheet" id="sheet-lead".*?)\s*<section class="sheet" id="sheet-role"', src, re.S).group(1)
sheets = re.sub(r'\n    ', '\n', sheets)
import json
sheets = re.sub(r'\s*<div class="card chat" role="note">.*?</div>', '', sheets, flags=re.S)
sheets = sheets.replace('<a href="https://nareshnavinash.github.io/world.html" target="_blank" rel="noopener">Drive the 3D world ↗</a>', '<a href="/world.html">Drive the 3D world ↗</a>')
assert 'card chat' not in sheets and '/world.html">Drive' in sheets
U = 'https://nareshnavinash.github.io/'
jsonld = '<script type="application/ld+json">\n' + json.dumps({'@context': 'https://schema.org', '@graph': [
    {'@type': 'Person', '@id': U + '#naresh-sekar', 'name': 'Naresh Sekar', 'url': U, 'image': U + 'social/share-image.jpg',
     'jobTitle': 'Founding Engineer / Engineering Manager',
     'description': 'Founding Engineer / Engineering Manager at Picari. 11+ years in software, previously Engineering Manager at TestGorilla.',
     'worksFor': {'@type': 'Organization', 'name': 'Picari', 'url': 'https://picari.ai'},
     'alumniOf': {'@type': 'CollegeOrUniversity', 'name': 'Anna University'},
     'sameAs': ['https://github.com/nareshnavinash', 'https://www.linkedin.com/in/nareshnavinash/', 'https://medium.com/@nareshnavinash',
                'https://x.com/navinashnaresh', 'https://www.npmjs.com/~nareshnavinash', 'https://pypi.org/user/nareshnavinash/', 'https://rubygems.org/profiles/nareshnavinash']},
    {'@type': 'WebSite', '@id': U + '#website', 'url': U, 'name': 'Naresh Sekar', 'inLanguage': 'en',
     'about': {'@id': U + '#naresh-sekar'}, 'author': {'@id': U + '#naresh-sekar'}}]}, indent=1, ensure_ascii=False) + '\n</script>'
page = tpl.replace('@@JSONLD@@', jsonld).replace('@@RAIL@@', ''.join(rail)).replace('@@STOPS@@', '\n'.join(out)).replace('@@SHEETS@@', sheets)
low = page.lower()
assert 'prototype' not in low and 'artifact' not in low and 'claude:search' not in low and 'mailto:' not in low and 'tel:' not in low
assert '@@' not in page and page.count('/*DETAILS-DATA*/') == 1 and page.count('<h1') == 1
open('page.html', 'w', encoding='utf-8').write(page)
print(len(page), 'bytes')
