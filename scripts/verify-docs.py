#!/usr/bin/env python3
"""TrustSign docs-only consistency checks (not application tests).
Run from any cwd: python scripts/verify-docs.py
Requires Python 3.10+ and PyYAML, or --js-yaml with an existing Node.js js-yaml package.
Optional: --baseline /path/to/prior/TrustSign-Docs to check catalog/AC identity.
Update fixed roadmap counts only by approved scope change; current slice contract counts
must be revised on activation of physical schema/API. No server, DB, signing or PoC is run.
"""
from pathlib import Path
from collections import Counter
import argparse,hashlib,json,os,re,runpy,subprocess,sys
sys.dont_write_bytecode=True
from progress import validate_progress, journal_section, next_mvp, SETUP, backend_done
if hasattr(sys.stdout,'reconfigure'):sys.stdout.reconfigure(encoding='utf-8')
R=Path(__file__).resolve().parents[1]
arg=argparse.ArgumentParser();arg.add_argument('--baseline',type=Path);arg.add_argument('--json-out',type=Path);arg.add_argument('--js-yaml',action='store_true',help='Use an existing js-yaml package via Node instead of PyYAML');args=arg.parse_args()
def parse_yaml(path):
 if args.js_yaml:
  # Safe data schema only. No package installation or network access.
  script='''const y=require("js-yaml"), fs=require("node:fs");
  const parse=y.loadAll && y.DEFAULT_SAFE_SCHEMA ? y.safeLoad : y.load;
  console.log(JSON.stringify(parse(fs.readFileSync(0,"utf8"),{schema:y.JSON_SCHEMA})));'''
  proc=subprocess.run(['node','-e',script],input=path.read_bytes(),stdout=subprocess.PIPE,check=True)
  return json.loads(proc.stdout)
 try:import yaml
 except ImportError:raise SystemExit('Use Python with PyYAML or --js-yaml with existing js-yaml. Nên installs missing dependencies.')
 return yaml.safe_load(path.read_text(encoding='utf-8'))
checks=0;errors=[]
def ck(ok,msg):
 global checks
 checks+=1
 if not ok:errors.append(str(msg))
def j(p):return json.loads((R/p).read_text(encoding='utf-8'))
def records(rows,key,label):
 d={x[key]:x for x in rows};ck(len(d)==len(rows),f'{label}: duplicate ID')
 return d
