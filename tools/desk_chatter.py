#!/usr/bin/env python3
"""Desk chatter feed: the lines the site's ticker shows (data/desk-chatter.json).

The daily scheduled task researches the previous day's loyalty program news, confirms each fact on the program's
own site, writes one short line per program, and runs this tool before anything is committed. The tool is the gate:
a line that fails a rule never reaches the feed.

  python3 tools/desk_chatter.py merge --candidates c.json [--today YYYY-MM-DD] [--log out.json]
  python3 tools/desk_chatter.py prune [--today YYYY-MM-DD]
  python3 tools/desk_chatter.py check [--today YYYY-MM-DD]
  python3 tools/desk_chatter.py show  [--today YYYY-MM-DD]
  python3 tools/desk_chatter.py lint  "a line to test"

A candidate (merge input, a JSON list):
  {"key": "chase-ihg-bonus-2026-11", "program": 2, "pillar": "B",
   "text": "80% transfer bonus to IHG through Dec 3", "date": "2026-12-01", "ends": "2026-12-03",
   "announced": false, "partners": [11],
   "evidence": {"url": "https://www.ihg.com/...", "quote": "exact words from the page", "page_file": "/tmp/page.txt"}}
  "quote" may also be a list of exact quotes from that same page, when the line rests on more than one sentence.

The public feed never carries evidence. merge writes it to the --log file for the private run log.
Stdlib only. Exit codes: 0 ok, 1 a check failed, 2 bad input.
"""
import argparse, datetime as dt, hashlib, json, os, re, sys
from urllib.parse import urlparse

FEED = 'data/desk-chatter.json'
WINDOW_DAYS = 21         # a line shows for 21 days from the day it was learned, counting that day
                         # a line whose ends date is today or later stays even if its date is older
MAX_PER_PROGRAM = 3      # the site shows the newest; older ones wait in case the newest ends early
MIN_LEN, MAX_LEN = 12, 72
PILLARS = {'E': 'Earn', 'B': 'Burn', 'R': 'Return', 'L': 'Learn'}

