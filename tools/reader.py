"""Generate a script-free study view from the same question data as the game."""

import html
import random
import re

esc = html.escape



def fmt(s):
    return re.sub(r'`([^`]+)`',r'<code>\1</code>',esc(s)).replace('\n','<br>')


def fold(title,content,cls=''):
    return f'<details class="or-{cls}"><summary>{title}</summary>{content}</details>'


def link(name,url):
    return f'<a href="{esc(url)}" rel="noopener noreferrer" target="_blank">{esc(name)}</a>'


def answer(title,why):
    return fold('정답과 해설', '<div class="or-panel"><span class="or-result"></span>'+title+(f'<p>{fmt(why)}</p>' if why else '')+'</div>', 'answer')


def question(q,index):
    assert len(q['o'])==4 and q['a']==''.join(sorted(set(q['a']))) and set(q['a'])<=set('ABCD')
    typ='checkbox' if len(q['a'])>1 else 'radio'
    name='or-'+q['id']
    out=f'<article class="or-item" id="{name}"><div class="or-id">{esc(index)} · {len(q["a"])}개 선택</div><p>{fmt(q["s"])}</p>'
    if q.get('code'):out+='<pre>'+esc(q['code'])+'</pre>'
    if q.get('q'):out+='<p><b>'+fmt(q['q'])+'</b></p>'
    for l,o in zip('ABCD',q['o']):
        key='or-key' if l in q['a'] else 'or-decoy'
        out+=f'<label class="or-opt"><input type="{typ}" autocomplete="off" name="{name}" class="{key}" value="{l}"><b>{l}</b><span>{fmt(o)}</span></label>'
    out+=answer('<b>정답 '+', '.join(q['a'])+'</b>',q['x'])+'</article>'
    return out


def smallgame(game, rng, words=False):
    ispair=game.get('type','pair')=='pair'
    items=game['items'];n=len(items)
    desc='짝 맞추기' if ispair else '순서 조립'
    prompt='영어 표현마다 올바른 뜻을 고르세요.' if words else game['ask']
    out=f'<article class="or-item"><div class="or-id">{desc}</div><p>{fmt(prompt)}</p>'
    if not ispair:out+='<p>각 단계가 몇 번째인지 고르세요.</p>'
    seq=list(range(n))
    rng.shuffle(seq)
    if seq==list(range(n)):seq=seq[1:]+seq[:1]
    for i in (range(n) if ispair else seq):
        left=items[i][0] if ispair else items[i]
        out+=f'<label class="or-pick"><span>{fmt(left)}</span><select aria-label="{esc(left)}" autocomplete="off"><option value="">선택하세요</option>'
        for k in (seq if ispair else range(n)):
            key='or-key' if k==i else 'or-decoy'
            text=items[k][1] if ispair else str(k+1)+'번째'
            out+=f'<option class="{key}" value="{k}">{esc(text)}</option>'
        out+='</select></label>'
    if ispair:solution='<ul>'+''.join(f'<li>{fmt(a)} · <b>{fmt(b)}</b></li>' for a,b in items)+'</ul>'
    else:solution='<ol>'+''.join(f'<li>{fmt(a)}</li>' for a in items)+'</ol>'
    return out+answer(solution,'' if words else game['why'])+'</article>'


def topic(t, g, data, rng):
    subqs=[q for q in data['questions'] if q['t']==t]
    ex=g['example']
    sections='<ul>'+''.join('<li>'+fmt(x)+'</li>' for x in g['rules'])+'</ul>'
    sections+='<div class="or-panel"><b>'+fmt(ex[0])+'</b><p>'+fmt(ex[1])+'</p>'+('<pre>'+esc(ex[2])+'</pre>' if len(ex)>2 else '')+'</div>'
    if g.get('signals'):sections+='<p class="or-caption">지문 표현 · '+' / '.join(map(fmt,g['signals']))+'</p>'
    sections+='<p class="or-caption">'+' · '.join(link(*ref) for ref in g['refs'])+'</p>'
    title=f'<span class="or-no">{t}</span> {fmt(g["title"])}'
    body=fold('핵심 개념과 예시',sections,'concept')+smallgame(g['game'], rng)
    body+=''.join(question(q,'사례 '+str(j+1)+' / '+str(len(subqs))) for j,q in enumerate(subqs))
    return fold(title,body,'topic')



def render(data):
    # Keep the order of answer choices reproducible in the offline study view.
    rng = random.Random(20270101)
    groups=['에이전트 설계','도구와 MCP','Claude Code','프롬프트와 구조화 출력','컨텍스트와 신뢰성']
    out=['<div id="orbit-read"><section class="or-banner"><div class="or-id">ORBIT · CCA-F</div><h1>오프라인 탐사 노트</h1><p>5개 영역 · 30개 미션 · 사례 145문제</p><p class="or-caption">로그인 없이 주제를 펼치고 답을 고른 뒤 정답과 해설을 확인하세요. 파일 미리보기에서는 XP와 자동 저장을 지원하지 않습니다. 전체 게임은 자바스크립트가 실행되는 브라우저에서 열어 주세요.</p></section>']
    for i,title in enumerate(groups,1):
        out.append(f'<section class="or-group or-domain{i}"><h2><span>0{i}</span> {title}</h2>')
        out.extend(topic(t, g, data, rng) for t,g in data['topics'].items() if t[0]==str(i))
        out.append('</section>')
    out.append('<section class="or-group"><h2>코드 수리실</h2>')
    out.extend(fold(esc(q['title']),question(q,'코드 '+str(i+1)),'topic') for i,q in enumerate(data['labs']))
    out.append('</section><section class="or-group"><h2>영어 통신 해독</h2>')
    out.extend(fold(' · '.join(esc(k) for k,v in g['items']),smallgame(g, rng, words=True),'topic') for g in data['words'])
    out.append('</section>')
    src='<p>첨부된 CCA-F 노트를 바탕으로 한국어 지문과 보기, 해설, 일부 채점 조건을 수정했습니다. 비공식 개인 학습용 자료입니다. 외부 문서는 인터넷 연결이 필요합니다.</p><p>사례 145개 중 120개는 '+link('paullarionov/claude-certified-architect','https://github.com/paullarionov/claude-certified-architect')+'의 공개 문제를 바탕으로 했습니다. '+link('CC BY-NC 4.0','https://creativecommons.org/licenses/by-nc/4.0/')+'에 따라 비상업적으로 이용하세요. 나머지 25개는 첨부 노트의 자체 문항입니다.</p><p>'+link('CCA-F 공식 시험 가이드 v1.1',data['guide'])+' · '+link('Anthropic Agent SDK 데모','https://github.com/anthropics/claude-agent-sdk-demos')+'</p>'
    src+='<p>시험 가이드의 위임 도구 표기는 <code>Task</code>이고 현재 도구명은 <code>Agent</code>입니다. 스킬의 <code>allowed-tools</code>는 사전 승인입니다. 다른 도구까지 차단하려면 별도의 거부 규칙을 검토합니다. 제품 동작은 문항의 설정과 제품 문서를 기준으로 다룹니다.</p>'
    out.append(fold('판정 기준과 출처',src,'topic')+'</div>')
    body=''.join(out)
    assert body.count('class="or-opt"')==600 and body.count('class="or-answer"')==190
    assert len(set(re.findall(r'<article .*? id="(or-[^"]+)"',body)))==150
    assert not re.search(r'<(?:html|head|body|script|style|iframe|img|link|object)\b', body,re.I)
    return body