def eq(a,b,msg):ck(a==b,msg)
def same(a,b,msg):eq(set(a),set(b),msg)
def exists(path,msg):ck((R/path).exists(),msg+': '+str(path))
F=records(j('docs/generated/features.json')['features'],'id','features')
MH=j('docs/generated/feature-context-manifest.json');M=records(MH['features'],'feature_id','manifest')
S=records(j('docs/generated/screens.json'),'id','screens')
W=records(j('docs/generated/flows.json'),'id','flows')
D=records(j('docs/generated/feature-data-api-registry.json')['features'],'feature_id','feature data map')
U=records(j('docs/generated/ui-acceptance.json')['acceptance'],'id','UI AC')
SO=j('docs/system/schema-registry.json');T=records(SO['tables'],'name','tables')
OR=j('docs/system/operation-registry.json');O=records(OR['operations'],'id','operations')
EV=records(OR['events'],'name','events')
eq(len(F),148,'Expected 148 approved roadmap feature IDs')
eq(len({f['module'] for f in F.values()}),22,'Expected 22 logical modules')
eq(Counter(f['phase'] for f in F.values()),Counter({'P0':41,'P1':43,'P2':53,'P3':11}),'Roadmap phase counts')
same(F,M,'Feature/manifest IDs');same(F,D,'Feature/data-map IDs')
eq(len(S),60,'Expected 60 screen IDs (59 product + S00)');ck('S00' in S and not S['S00']['feature_ids'],'Technical S00 not a product feature')
eq(len(W),47,'Expected 47 workflow IDs')
eq(len(U),224,'Expected 224 UI AC IDs')
acs=[];rank={i:m['implementation_rank'] for i,m in M.items()}
try:validate_progress(MH)
except ValueError as err:ck(False,err)
same(rank.values(),range(1,len(F)+1),'Ranks must cover 1..148')
eq(len(set(rank.values())),len(rank),'Unique implementation ranks')
for i,f in F.items():
 ck(re.fullmatch(r'F\d\d-\d\d',i) is not None,'Feature ID format: '+i)
 p=R/'docs'/f['dir']
 exists(p/'technical-spec.md','Feature '+i)
 txt=(p/'technical-spec.md').read_text(encoding='utf-8') if (p/'technical-spec.md').exists() else ''
 ck(bool(f['acceptance_ids']),i+' nonempty ACs')
 for sid in f['screens']:
  ck('[Screen '+sid+' · ' in txt.partition('## Giao diện')[2],i+' screen link missing '+sid)
 for a in f['acceptance_ids']:
  ck(a.startswith('AC-'+i+'-') and a in txt,i+' missing/misowned AC '+a)
  acs.append(a)
 m=M[i];d=D[i];same(f['acceptance_ids'],m['acceptance_ids'],i+' AC manifest mismatch')
 same(f['screens'],m['all_screen_ids'],i+' manifest screen mismatch');same(f['flows'],m['all_flow_ids'],i+' manifest flow mismatch')
 eq(f['phase'],m['target_phase'],i+' phase mismatch');eq(f['phase'],d['phase'],i+' data-map phase mismatch')
 eq(f['activation_slice'],m['slice'],i+' activation mismatch');eq(m['slice'],d['activation_slice'],i+' data-map slice mismatch')
 eq(m['module_id'],f['module'],i+' module mismatch')
 eq(m['feature_entry'],(p/'technical-spec.md').relative_to(R).as_posix(),i+' spec path mismatch')
 edge=txt.partition('## Ca kiểm thử')[2]
 for ac in f['acceptance_ids']:ck(ac in edge,i+' missing test reference '+ac)
 ck('docs/system/security-invariants.md' in m['security'],i+' missing security context')
 if m['status']=='PRIMARY_CURRENT_SCOPE':
  for ac in f['acceptance_ids']:
   ck(any(ac in line and 'TC-'+i in line for line in edge.splitlines()),i+' missing TC for '+ac)
  for prefix,src in [('TC-',edge),('T-',txt)]:
   ids=re.findall(r'^(?:\| |- )('+prefix+i+r'-\d+)\b',src,re.M)
   ck(bool(ids) and len(ids)==len(set(ids)),i+' missing or duplicate '+prefix+' IDs')
  for op in m['operation_ids']:ck(op in txt,i+' spec missing active operation '+op)
  ck(m['test_paths'].get('actual') or m['test_paths'].get('proposed'),i+' active test paths missing')
  for state in ('actual','proposed'):
   for test in m['test_paths'].get(state,[]):
    ck(Path(test).parent.as_posix()=='apps/api/test' and test.endswith('.test.mjs'),i+' unexpected backend test path '+test)
    ck(Path(test).name in edge,i+' test missing in edge-cases '+test)
    if state=='actual':exists(test,i+' missing observed test')
  for test in m['test_paths'].get('ui_actual',[]):
   ck(Path(test).parent.as_posix()=='apps/web/test' and test.endswith('.test.mjs'),i+' unexpected UI test path '+test)
   ck(Path(test).name in edge,i+' UI test missing in edge-cases '+test)
   exists(test,i+' missing observed UI test')
  if m['source_paths']['status']=='BACKEND_OBSERVED_UI_PROPOSED':
   for src in m['source_paths']['backend']+m['source_paths'].get('workers',[]):
    exists(src,i+' missing observed backend source')
 for area in ('backend','frontend'):
  for path in m['source_paths'][area]:
   ck(path.startswith('apps/'+('api' if area=='backend' else 'web')+'/src/') and '..' not in Path(path).parts,i+' invalid '+area+' mapping '+path)
   if m['source_paths']['status'].startswith('OBSERVED'):exists(path,i+' missing observed source')
 for k in f['screens']:ck(k in S and i in S[k]['feature_ids'],i+' nonreciprocal screen '+k)
 for link in m['flows']:
  k=link['id']
  ck(k in f['flows'] and k in W and link['path']=='docs/'+W[k]['path'],i+' wrong workflow context '+k)
 for k in f['flows']:ck(k in W and i in W[k]['feature_ids'],i+' nonreciprocal workflow '+k)
 # Original raw relationship candidates must remain discoverable, and every raw edge is typed.
 raw=m['dependency_refs_original'];rel=m['deferred_or_incremental_dependency_refs'];opt=[z['feature_id'] for z in rel]
 same(raw,f['explicit_dependency_refs'],i+' raw dependency candidate drift')
 eq(len(set(opt)),len(opt),i+' repeated optional/co-delivery edge')
 ck(not (set(opt)&set(m['hard_dependency_ids'])),i+' hard and optional classification overlap')
 for z in rel:ck(z['feature_id'] in raw and bool(z.get('reason','').strip()),i+' optional raw edge lacks rationale: '+z['feature_id'])
 for k in raw:ck(k in m['hard_dependency_ids'] or k in opt,i+' raw edge without classification '+k)
 for k in m['active_screen_ids']:
  ck(k in S and k in f['screens'],i+' unknown/context-unrelated screen '+k)
 deps=m['hard_dependency_ids'];eq(len(set(deps)),len(deps),i+' repeated hard dependency')
 for k in deps:ck(k in M and k!=i and rank[k]<rank[i],i+' invalid/predecessor-rank hard dependency '+k)
 for dep in raw:ck(dep in F,i+' unknown raw dependency '+dep)
 for k in m['required_support_capabilities']:ck(k in MH['support_capabilities'],i+' unknown support capability '+k)
 same(m['operation_ids'],d['current_operation_ids'],i+' operation mapping drift')
 for k in d['current_operation_ids']:ck(k in O,i+' unknown active operation '+k)
 if m.get('ui_delivery_status')=='UI_ACCEPTED':
  found=re.findall(r'\bUIAC-S\d+-\d+\b',journal_section(m,'ui'))
  for uiac in found:ck(uiac in U and U[uiac]['screen_id'] in f['screens'],i+' invalid manual UIAC '+uiac)
 for k in d['current_event_ids']:ck(k in EV,i+' unknown event '+k)
 for k in d['current_table_ids']:ck(k in T and i in T[k]['features'],i+' unknown or unlinked table '+k)
 same([v['section'] for v in m['database_sections']],d['current_table_ids'],i+' table mapping drift')
 if m['status']=='ROADMAP':
  ck(not m['operation_ids'] and not m['database_sections'] and not d['current_event_ids'],i+' future physical contract leaked')