# The 50 programs on the site (img/hero/prog/NN-name.jpg) and each one's own sites. A fact goes live only when its
# evidence sits on one of these hosts (or a subdomain), for the line's program or a partner named in the candidate.
ROSTER = {
    1: ('Amex', '01-amex', 'Banks', ['americanexpress.com']),
    2: ('Chase', '02-chase', 'Banks', ['chase.com']),
    3: ('Capital One', '03-capital-one', 'Banks', ['capitalone.com']),
    4: ('Citi', '04-citi', 'Banks', ['citi.com', 'thankyou.com']),
    5: ('Bilt', '05-bilt', 'Banks', ['bilt.com', 'biltrewards.com']),
    6: ('Wells Fargo', '06-wells-fargo', 'Banks', ['wellsfargo.com']),
    7: ('Bank of America', '07-bank-of-america', 'Banks', ['bankofamerica.com']),
    8: ('U.S. Bank', '08-u-s-bank', 'Banks', ['usbank.com']),
    9: ('Marriott', '09-marriott', 'Hotels', ['marriott.com']),
    10: ('Hilton', '10-hilton', 'Hotels', ['hilton.com']),
    11: ('IHG', '11-ihg', 'Hotels', ['ihg.com', 'ihgplc.com']),
    12: ('Hyatt', '12-hyatt', 'Hotels', ['hyatt.com']),
    13: ('Accor', '13-accor', 'Hotels', ['accor.com']),
    14: ('Wyndham', '14-wyndham', 'Hotels', ['wyndhamhotels.com']),
    15: ('Choice', '15-choice', 'Hotels', ['choicehotels.com']),
    16: ('Radisson', '16-radisson', 'Hotels', ['radissonhotels.com']),
    17: ('United', '17-united', 'US airlines', ['united.com']),
    18: ('Delta', '18-delta', 'US airlines', ['delta.com']),
    19: ('American', '19-american', 'US airlines', ['aa.com']),
    20: ('Southwest', '20-southwest', 'US airlines', ['southwest.com', 'swamedia.com']),
    21: ('JetBlue', '21-jetblue', 'US airlines', ['jetblue.com']),
    22: ('Frontier', '22-frontier', 'US airlines', ['flyfrontier.com']),
    23: ('Allegiant', '23-allegiant', 'US airlines', ['allegiantair.com']),
    24: ('Atmos Rewards', '24-atmos-rewards', 'US airlines', ['alaskaair.com', 'atmosrewards.com', 'hawaiianairlines.com']),
    25: ('Aeroplan', '25-aeroplan', 'Partner airlines', ['aircanada.com']),
    26: ('Flying Blue', '26-flying-blue', 'Partner airlines', ['flyingblue.com', 'flyingblue.us', 'airfrance.com', 'airfrance.us', 'klm.com', 'klm.us', 'airfranceklm.com']),
    27: ('British Airways', '27-british-airways', 'Partner airlines', ['britishairways.com']),
    28: ('Iberia', '28-iberia', 'Partner airlines', ['iberia.com']),
    29: ('Aer Lingus', '29-aer-lingus', 'Partner airlines', ['aerlingus.com']),
    30: ('Qatar Airways', '30-qatar-airways', 'Partner airlines', ['qatarairways.com']),
    31: ('Emirates', '31-emirates', 'Partner airlines', ['emirates.com']),
    32: ('Singapore', '32-singapore', 'Partner airlines', ['singaporeair.com']),
    33: ('Cathay', '33-cathay', 'Partner airlines', ['cathaypacific.com', 'asiamiles.com']),
    34: ('Etihad', '34-etihad', 'Partner airlines', ['etihad.com']),
    35: ('Turkish', '35-turkish', 'Partner airlines', ['turkishairlines.com']),
    36: ('LifeMiles', '36-lifemiles', 'Partner airlines', ['lifemiles.com']),
    37: ('ANA', '37-ana', 'Partner airlines', ['ana.co.jp']),
    38: ('EVA Air', '38-eva-air', 'Partner airlines', ['evaair.com']),
    39: ('Qantas', '39-qantas', 'Partner airlines', ['qantas.com', 'qantasnewsroom.com.au']),
    40: ('Air New Zealand', '40-air-new-zealand', 'Partner airlines', ['airnewzealand.com', 'airnewzealand.co.nz']),
    41: ('Virgin Australia', '41-virgin-australia', 'Partner airlines', ['virginaustralia.com', 'velocityfrequentflyer.com']),
    42: ('Finnair', '42-finnair', 'Partner airlines', ['finnair.com']),
    43: ('SAS', '43-sas', 'Partner airlines', ['flysas.com', 'sasgroup.net']),
    44: ('Air India', '44-air-india', 'Partner airlines', ['airindia.com']),
    45: ('Korean Air', '45-korean-air', 'Partner airlines', ['koreanair.com']),
    46: ('LATAM', '46-latam', 'Partner airlines', ['latamairlines.com']),
    47: ('Virgin Atlantic', '47-virgin-atlantic', 'Partner airlines', ['virginatlantic.com']),
    48: ('TAP Air Portugal', '48-tap-air-portugal', 'Partner airlines', ['flytap.com']),
    49: ('Aeromexico', '49-aeromexico', 'Partner airlines', ['aeromexico.com']),
    50: ('JAL', '50-jal', 'Partner airlines', ['jal.co.jp', 'jal.com']),
}

