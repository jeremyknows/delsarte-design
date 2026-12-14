"""Assemble one offline comparison. Standard library only, Python 3.10+."""
import argparse
from html import escape
import json
from pathlib import Path
import re

ROOT = Path(__file__).resolve().parents[1]
KIT = ROOT/'kit'
NUMBERS = {str(i) for i in range(1,22)}
CONFIDENCE = ('stated by the owner', 'read from the page', 'inferred', 'unknown')
POLICY = ("default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; "
          "img-src data: blob:; font-src data:; media-src data: blob:; frame-src 'none'; "
          "base-uri 'none'; form-action 'none'; object-src 'none'")
def read(path):
    return path.read_text(encoding='utf-8')

def text(value, field):
    if not isinstance(value,str) or not value.strip():
        raise ValueError('Supply plain text for '+field)
    return escape(value.strip())

def reference(n):
    tool = read(ROOT/'references'/'pillars'/f'{int(n):02}.md')
    title = tool.splitlines()[0].removeprefix('# ')
    body = tool.split('\n## Sources\n',1)[1]
    refs = ''.join('<li>'+escape(line.removeprefix('- '))+'</li>'
                   for line in body.splitlines() if line.strip())
    if not refs:
        raise ValueError('Missing sources for pillar '+n)
    return escape(title),refs

def require_fields(obj, fields, path=''):
    if not isinstance(obj,dict):
        raise ValueError('Expected an object at '+(path or 'the root of the choices file'))
    for key in fields:
        if key not in obj:
            raise ValueError('Missing required field in the choices file: '+(path+'.' if path else '')+key)

def build(config, page):
    require_fields(config, ('name','purpose','confidence','evidence','repairs','try','layers','declined'))
    layers, declined = config['layers'],config['declined']
    if not isinstance(layers,dict) or not isinstance(declined,dict):
        raise ValueError('Use objects keyed by pillar number for layers and declined')
    if set(layers) & set(declined) or set(layers) | set(declined) != NUMBERS:
        raise ValueError('Account for numbers 1 to 21 exactly once across layers and declined')
    if config['confidence'] not in CONFIDENCE:
        raise ValueError('confidence must be one of '+', '.join(CONFIDENCE))
    if config['confidence']=='unknown' and layers:
        raise ValueError('Unknown purpose permits repairs only. Decline all 21 for now.')
    if not isinstance(config['purpose'],str) or len(config['purpose'])>300:
        raise ValueError('Use one short purpose line (300 characters or less)')
    name = text(config['name'],'name')
    applied, skipped, active, attrs = [], [], [], []
    for n in sorted(NUMBERS,key=int):
        title,refs = reference(n)
        if n in declined:
            why = text(declined[n],'reason '+n)
            skipped.append(f'<li><b>{title}</b><p>{why}</p></li>')
            continue
        layer = layers[n]
        require_fields(layer, ('line','check'), 'layers.'+n)
        effect = text(layer['line'],'line '+n)
        check = text(layer['check'],'check '+n)
        target = text(layer['target'],'target '+n) if 'target' in layer else ''
        enabled = n!='16'
        if enabled:
            active.append(n)
        choices = layer.get('choices',{})
        select = ''
        if 'choices' in layer:
            if not isinstance(choices,dict) or len(choices)<2 or not all(
                    re.fullmatch('[a-z][a-z0-9-]*',key) for key in choices):
                raise ValueError('Give at least two named choices with lower-case keys for '+n)
            attrs.append(f'data-choice-{n}="{next(iter(choices))}"')
            options = ''.join(f'<option value="{k}">{text(v,"choice")}</option>' for k,v in choices.items())
            select = f'<select data-pillar="{n}" aria-label="Alternative for {title}">{options}</select>'
        short = title.rsplit(' (',1)[0] if n!='16' else title
        applied.append(f"""<div class="layer">
<label><input type="checkbox" value="{n}" data-title="{short}" data-target="{target}" aria-describedby="p{n}" {'checked' if enabled else ''}>
<span class="knob"></span><span class="law">{title}</span></label>
<p id="p{n}">{effect}</p>{select}
<details><summary>Check &amp; sources</summary><p>{check}</p><ul>{refs}</ul></details></div>""")
    values = {key:text(config[key],key) for key in ('purpose','confidence','evidence','repairs','try')}
    values.update(name=name,used=str(len(active)),n=str(len(skipped)),disabled='' if applied else 'disabled',
                  empty='' if skipped else 'disabled',tap=''.join(applied),skip=''.join(skipped))
    controls = re.sub(r'\{(\w+)\}|<!--(tap|skip)-->',lambda m:values[m[1] or m[2]],read(KIT/'owner.html'))
    root = re.search(r'<html\b[^>]*>',page,re.I)
    if not root or re.search(r'\sdata-(?:delsarte|laws|available|choice-\d+)\b',root.group(),re.I):
        raise ValueError('Use an explicit html element and reserve kit attributes')
    attrs.extend(['data-delsarte', 'data-laws="'+' '.join(active)+'"', 'data-available="'+' '.join(layers)+'"'])
    page = re.sub(r'<html\b',lambda _: '<html '+' '.join(attrs),page,count=1,flags=re.I)
    # Never interpolate page code into the control document.
    script = '<script>'+read(KIT/'sheet.js')+'</script>'
    close = list(re.finditer(r'</(?:body|html)\s*>',page,re.I))
    pos = next((m.start() for m in reversed(close) if m[0].lower().startswith('</body')),close[-1].start() if close else len(page))
    page = page[:pos]+script+page[pos:]
    return f"""<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex,nofollow">
<meta http-equiv="Content-Security-Policy" content="{POLICY}">
<title>{name} · Delsarte Design preview</title><style>{read(KIT/'owner.css')}</style></head>
<body style="--total:{max(1,len(applied))}">
<div id="extent" aria-hidden="true"></div><div id="view">
{controls}
<noscript><style>
.tools,.lead button,.layer .knob,.layer input,#how,.layer select,#copy {{display:none}}
#score[hidden],#declines[hidden] {{display:block!important}}
#score {{max-height:40vh}}
</style><p>Static copy. Comparison needs scripts. Read the sources above.</p></noscript>
<iframe id="page" sandbox="allow-scripts" title="{name}" srcdoc="{escape(page)}"></iframe>
</div><script>{read(KIT/'owner.js')}</script></body></html>
"""

def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument('config',type=Path)
    ap.add_argument('page',type=Path)
    ap.add_argument('output',type=Path)
    options = ap.parse_args()
    if options.output.resolve() in (options.page.resolve(),options.config.resolve()):
        ap.error('Use a separate output file')
    try:
        body = build(json.loads(read(options.config)),read(options.page))
    except (ValueError,KeyError,TypeError,OSError) as e:
        ap.error(str(e))
    options.output.write_text(body,encoding='utf-8')

if __name__=='__main__':
    main()