eq(len(acs),205,'Expected 205 feature AC declarations')
eq(len(set(acs)),len(acs),'Feature AC IDs globally unique')
eq(sum(len(m['hard_dependency_ids']) for m in M.values()),481,'Expected 481 declared hard dependency edges (modify only with justified dependency change)')
# Strict predecessor ranks prove graph acyclic without external graph dependency.
# Current adopted user design language, checked as prompt text only, never rendered/implemented.
palette=j('docs/system/design-tokens.json')['palette']
required_prompt_colors=('primary','background','surface','onSurface','onSurfaceVariant','secondary','tertiary','outline','outlineVariant','aiAccent','focus')
known_colors={v.upper() for v in palette.values() if isinstance(v,str) and re.fullmatch(r'#[0-9a-fA-F]{6}',v)}
legacy_colors={'#F5F7FB','#1D4ED8','#172033','#6D28D9','#75859A','#2563EB'}
seen_ui=[]
for i,s in S.items():
 p=R/'docs'/s['path'];exists(p,'Screen '+i)
 txt=p.read_text(encoding='utf-8') if p.exists() else ''
 ck(s['route'] in txt,i+' screen route omitted')
 for heading in ['Layout','Interactions','Validation|Form validation','UI states|States','Responsive','Accessibility|Responsive / accessibility','Security surface','Permissions|Access and permissions','Acceptance']:
  ck(re.search(r'^## (?:'+heading+r')',txt,re.M),i+' missing screen section '+heading)
 for a in s['screen_ac_ids']:
  seen_ui.append(a);ck(a in U and U[a]['screen_id']==i and a in txt,i+' missing/misowned UI AC '+a)
 for f in s['feature_ids']:ck(f in F and i in F[f]['screens'],i+' nonreciprocal feature '+f)
 for k in s['operation_ids']:ck(k in O and O[k]['http_exposed'],i+' unknown active API '+k)
 for k in s['workflow_ids']:ck(k in W,i+' unknown flow '+k)
 for src in s['source_paths_proposed']:
  ck(src.startswith(('apps/web/src/pages/','apps/web/src/components/')),i+' unexpected page/component root')
  if src.startswith('apps/web/src/pages/'):
   ck(len(Path(src).parts)==6 and src.endswith('.tsx'),i+' expected pages/<domain>/<Page>.tsx')
  if 'Proposed frontend source:' in txt:ck(src in txt,i+' proposed source path differs from spec')
 for src in s['source_paths_actual']:exists(src,i+' missing actual UI source')
 for key in s['screen_ac_ids']:
  if key in U:
   ck(any(key in line and U[key]['criterion'] in line for line in txt.splitlines()),i+' UI AC wording drift '+key)
 for k in s['operation_ids']:
  if k in O:
   ck(k in txt and O[k]['path'] in txt,i+' screen action missing '+k)
 for fid in re.findall(r'^## Stitch (F\d\d-\d\d)$',txt,re.M):
  ck(fid in M and i in M[fid]['active_screen_ids'],i+' brief outside activated region '+fid)
 if i!='S00' and not s['operation_ids']:ck(not s['permissions'],i+' roadmap hints wrongly active')
same(seen_ui,U,'UI AC coverage');eq(len(seen_ui),len(U),'UI AC unique membership')
eq(len({s['route'] for s in S.values()}),len(S),'Frontend route exact strings unique')
for i,w in W.items():
 exists('docs/'+w['path'],i+' workflow path')
 for f in w['feature_ids']:ck(f in F and i in F[f]['flows'],i+' nonreciprocal workflow feature '+f)
# The user's source visual references are retained exactly in two non-executed fenced blocks.
ref=R/'docs/screens/S10_to-chuc-thanh-vien/admin-reference.md'
exists(ref,'Original reference visual/source preservation')
if ref.exists():
 reftext=ref.read_text(encoding='utf-8')  # universal newline: LF canonical digest, no byte changes inside fence
 expected_refs={
  'tsx':(434,'b7859845046fc34d67debaf40b84fbf12d7e070e002591aebab5ac8a4e941195'),
  'markdown':(204,'0d05ef8afe377487964ddbc80a9aa83180693b2300ad291236cbfa5f08a0d815')
 }
 for lang,(lines,digest) in expected_refs.items():
  match=re.search(r'^(`{3,})'+lang+r'\s*\n(.*?)^\1\s*$',reftext,re.M|re.S)
  ck(match is not None,lang+' preserved source fence missing')
  if match:
   body=match.group(2)
   eq(len(body.splitlines()),lines,lang+' original source line count changed')
   eq(hashlib.sha256(body.encode('utf-8')).hexdigest(),digest,lang+' LF source SHA256 changed')