# Outside sources (blogs, trackers, tools) never appear in a line. Only hashes of their names live here, so this
# public file doesn't print them; the private runbook holds the list.
BLOCKED_SOURCE_HASHES = {
    '0173e6a60278065a', '01e3e50955587a87', '0616e2111a7e771d', '084c42b59ba31437', '08766d69822959dc', '08f0b4f5700aa896',
    '091b1d3a63ff72c7', '0aef9c179ab50139', '0e890daa6e15e235', '13083a18da933a1d', '13b53f391f530f2b', '1b47587cd6cc5b8a',
    '1d5ee67b1fcb6ea3', '27ec5b3fb3e29ea5', '2ba53a1855531505', '2c2bd3bf1895eb52', '2d4acbc2a851ec27', '2ec8a92249a4b3df',
    '305dfeea63c96ff4', '389f1e87c2ee9cc7', '398084d0da03ac91', '3a6be2bc534421bd', '3c56f9058c8bcc91', '41b2e25d1178b9c6',
    '41c29ad807462a7c', '444246b99fa2a7b7', '45ba1c044fd89e8a', '47cad0dc1f698ec6', '49c1b836c1ef2ad1', '4fcbe2f263cf457e',
    '4fd3406dc33740d0', '51991f1144a06e56', '540594125e937bdf', '565c1ce2ec5dffb3', '59aeb8d8c273ac2a', '6189e6a24519638a',
    '699433e73ecc7c3f', '6ba8ca32a7cf63a0', '6ef7145a7c77d8c5', '72d12937a2d7d915', '730f2f96b2c31e03', '731eb52fddfb8a1e',
    '751fa8fb34d8579e', '7727a38f283c6e18', '7a1cc54740e764d7', '7b4516376c958e87', '7bba6ffa897405da', '7dfff59b15251dc8',
    '7f1b71190b354479', '81965a2f5d3810e5', '83ccc96b68d50cae', '87a85e6d65020b80', '8de98cdb27d78bfc', '9064fbc0ffdd85b1',
    '9149cf967b6e9961', '9521f6f75b53cb40', '95ec579f46a2c4b0', '95f3e4b198639d6e', '97e5166a1cd1f044', '98aef69ac7a704f5',
    '9b1e539314dff0ea', 'a026f41ccf018f0c', 'a1f45b49ee27c4f8', 'a2457c412a95b583', 'a3ac7ba6a7988134', 'a4c52349c836b845',
    'a5072a170591fd42', 'a8db2c3a37e5d90a', 'a9f758a4a8086950', 'aae7952611e49711', 'aecfbbff8a9a9a77', 'b257c06be5423578',
    'b3c4566ee9be6a2a', 'b4649df183794963', 'b8ac9b056a7af810', 'b90ebe30a9dc6eb3', 'bba105eebabc6bed', 'bc114a6bcf2b0626',
    'c3731ecb02d98c32', 'c8937d50a7cec481', 'c9c0e3e5c80b1367', 'cb2cbf2ca905781e', 'ce918f4bbe31ea7a', 'cf12ca66c04abe63',
    'd3cc10edc356a870', 'd46149f0660ae830', 'd683b7a537a8dd06', 'd71abdb391f1e7a0', 'd7f9f0342bbe8bc7', 'dccd15b6c884c59f',
    'dd40953f0058e61b', 'df8ac3def98c0b4a', 'ef67da5c99520ed4', 'efd843ebf8e2b29a', 'f237496df89c0009', 'f3cd1d004c48ebd9',
    'f4c2bf5ceeda1ba3', 'f97696f7407ffeef', 'fa0d5569671023b8', 'fb8ecea1504edde4', 'ff0406e14adbce13',
}

def _norm(s):
    return re.sub(r'\s+', ' ', re.sub(r'[^a-z0-9]+', ' ', s.lower())).strip()

def _h(s):
    return hashlib.sha256(s.encode()).hexdigest()[:16]

