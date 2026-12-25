"""Story rules of 25 Dec 2026 on a script file: python tools/check_story.py <file>  (## title, then [tag] line)"""
import re, sys
CPS = float(sys.argv[2]) if len(sys.argv) > 2 else 14.0; bad = 0; T = None; tot = {}
for l in open(sys.argv[1], encoding='utf-8'):
    l = l.strip()
    if l.startswith('## '): T = l[3:]; tot[T] = 0; print('\n' + T); continue
    m = re.match(r'\[(\w+)\] (.*)', l)
    if not m: continue
    k, s = m.groups(); n = len(s); tot[T] += n + 1; sec = n / CPS; e = []
    if k == 'hook' and not s.startswith('आप'): e.append('does not start with आप')
    if k == 'hook' and sec > 5: e.append('hook long')
    if any(len(x) / CPS > 11 for x in re.split('[।]', s)): e.append('one sentence over 11 s')   # length is free (25 Dec 2026): only a sentence too long to follow is flagged
    if re.search(r'(ोगे|ओगे|ऊँगा|ूँगा|ेंगे|ेगा|ेगी|िए)(?=[\s,।!?]|$)', re.sub('चाहिए|इसलिए|(?<!\\S)(लिए|दिए|किए)', '', s)): e.append('future / command')
    if '?' in s: e.append('question')
    if re.search(r'["“”!]|\[', s): e.append('quote / shout / tag')
    if re.search(r'(?<!\S)(मैं|मुझे|मेरा|मेरी|मेरे|हम|हमें)(?!\S)', s): e.append('a character speaks')
    bad += len(e); print(f'  {k:5}{n:4} ch {sec:4.1f} s  {"; ".join(e)}')
print(); [print(f'{t}: {n} characters, about {n / CPS:.0f} s') for t, n in tot.items()]; print('problems:', bad)