# Active slice only. Future phases remain logical. These count assertions are intentionally scoped.
if SO['active_slice']=='S01':
 eq(len(T),10,'S01 exact table count');eq(sum(len(t['columns']) for t in T.values()),138,'S01 exact current candidate column count');ck('ops.outbox_events' not in T,'No separate materialized event table');ck(not any(c['name']=='event_id' for c in T['ops.delivery_intents']['columns']),'No redundant event FK');eq(len(O),10,'S01 exact HTTP operation count')
 eq(len(EV),2,'S01 durable event plus local fact only')
 eq(EV['iam.email_verification_requested.v1']['dispatch'],'TYPED_INTENT_TRANSACTIONAL_OUTBOX_ONLY','typed intent sole transactional outbox')
 eq(EV['iam.account_verified.v1']['dispatch'],'AUDIT_DOMAIN_FACT_NOT_OUTBOX','account verify fact is not queue')
 eq(len(SO['foreign_key_candidates']),12,'S01 exact simple FK anchor count');ck(any('FK(user_id,enrollment_session_id)' in v for v in T['iam.mfa_credentials']['constraints']),'S01 mandatory MFA same-user composite FK');ck(any('FK(account_user_id,auth_challenge_id)' in v for v in T['ops.delivery_intents']['constraints']),'S01 mandatory same-account typed challenge FK');ck(any('FK(scope_kind,scope_ref,intent_id)' in v for v in T['ops.delivery_attempts']['constraints']),'S01 mandatory scoped intent FK')
eq(SO['table_count'],len(T),'Schema table metadata count')
order=[t for step in SO['dependency_order'] for t in step]
same(order,T,'Migration order has every active table');eq(len(order),len(T),'No duplicate migration table')
pos={t:n for n,t in enumerate(order)}
cols={t:records(x['columns'],'name',t+' columns') for t,x in T.items()}
for x in SO['foreign_key_candidates']:
 f,k=x['from_table'],x['to_table'];a,b=x['from_column'],x['to_column']
 ck(f in T and k in T,f+' -> '+k+' external FK')
 if f in T and k in T:
  ck(a in cols[f] and b in cols[k],f+' -> '+k+' FK invalid column')
  if a in cols[f] and b in cols[k]:
   eq(cols[f][a]['type'],cols[k][b]['type'],f+' -> '+k+' FK type mismatch')
   eq(cols[f][a].get('fk'),k+'.'+b,f+' FK column anchor '+a)
   eq(cols[f][a]['nullable'],x['nullable'],f+' FK nullability '+a)
  ck(pos[k]<pos[f],f+' -> '+k+' violates creation order')
# Check the ERD, simple anchors and the composite candidates, including creation order.
db=(R/'docs/system/database-schema.md').read_text(encoding='utf-8')
erd=db.split('# Current S01 explicit FK anchors')[1].split('```mermaid')[1].split('```')[0]
nodes=dict(re.findall(r'^(?:  )(\w+)\["([^"]+)"\]',erd,re.M))
same(nodes.values(),T,'ERD nodes')
edges={(nodes[a],nodes[b],bool(label)) for a,label,b in re.findall(r'^  (\w+) -->(\|[^|]+\|)? (\w+)',erd,re.M)}
expected={(v['from_table'],v['to_table'],False) for v in SO['foreign_key_candidates']}
for t,tab in T.items():
 section=db.split('## '+t+'\n')[1].split('\n## ')[0]
 rows=[[x.strip() for x in line.split('|')[1:-1]] for line in section.splitlines() if line.startswith('| ')][1:]
 eq(rows,[[c['name'],c['type'],str(c['nullable']),str(c.get('pk',False)),c.get('fk','')] for c in tab['columns']],t+' Markdown columns/PK/FK differ from registry')
 for field in ('constraints','indexes'):
  for rule in tab[field]:ck(rule in section,t+' '+field+' missing: '+rule[:65])
 eq([c['name'] for c in tab['columns'] if c.get('pk')],['id'],t+' PK mismatch')
 for rule in tab['constraints']:
  for local,parent,remote in re.findall(r'FK\(([^)]+)\) REFERENCES ([a-z_.]+)\(([^)]+)\)',rule):
   expected.add((t,parent,True))
   ck(parent in T and pos[parent]<pos[t],t+' invalid composite FK parent '+parent)
   if parent not in T:continue
   ck('unique('+remote+')' in ' '.join(T[parent]['constraints']).lower(),t+' missing composite parent unique')
   for a,b in zip(local.split(','),remote.split(','),strict=True):
    eq(cols[t][a]['type'],cols[parent][b]['type'],t+' composite FK type')
eq(edges,expected,'ERD edge mismatch')
eq(sum(1 for a,b,is_composite in expected if is_composite),3,'Composite relation count')
# True YAML parse plus exact registry/HTTP path, DTO, security and status checks.
api=parse_yaml(R/'docs/system/openapi.yaml');Y={}
for path,verbs in api['paths'].items():
 for method,v in verbs.items():
  if method.lower() not in {'get','post','put','patch','delete','head','options','trace'}:continue
  i=v['operationId'];ck(i not in Y,'Duplicate OpenAPI operation '+i);Y[i]=(method,path,v)