MONTHS = 'Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec'
RULES = [
    # (pattern, flags, why)
    (r'[\u2014\u2013\u2015]', 0, 'em or en dash'),
    (r'[!?\u2026"\u201c\u201d\u2018\u2019*#@|\\~`^<>{}\[\]]', 0, 'punctuation the house style does not use'),
    (r'->|=>|\u2192', 0, 'arrow: write "from X to Y"'),
    (r'[\U0001F000-\U0001FAFF\u2600-\u27BF]', 0, 'emoji'),
    (r'https?://|www\.|\.(com|net|org|co|aero|io)\b', re.I, 'web address'),
    (r'^(use|switch|move|pay|call|ask|apply|sign up|make sure|don\'?t|do not|never|always|check|consider|look for|avoid|buy|get|keep|try|start|stop|put|set|choose|pick|book|transfer|register|enroll|join|earn|redeem|grab|snag|lock in|act|hurry|read|review|compare|confirm|request|plan|remember|note|see|go|head)\b', re.I, 'starts with an order'),
    (r'\b(you|your|yours)\b', re.I, 'second person: lines state facts'),
    (r'\b(should|must|need to|needs to|recommend\w*|best|worst|worth|value|values|valued|cents?|cpp)\b|\u00a2', re.I, 'advice or valuation'),
    (r'\b(deals?|steal|sweet ?spots?|hacks?|tricks?|loopholes?|secrets?|glitch\w*|mistake fares?|error fares?|free money|no[- ]brainer|bonanza|jackpot|bargain)\b', re.I, 'deal or trick framing'),
    (r'\b(guarante\w*|risk[- ]free|no risk|maximi[sz]\w*|saves?|savings)\b', re.I, 'promise or banned word'),
    (r'\b(great|amazing|incredible|huge|massive|insane|lucrative|fantastic|awesome|unbelievable|excellent|phenomenal|terrible|awful|horrible|gutted|nerf\w*|scam\w*|rip-?off|generous|stingy|disappointing|exciting|thrilled?)\b', re.I, 'opinion word'),
    (r'\bdevalu\w*', re.I, 'judgment word: state the change instead'),
    (r'\b(today|tonight|tomorrow|yesterday|soon|shortly|now|recently|just|currently)\b|\b(this|next|last)\s+(week|weekend|month|year)\b', re.I, 'relative date: use a specific date'),
    (r'\b(rumou?rs?|rumou?red|reportedly|expected|likely|probably|could|might|perhaps|seems?|apparently|speculat\w*)\b|\bmay\b(?!\s+\d)', re.I, 'speculation'),
    (r'\b(we|our|ours)\b|First Officer|UpNonStop|\bthe desk\b', re.I, 'the desk speaking about itself'),
    (r'\bus\b', 0, 'the desk speaking about itself'),
    (r'\b(done|switched|flipped|marked|executed)\b', re.I, 'account-action verb'),
    (r'\bAI\b|\bA\.I\.', 0, 'AI in client copy'),
    (r'\b(audit|beta)\b', re.I, 'house word'),
    (r'\b(cards?|cardmembers?|cardholders?|welcome offers?|sign-?up bonus\w*|bonus offers?|annual fees?|approval|APR|credit score|credit report|loans?|lending|financing|IRS|1099|deduct\w*)\b', re.I, 'card, credit or tax topic: not ticker news'),
    (r'\b(two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety|hundred|thousand|double|triple|quadruple|half)\b', re.I, 'number word: use numerals'),
    (r'(?<!capital )(?<!ihg )\bone\b(?! rewards| world)', re.I, 'number word: use numerals'),
    (r'\b(January|February|March|April|June|July|August|September|October|November|December|Sept)\b', 0, 'month: use Jan, Feb, Mar and so on'),
    (r'(?<!\d)%', 0, 'percent without a number'),
    (r'\s{2,}|^\s|\s$', 0, 'spacing'),
    (r'\.$', 0, 'no closing period'),
]
_RULES = [(re.compile(p, f), why) for p, f, why in RULES]
END_WORDS = re.compile(r'\b(through|until|thru|closes?|ends?|expires?|by)\s+(' + MONTHS + r')\s+\d{1,2}\b')
DATED = re.compile(r'\b(' + MONTHS + r')\s+\d{1,2}\b|\b20\d\d\b|\bQ[1-4]\b|\b(spring|summer|fall|winter)\b', re.I)

def lint(text, announced=False, ends=None, source_texts=()):
    """Return the reasons a line can't go live. An empty list means it passes."""
    why = []
    if not isinstance(text, str) or not text:
        return ['empty line']
    if len(text) < MIN_LEN or len(text) > MAX_LEN:
        why.append('length %d: keep it %d to %d characters' % (len(text), MIN_LEN, MAX_LEN))
    if not re.match(r'^[A-Z0-9$]', text):
        why.append('starts with a capital letter, a numeral or $')
    if re.search(r'[^\x20-\x7e]', text):
        why.append('plain characters only')
    for rx, w in _RULES:
        if rx.search(text) and w not in why:
            why.append(w)
    toks = _norm(text).split()
    for n in range(1, 6):
        for i in range(len(toks) - n + 1):
            g = toks[i:i + n]
            if _h(' '.join(g)) in BLOCKED_SOURCE_HASHES or (n > 1 and _h(''.join(g)) in BLOCKED_SOURCE_HASHES):
                why.append('names an outside source')
                break
        else:
            continue
        break
    if announced and not DATED.search(text):
        why.append('an announced change says when it starts')
    if END_WORDS.search(text) and not ends:
        why.append('the line names an end date: set "ends"')
    for src in source_texts:
        s = _norm(src).split()
        grams = {' '.join(s[i:i + 6]) for i in range(len(s) - 5)}
        if any(' '.join(toks[i:i + 6]) in grams for i in range(len(toks) - 5)):
            why.append('copies 6 or more words in a row from the source page: use our own words')
            break
    return why