same(Y,[i for i,o in O.items() if o['http_exposed']],'OpenAPI and operation registry IDs')
# Exact prose guard and error mappings are duplicated between registry and OpenAPI.
# Whitespace normalization tolerates YAML wrapping, but not different security/transaction semantics.
normalize=lambda x:' '.join(x.split())
error_status=dict(re.findall(r'^\|\s*([A-Z_]+)\s*\|\s*(\d{3})\s*\|\s*$',(R/'docs/system/api-contract.md').read_text(encoding='utf-8'),re.M))
def check_refs(obj,loc='OpenAPI'):
 if isinstance(obj,dict):
  for k,v in obj.items():
   if k=='$ref' and isinstance(v,str):
    cur=api;found=v.startswith('#/')
    if found:
     for part in v[2:].split('/'):
      part=part.replace('~1','/').replace('~0','~')
      if not isinstance(cur,dict) or part not in cur:found=False;break
      cur=cur[part]
    ck(found,loc+' unresolved/nonlocal schema reference '+v)
   else:check_refs(v,loc+'.'+k)
 elif isinstance(obj,list):
  for v in obj:check_refs(v,loc+'[]')
check_refs(api)

for i,(method,path,v) in Y.items():
 if i not in O:continue
 o=O[i];eq(method,o['method'],i+' HTTP method mismatch');eq(path,o['path'],i+' HTTP path mismatch')
 expected=f'Actor: {o["actor"]}; permission: {o["permission"]}. Scope: {o["scope"]} State: {o["state"]}'
 eq(normalize(v['description']),normalize(expected),i+' OpenAPI actor/permission/guard/state prose mismatch')
 for key,name in [('features','feature-ids'),('errors','error-codes'),('permission','permission'),('actor','actor')]:
  eq(v.get('x-'+name),o[key],i+' extension mismatch '+key)
 for key,name in [('state','state-effect'),('scope','scope-guard'),('idempotency','idempotency')]:
  eq(normalize(v.get('x-'+name,'')),normalize(o[key]),i+' extension mismatch '+key)
 same(o['features'],[fid for fid,m in M.items() if i in m['operation_ids']],i+' reciprocal feature mapping')
 codes=o['errors']
 for code in codes:ck(code in error_status,i+' error code unmapped '+code)
 same([k for k in v['responses'] if not str(k).startswith('2')],[error_status[c] for c in codes if c in error_status],i+' response status/error code mismatch')
 for code,response in v['responses'].items():
  if str(code).startswith('2'):continue
  ck(response.get('content',{}).get('application/problem+json',{}).get('schema',{}).get('$ref')=='#/components/schemas/Problem',i+' standardized Problem error schema missing '+str(code))

 body=v.get('requestBody',{}).get('content',{}).get('application/json',{}).get('schema')
 eq(body,o.get('input'),i+' request schema mismatch')
 status=str(o['status']);ck(status in v['responses'],i+' success status missing')
 if status in v['responses']:eq(v['responses'][status].get('content',{}).get('application/json',{}).get('schema'),o.get('output'),i+' response DTO mismatch')
 for k in re.findall(r'\{([^{}]+)\}',path):ck(any(p.get('name')==k and p.get('in')=='path' and p.get('required') for p in v.get('parameters',[])),i+' required path param missing '+k)
 if method in {'post','put','patch','delete'}:ck(any(p.get('name')=='Origin' and p.get('in')=='header' and p.get('required') for p in v.get('parameters',[])),i+' mutation Origin contract missing')
 if o['actor']=='Account self':
  req=set(['sessionCookie']+(['csrfHeader'] if method!='get' else []))
  ck(any(req<=set(x) for x in v.get('security',[])),i+' session/CSRF scheme mismatch')
 if i=='verifyLoginMfa':ck(any('preauthCookie' in x for x in v.get('security',[])),i+' preauth binding contract missing')
 if i=='verifyEmailProof':ck(any(x.get('name')=='__Host-ts-register' and x.get('in')=='cookie' and x.get('required') for x in v.get('parameters',[])),i+' browser registration binding missing')
# Check actual relative Markdown file links; no external URL availability or remote anchor promise.
# Journals are immutable. A retired source link needs an explicit per-journal
# relocation, a recorded old digest, and a live replacement under API source.
journal_root=R/'docs/journals'
retired_links={}
relocations=[]
recorded=set()
for journal in journal_root.glob('*.md'):
 body=journal.read_text(encoding='utf-8')
 recorded.update(re.findall(r'^- (apps/api/src/[\w./-]+\.ts) [0-9a-f]{64}$',body,re.M))
 for doc,old,new in re.findall(
   r'^\| \[[^\]]+\]\(([\w.-]+\.md)\) \| `(apps/api/src/[\w./-]+\.ts)` \| \[[^\]]+\]\(([^)]+\.ts)\)',body,re.M):
  replacement=(journal.parent/new).resolve()
  ck(replacement.is_relative_to(R/'apps/api/src') and replacement.is_file(),'Invalid source relocation: '+new)
  retired_links[(journal_root/doc,R/old)]=replacement
def project_markdown():
 for directory, subdirs, filenames in os.walk(R):
  subdirs[:] = [d for d in subdirs if d not in {'.git','node_modules','.venv','dist','coverage','.agents','.codex'}]
  for name in filenames:
   if name.endswith('.md'):yield Path(directory)/name
for p in project_markdown():
 content=p.read_text(encoding='utf-8')
 if '.review-archive' not in p.parts and 'journals' not in p.parts:
  ck(not re.search(r'\bhono\b',content,re.I),str(p)+' superseded HTTP adapter')
 for link in re.findall(r'\]\(([^)]+)\)',content):
  if link.startswith(('http://','https://','mailto:','<')):continue
  if '#' in link and '.review-archive' not in p.parts:
   filename,anchor=link.split('#',1)
   doc=p.parent/filename if filename else p
   if doc.is_file() and doc.suffix=='.md':
    headings=re.findall(r'^#+ +(.+)$',doc.read_text(encoding='utf-8'),re.M)
    slugs=[re.sub(r'[^\w -]','',h.lower()).replace(' ','-') for h in headings]
    ck(anchor in slugs,str(p.relative_to(R))+' unresolved heading '+link)
  path=link.split('#')[0].strip()
  if path:
   target=(p.parent/path).resolve()
   replacement=retired_links.get((p,target))
   if not target.exists() and replacement and target.is_relative_to(R/'apps/api/src'):
    old=target.relative_to(R).as_posix()
    ck(old in recorded,'Retired source without historical digest: '+old)
    relocations.append({'journal':p.name,'retired':old,'current':os.path.relpath(replacement,R)})
   else:
    ck(target.exists(),str(p.relative_to(R))+' dangling link '+path)
# Structured context file paths declared as existing inputs, not future source/design artifacts.
def refs(obj,file,trail=''):
 if isinstance(obj,dict):
  for k,v in obj.items():refs(v,file,trail+'.'+k)
 elif isinstance(obj,list):
  for v in obj:refs(v,file,trail+'[]')
 elif isinstance(obj,str):
  if ('artifact_paths_proposed' in trail or 'design_ref' in trail or 'source_paths' in trail or 'test_paths' in trail):return
  if re.match(r'^(docs/|plans/|scripts/|(?:AGENTS|DESIGN|ARCHITECTURE|README|CLAUDE)\.md$)',obj) and '\n' not in obj and len(obj)<300:
   target=obj.split('#')[0]
   exists(target,file+' '+trail+' declared current reference')
for p in (R/'docs/generated').glob('*.json'):refs(json.loads(p.read_text(encoding='utf-8')),p.name)
# Verify authored decisions and traceability independently of the generated links.
business=(R/'docs/system/business-rules.md').read_text(encoding='utf-8')
security=(R/'docs/system/security-invariants.md').read_text(encoding='utf-8')
br_ids=set(re.findall(r'^(?:\| |- )(BR(?:\d\d-|-)(?:[A-Z]+-)?\d\d)\b',business,re.M))
sec_ids=set(re.findall(r'^\| (SEC-\d\d)\b',security,re.M))
for name,support in MH['support_capabilities'].items():
 if support.get('verification_status')=='PARTIAL_EVIDENCE':
  owner=M.get(support.get('evidence_feature'))
  ck(bool(owner and journal_section(owner,'backend') and support.get('observed_scope')),name+' unsupported partial evidence')
for table,meta in T.items():
 ck(meta['owner'] in {v['module'] for v in F.values()},table+' unknown data owner')
for i,m in M.items():
 p=(R/m['feature_entry']).parent
 spec=(p/'technical-spec.md').read_text(encoding='utf-8')
 scenario=spec.partition('## Kịch bản nghiệp vụ')[2].partition('## Stable acceptance criteria')[0]
 edge=spec.partition('## Ca kiểm thử')[2]
 eq(len(re.findall(r'^# ',spec,re.M)),1,i+' ambiguous entrypoint')
 ck(bool(scenario.strip()) and bool(edge.strip()),i+' missing flow or test plan')
 if m['status']=='PRIMARY_CURRENT_SCOPE':eq(spec.count('## Definition of Done'),1,i+' missing DoD')
 for key in ('Quyết định nghiệp vụ','Kịch bản nghiệp vụ','Stable acceptance criteria','Giao diện','Ca kiểm thử'):
  eq(spec.count('## '+key),1,i+' missing or duplicate '+key)
 for key in ('Chủ thể và quyền','Lệnh và dữ liệu','Chuyển trạng thái','Từ chối','Cần chốt'):
  eq(len(re.findall('^- '+key+r': \S.*$',spec,re.M)),1,i+' missing or duplicate '+key)
 ck(not re.search(r'\]\((?:\./)?technical-spec\.md\)|Future technical design|CODE_NOT_READY',spec),i+' recursive reading or stale readiness')
 eq(re.findall(r'^\| (AC-F\d\d-\d\d-\d+) \|',spec,re.M),F[i]['acceptance_ids'],i+' normative AC order or identity')
 cases=re.findall(r'^(?:\| |- )?(TC-F\d\d-\d\d-(?:S\d\d-)?\d+)\b(.*)$',edge,re.M)
 eq(len(cases),len({case for case,_ in cases}),i+' duplicate case')
 for case,body in cases:
  ck(case.startswith('TC-'+i+'-') and any(a in body for a in m['acceptance_ids']),case+' missing own AC')
 for ac in m['acceptance_ids']:
  ck(any(ac in body for _,body in cases),ac+' no test scenario')
 if m['target_phase']=='P0' or i in ('F03-02','F03-03'):
  ck(m['specification_status']!='LOGICAL',i+' missing detailed design')
  if m['status']!='PRIMARY_CURRENT_SCOPE':
   for phrase in ('### Decision logic and guard','### Request, state and data flow','activation and implementation sequence'):
    ck(phrase in spec,i+' missing '+phrase)
 if m['specification_status'].startswith('READY_FOR_'):
  for key in ('backend_plan','backend_tasks'):
   exists(m[key],i+' missing '+key)
  ck(bool(m['database_sections'] and m['operation_ids'] and m['source_paths']['backend']),i+' incomplete current scope')
 if m['status']=='PARTIAL_S01_SUPPORT':
  ck('Slice S01 chỉ hỗ trợ' in spec and m['delivery_slice']!='S01',i+' support accidentally treated as full feature')
 for op in m.get('support_operation_refs',[]):
  k=op['operation_id']
  ck(k in m['operation_ids'] and k in M[op['owner_feature_id']]['operation_ids'] and bool(op['purpose']),i+' support operation ownership drift')