def _date(s, field):
    try:
        return dt.date.fromisoformat(s)
    except Exception:
        raise ValueError('%s is not a YYYY-MM-DD date: %r' % (field, s))

def _today(arg):
    if arg:
        return _date(arg, '--today')
    try:
        from zoneinfo import ZoneInfo
        return dt.datetime.now(ZoneInfo('America/New_York')).date()
    except Exception:
        return dt.date.today()

def _host_ok(url, ids):
    try:
        u = urlparse(url)
    except Exception:
        return False
    if u.scheme != 'https' or not u.hostname:
        return False
    host = u.hostname.lower()
    for pid in ids:
        for d in ROSTER[pid][3]:
            if host == d or host.endswith('.' + d):
                return True
    return False

def load_feed(path):
    if not os.path.exists(path):
        return {'schema': 1, 'updated': None, 'programs': {}, 'lines': []}
    with open(path, encoding='utf-8') as f:
        return json.load(f)

def _still_open(ln, today):
    """True when the line's end date is today or later."""
    if not ln.get('ends'):
        return False
    return _date(ln['ends'], 'ends') >= today

def prune(feed, today):
    keep, gone = [], []
    oldest = today - dt.timedelta(days=WINDOW_DAYS - 1)
    for ln in feed['lines']:
        d = _date(ln['date'], 'date')
        e = _date(ln['ends'], 'ends') if ln.get('ends') else None
        if e and e < today:
            gone.append((ln, 'ended %s' % ln['ends']))
        elif d < oldest and not _still_open(ln, today):
            gone.append((ln, 'older than %d days' % WINDOW_DAYS))
        else:
            keep.append(ln)
    by_p = {}
    for ln in sorted(keep, key=lambda l: (l['date'], l['key']), reverse=True):
        by_p.setdefault(ln['program'], []).append(ln)
    keep = []
    for pid, lst in by_p.items():
        keep += lst[:MAX_PER_PROGRAM]
        gone += [(l, 'more than %d lines for %s' % (MAX_PER_PROGRAM, ROSTER[pid][0])) for l in lst[MAX_PER_PROGRAM:]]
    feed['lines'] = keep
    return gone

def finish(feed, today):
    feed['schema'] = 1
    feed['updated'] = today.isoformat()
    feed['lines'].sort(key=lambda l: (l['date'], -l['program'], l['key']), reverse=True)
    used = sorted({l['program'] for l in feed['lines']})
    feed['programs'] = {str(p): {'n': ROSTER[p][0], 'f': ROSTER[p][1], 'c': ROSTER[p][2]} for p in used}
    feed['about'] = ('Program news for the ticker, one line per program per day, kept 21 days. '
                     'A line whose end date is still ahead stays until that date. '
                     'Each fact was confirmed on the program\'s own site. Written by tools/desk_chatter.py.')
    return feed

def write_feed(feed, path):
    os.makedirs(os.path.dirname(path) or '.', exist_ok=True)
    with open(path, 'w', encoding='utf-8') as f:
        json.dump({k: feed[k] for k in ('schema', 'updated', 'about', 'programs', 'lines')}, f, indent=1, ensure_ascii=True)
        f.write('\n')