# Exercise all four selector stages without launching any app.
selector=runpy.run_path(str(R/'scripts/feature-context.py'))
def check_mvp_selection():
 # Reuse only the foundation prerequisite. All mutations are confined to the test records.
 setup=dict(MH['technical_increments'][SETUP])
 region={'feature_id':'F01-01','implementation_rank':1,'status':'PRIMARY_CURRENT_SCOPE',
         'specification_status':'READY_FOR_IMPLEMENTATION','active_screen_ids':['S01'],
         'backend_status':'BE_IMPLEMENTED_UNVERIFIED','ui_delivery_status':'UI_PENDING'}
 later=dict(region,feature_id='F01-02',implementation_rank=2)
 data={'technical_increments':{SETUP:setup},'features':[later,region]}
 def expect(record,action):
  eq(next_mvp(data),(record,action),'MVP order '+action)
 if not backend_done(setup):
  return
 expect(region,'BUILD_UI')
 region['ui_delivery_status']='UI_RUNNABLE'
 expect(region,'TEST_FLOW')
 region['ui_delivery_status']='UI_INTEGRATED'
 expect(region,'CHECK_IMPLEMENTATION_GATES')
 region.update(backend_status='BACKEND_NOT_APPLICABLE',backend_scope_note='UI only',
               ui_delivery_status='UI_PENDING_APPROVAL')
 expect(later,'BUILD_UI')
 region['ui_delivery_status']='BLOCKED'
 expect(region,'BLOCKED')
 region['active_screen_ids']=[]
 later['specification_status']='READY_FOR_POC'
 expect(later,'SCOPED_POC')
 later['specification_status']='DETAILED'
 expect(later,'DESIGN_ONLY')
 setup['backend_status']='SETUP_NOT_RUN'
 expect(setup,'SETUP')