def check_candidate(c, today, feed):
    why = []
    req = ('key', 'program', 'pillar', 'text', 'date', 'evidence')
    for k in req:
        if k not in c:
            why.append('missing %s' % k)
    if why:
        return why
    if not re.fullmatch(r'[a-z0-9][a-z0-9-]{4,79}', str(c['key'])):
        why.append('key: lowercase letters, digits and hyphens, 5 to 80 characters')
    if c['program'] not in ROSTER:
        why.append('program %r is not one of the 50 on the site' % c['program'])
        return why
    if c['pillar'] not in PILLARS:
        why.append('pillar is one of E, B, R, L')
    try:
        d = _date(c['date'], 'date')
        if d > today:
            why.append('date is after today')
        ends_open = False
        if c.get('ends'):
            e = _date(c['ends'], 'ends')
            if e < d:
                why.append('ends is before date')
            if e < today:
                why.append('already ended')
            ends_open = e >= today
        if d < today - dt.timedelta(days=WINDOW_DAYS - 1) and not ends_open:
            why.append('date is outside the 21-day window')
    except ValueError as err:
        why.append(str(err))
    partners = c.get('partners') or []
    if any(p not in ROSTER for p in partners):
        why.append('a partner is not one of the 50 on the site')
        partners = [p for p in partners if p in ROSTER]
    ev = c.get('evidence') or {}
    page = ''
    if not _host_ok(ev.get('url', ''), [c['program']] + partners):
        why.append('evidence is not on the program\'s own site (or a named partner\'s)')
    qs = ev.get('quote') or ''
    qs = [q for q in (qs if isinstance(qs, list) else [qs])]     # one quote, or a few from the same page
    if not qs or any(not isinstance(q, str) or not (12 <= len(q) <= 600) for q in qs):
        why.append('evidence quote: 12 to 600 characters each, copied exactly from the page')
    qs = [q for q in qs if isinstance(q, str)]
    if ev.get('page_file'):
        try:
            with open(ev['page_file'], encoding='utf-8', errors='replace') as f:
                page = f.read()
            flat = re.sub(r'\s+', ' ', page)
            for q in qs:
                if re.sub(r'\s+', ' ', q).strip() not in flat:
                    why.append('evidence quote is not on the page text that was read: "%s"' % q[:60])
        except OSError:
            why.append('page_file can\'t be read')
    else:
        why.append('evidence page_file is missing: save the page text that was read')
    why += lint(c['text'], bool(c.get('announced')), c.get('ends'), [page] + qs)
    for ln in feed['lines']:
        if ln['program'] == c['program'] and ln['date'] == c['date'] and ln['key'] != c['key']:
            why.append('one line per program per day: %s already has "%s" for %s; combine them' % (ROSTER[c['program']][0], ln['text'], c['date']))
    return why

def merge(feed, cands, today):
    accepted, rejected = [], []
    for c in cands:
        why = check_candidate(c, today, feed)
        if why:
            rejected.append({'candidate': c, 'why': why})
            continue
        line = {'key': c['key'], 'program': c['program'], 'pillar': c['pillar'], 'text': c['text'],
                'date': c['date'], 'ends': c.get('ends') or None, 'announced': bool(c.get('announced'))}
        old = next((l for l in feed['lines'] if l['key'] == c['key']), None)
        if old:
            line['date'] = min(old['date'], line['date'])     # a fact reported again keeps the day it was first learned
            feed['lines'].remove(old)
        feed['lines'].append(line)
        accepted.append({'line': line, 'evidence': {k: v for k, v in c['evidence'].items() if k != 'page_file'},
                         'updated_existing': bool(old)})
    return accepted, rejected

def choose(feed, today):
    """What the banner shows: the newest live line per program, one pill per program. Mirrors assets/fo-chatter.js."""
    oldest = today - dt.timedelta(days=WINDOW_DAYS - 1)
    best = {}
    for ln in feed['lines']:
        d = _date(ln['date'], 'date')
        ended = ln.get('ends') and _date(ln['ends'], 'ends') < today
        open_end = ln.get('ends') and _date(ln['ends'], 'ends') >= today
        if d > today or ended or (d < oldest and not open_end):
            continue
        cur = best.get(ln['program'])
        if cur is None or ln['date'] > cur['date']:
            best[ln['program']] = ln
    return sorted(best.values(), key=lambda l: (l['date'], l['program']), reverse=True)

def check_feed(feed, today, root='.'):
    errs = []
    if feed.get('schema') != 1:
        errs.append('schema is not 1')
    try:
        upd = _date(feed.get('updated') or '', 'updated')
        if upd > today:
            errs.append('updated is after today')
    except ValueError as e:
        errs.append(str(e))
    keys = set()
    for ln in feed.get('lines', []):
        tag = ln.get('key', '?')
        for k in ('key', 'program', 'pillar', 'text', 'date', 'ends', 'announced'):
            if k not in ln:
                errs.append('%s: missing %s' % (tag, k))
        if tag in keys:
            errs.append('%s: duplicate key' % tag)
        keys.add(tag)
        if ln.get('program') not in ROSTER:
            errs.append('%s: unknown program' % tag)
            continue
        if ln.get('pillar') not in PILLARS:
            errs.append('%s: bad pillar' % tag)
        p = feed.get('programs', {}).get(str(ln['program']))
        if p != {'n': ROSTER[ln['program']][0], 'f': ROSTER[ln['program']][1], 'c': ROSTER[ln['program']][2]}:
            errs.append('%s: programs map does not match the roster' % tag)
        logo = os.path.join(root, 'img', 'hero', 'prog', ROSTER[ln['program']][1] + '.jpg')
        if os.path.isdir(os.path.join(root, 'img', 'hero', 'prog')) and not os.path.exists(logo):
            errs.append('%s: logo file missing (%s)' % (tag, logo))
        try:
            d = _date(ln['date'], 'date')
            if d > today:
                errs.append('%s: date after today' % tag)
            if ln.get('ends') and _date(ln['ends'], 'ends') < d:
                errs.append('%s: ends before date' % tag)
        except (ValueError, KeyError) as e:
            errs.append('%s: %s' % (tag, e))
        for w in lint(ln.get('text', ''), bool(ln.get('announced')), ln.get('ends')):
            errs.append('%s: %s ("%s")' % (tag, w, ln.get('text')))
    same_day = {}
    for ln in feed.get('lines', []):
        same_day.setdefault((ln.get('program'), ln.get('date')), []).append(ln.get('key'))
    for (p, d), ks in same_day.items():
        if len(ks) > 1:
            errs.append('%s on %s has %d lines: combine them' % (ROSTER.get(p, ('?',))[0], d, len(ks)))
    raw = json.dumps(feed)
    if len(raw) > 65536:
        errs.append('feed over 64 KB')
    return errs

def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    ap.add_argument('cmd', choices=['merge', 'prune', 'check', 'show', 'lint'])
    ap.add_argument('text', nargs='?')
    ap.add_argument('--feed', default=FEED)
    ap.add_argument('--candidates')
    ap.add_argument('--today')
    ap.add_argument('--log')
    a = ap.parse_args(argv)
    try:
        today = _today(a.today)
    except ValueError as e:
        print(e); return 2
    if a.cmd == 'lint':
        why = lint(a.text or '')
        print('ok' if not why else '\n'.join(why)); return 1 if why else 0
    root = os.path.dirname(os.path.dirname(os.path.abspath(a.feed))) if os.path.dirname(a.feed) else '.'
    feed = load_feed(a.feed)
    if a.cmd == 'check':
        errs = check_feed(feed, today, root)
        shown = choose(feed, today)
        print('%d lines, %d programs in the banner, updated %s' % (len(feed.get('lines', [])), len(shown), feed.get('updated')))
        for e in errs:
            print('  FAIL', e)
        print('check: %s' % ('ok' if not errs else '%d problem(s)' % len(errs)))
        return 1 if errs else 0
    if a.cmd == 'show':
        for ln in choose(feed, today):
            print('%-16s %s %s  %s%s' % (ROSTER[ln['program']][0], PILLARS[ln['pillar']].upper().ljust(6), ln['date'], ln['text'], '  [Announced]' if ln['announced'] else ''))
        return 0
    log = {'today': today.isoformat(), 'accepted': [], 'rejected': [], 'pruned': []}
    if a.cmd == 'merge':
        if not a.candidates:
            print('--candidates is required'); return 2
        try:
            with open(a.candidates, encoding='utf-8') as f:
                cands = json.load(f)
            assert isinstance(cands, list)
        except Exception as e:
            print('candidates file: %s' % e); return 2
        log['accepted'], log['rejected'] = merge(feed, cands, today)
    log['pruned'] = [{'line': l, 'why': w} for l, w in prune(feed, today)]
    finish(feed, today)
    errs = check_feed(feed, today, root)
    if errs:
        print('not written, the merged feed fails its check:')
        for e in errs:
            print('  FAIL', e)
        return 1
    write_feed(feed, a.feed)
    if a.log:
        with open(a.log, 'w', encoding='utf-8') as f:
            json.dump(log, f, indent=1)
    for x in log['accepted']:
        print('  + %s %s: %s' % (ROSTER[x['line']['program']][0], x['line']['date'], x['line']['text']))
    for x in log['rejected']:
        print('  x %s: %s' % (x['candidate'].get('key'), '; '.join(x['why'])))
    for x in log['pruned']:
        print('  - %s: %s (%s)' % (x['line']['key'], x['line']['text'], x['why']))
    print('%s: %d accepted, %d rejected, %d removed; %d lines, %d programs in the banner' % (
        a.cmd, len(log['accepted']), len(log['rejected']), len(log['pruned']), len(feed['lines']), len(choose(feed, today))))
    return 0

if __name__ == '__main__':
    sys.exit(main())