check_mvp_selection()
choice=selector['select'](selector['parser'].parse_args(['--mvp']))
eq(choice['action'],next_mvp(MH)[1],'MVP selector drift')
for i,m in M.items():
 be=selector['context'](m,'backend')
 ui=selector['context'](m,'ui')
 design=selector['context'](m,'design')
 test=selector['context'](m,'test')
 for target in selector['permission_rows'](m).split(', '):
  ck('| '+target+' |' in (R/'docs/system/permissions.md').read_text(encoding='utf-8'),i+' no permission row '+target)
 for pack in (be,ui,design,test):
  eq(pack['entry'],m['feature_entry'],i+' first file '+pack['stage'])
  for heading,(a,b) in pack['spec_lines'].items():
   lines=(R/pack['entry']).read_text(encoding='utf-8').splitlines()
   ck(lines[a-1]=='## '+heading and a<b<=len(lines),i+' wrong section '+heading)
  eq(pack['work_mode'],be['work_mode'],i+' inconsistent permission to start work')
  ck(bool(pack['open_decision'] and pack['logical_operation'] and pack['gate_heading']),i+' missing design pointer')
  ck(bool(pack['business_rules']) and set(pack['business_rules'])<=br_ids,i+' missing business rule')
  ck(bool(pack['security_rules']) and set(pack['security_rules'])<=sec_ids,i+' missing security rule')
 ck('Ca kiểm thử' in test['spec_lines'] and 'Kịch bản nghiệp vụ' in design['spec_lines'],i+' stage selection')
 compact=selector['brief_context'](ui)
 same([s['id'] for s in compact['screens']],m['active_screen_ids'],i+' compact screen region drift')
 same(compact['api_contract'],ui['operation_ids'],i+' compact operation scope drift')
 for op,summary in compact['api_contract'].items():
  eq(summary['http'],O[op]['method'].upper()+' '+O[op]['path'],i+' compact endpoint drift')
  ck(summary['response'].startswith(str(O[op]['status'])+' '),i+' compact response drift')
 has_brief=any('## Stitch '+i in (R/'docs'/S[sid]['path']).read_text(encoding='utf-8')
               for sid in m['active_screen_ids'])
 if has_brief and m['backend_status']=='BE_VERIFIED' and m['status']=='PRIMARY_CURRENT_SCOPE':
  try:
   body=selector['stitch_prompt'](m)
  except ValueError as error:
   ck(False,str(error))
  else:
   colors=set(re.findall(r'#[0-9A-F]{6}\b',body.upper()))
   for key in required_prompt_colors:ck(palette[key].upper() in colors,i+' prompt missing token '+key)
   ck(not colors-known_colors and not colors&legacy_colors,i+' invalid prompt colors')
   for sid in m['active_screen_ids']:ck(S[sid]['route'] in body,i+' missing brief '+sid)
   for sid in set(m['all_screen_ids'])-set(m['active_screen_ids']):
    ck(sid+' · ' not in body,i+' navigation-only screen in brief '+sid)
   ck(not re.search(r'__Host-|/api/v1|BEGIN PRIVATE KEY|\b[0-9]{8}\b',body),i+' unexpected internal detail in design brief')
 elif m['backend_status']!='BE_VERIFIED':
  try:selector['stitch_prompt'](m)
  except ValueError:pass
  else:ck(False,i+' exported unverified UI brief')
 if m['status']=='ROADMAP':
  eq(be['work_mode'],'BLOCKED' if 'BLOCKED' in (m['backend_status'],m['specification_status']) else 'DESIGN_ONLY',i+' premature implementation')
 if m['specification_status']=='READY_FOR_POC':
  ck(m['design_scope'] and m['review_gap'],i+' unbounded proof')
  start=be['proof_start']
  proof_text=(R/m['feature_entry']).read_text(encoding='utf-8')
  ck(bool(start['task_ids']) and all('| '+key+' |' in proof_text for key in [*start['task_ids'],start['stop_before']]),i+' proof task drift')
  ck(bool(start['operation_ids']) and set(start['operation_ids'])<=set(m['operation_ids']),i+' proof operation drift')
 for sid in ui['screens']:
  eq(sid['design_status'],S[sid['id']]['design_status'],i+' screen approval drift')
  allowed=set(m['operation_ids']) & set(S[sid['id']]['operation_ids']) if sid['active_region'] else set()
  same(sid['region_operation_ids'],allowed,i+' operation outside requested screen region')
  same(sid['operation_ids'],allowed,i+' screen leaked operations from another feature')
 ck('Giao diện' not in be['spec_lines'] and 'Giao diện' in ui['spec_lines'],i+' UI selection')
 ck('Ca kiểm thử' not in ui['spec_lines'],i+' unexpected test plan in UI context')
 same([s['id'] for s in ui['screens']],m['all_screen_ids'],i+' UI selector coverage')
 if m['status']=='PRIMARY_CURRENT_SCOPE':
  # Compare the docs surfaced to a new agent, not runtime behavior.
  a,b=be['engineering_lines'][i]
  example='\n'.join((R/be['engineering']).read_text(encoding='utf-8').splitlines()[a-1:b])
  for op in m['operation_ids']:ck(op in example,i+' operation missing in engineering example '+op)
  spec=(R/m['feature_entry']).read_text(encoding='utf-8')
  for filename in re.findall(r'^  ([a-z-]+[.][a-z]+[.]ts) +',example,re.M):
   ck(filename in spec,i+' engineering file missing in spec '+filename)
 for op,(a,b) in be.get('api_lines',{}).items():
  lines=(R/be['api_path']).read_text(encoding='utf-8').splitlines()[a-1:b]
  eq([line.strip() for line in lines if 'operationId:' in line],['operationId: '+op],i+' incorrect OpenAPI excerpt '+op)
landing=MH['technical_increments']['PUBLIC_ENTRY']
eq(landing['source_paths']['frontend'],S['S00']['source_paths_proposed'],'Landing source projection')
eq(landing['screen_path'],'docs/'+S['S00']['path'],'Landing screen path')
# Optional baseline independent of ongoing package; prior layout understood, no ZIP needed.
if args.baseline:
 B=args.baseline
 def old(name):
  paths=[B/'docs/registry'/name,B/'docs/generated'/name]
  return json.loads(next(p for p in paths if p.exists()).read_text(encoding='utf-8'))
 bf=records(old('features.json')['features'],'id','baseline features');bs=records(old('screens.json'),'id','baseline screens');bw=records(old('flows.json'),'id','baseline flows')
 if any((B/'docs'/part/'ui-acceptance.json').is_file() for part in ('registry','generated')):
  bu=records(old('ui-acceptance.json')['acceptance'],'id','baseline UI AC')
  eq(bu,U,'Baseline UI acceptance changed')
 same(bf,F,'Baseline feature IDs');same(bs,S,'Baseline screen IDs');same(bw,W,'Baseline workflow IDs')
 for i,f in F.items():
  if i in bf:
   for k in ('name','module','phase','priority_original','acceptance_ids','screens','flows','rules','explicit_dependency_refs'):eq(bf[i][k],f[k],i+' baseline stable field changed '+k)
 for i,s in S.items():
  if i in bs:same(s['screen_ac_ids'],bs[i]['screen_ac_ids'],i+' baseline UI AC IDs')
# Generated projections must be deterministic, not checked by a separate stale file count.
proc=subprocess.run([sys.executable,str(R/'scripts/docs-index.py'),'--check'],capture_output=True,text=True)
ck(proc.returncode==0,'Generated projection drift: '+(proc.stdout+proc.stderr).strip())
res={'scope':'DOCS_STATIC_ONLY','checks':checks,'historical_source_links':relocations,'errors':len(errors),'failures':errors,'runtime':'NOT_RUN','baseline_compared':bool(args.baseline)}
if args.json_out:args.json_out.write_text(json.dumps(res,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print(json.dumps({k:v for k,v in res.items() if k!='failures'},ensure_ascii=False,indent=2))
if errors:
 print('\n'.join(errors));sys.exit(1)
