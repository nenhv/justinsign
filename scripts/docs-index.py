#!/usr/bin/env python3
"""Generate/check deterministic **spec-derived** indexes; never application evidence.

Canonical inputs: generated/features.json, flows.json, screens.json, feature-context-manifest.json,
ui-acceptance.json (curated declarations); system/{schema,operation}-registry.json (current contract).
Markdown views are derived. No source runtime inspection.
"""
from pathlib import Path
import argparse,json,re,sys
from collections import Counter
sys.dont_write_bytecode=True
from progress import label, validate_progress, backend_done, next_rank, disposition, rule_ids, local_rules, next_mvp
R=Path(__file__).resolve().parents[1]
def load(p):return json.loads((R/p).read_text(encoding='utf-8'))
def cell(v):return str(v).replace('|','\\|').replace('\n',' ')
def row(*v):return '| '+' | '.join(map(cell,v))+' |'
def table(h,rows):return [row(*h),row(*['---']*len(h))]+[row(*r) for r in rows]
def comma(x):return ', '.join(x) or '—'
def fl(f,label=None):return f'[{label or f["id"]}](../{f["dir"]}/technical-spec.md)'
def sl(s,label=None):return f'[{label or s["id"]}](../{s["path"]})'
def wl(w,label=None):return f'[{label or w["id"]}](../{w["path"]})'
F={f['id']:f for f in load('docs/generated/features.json')['features']}
M={f['feature_id']:f for f in load('docs/generated/feature-context-manifest.json')['features']}
W={w['id']:w for w in load('docs/generated/flows.json')}
S={s['id']:s for s in load('docs/generated/screens.json')}
O={o['id']:o for o in load('docs/system/operation-registry.json')['operations'] if o['http_exposed']}
def fields(d):
 if not d:return '—'
 if 'oneOf' in d:return ' / '.join(fields(i) for i in d['oneOf'])
 if 'properties' not in d:return d.get('type','see contract')
 req=set(d.get('required',[]));return comma([k+(' *' if k in req else '') for k in d['properties']])
note='**Spec-derived; not source-code generated and not runtime evidence.** All current contracts are candidates pending applicable gates; roadmapped features have no frozen future physical contract.'
outputs={}
def view(n,title,lines):outputs['docs/generated/'+n+'.md']='\n'.join([f'# {title}','',note,'']+lines)+'\n'
view('api-map','API map — Slice S01 HTTP candidate',[
 'See [OpenAPI](../system/openapi.yaml) and [operation registry](../system/operation-registry.json) for exact models, security and side effects. Asterisk = required DTO field.','',
 *table(['Operation','HTTP','Actor / permission','Request fields','Response fields','Feature(s)'],[(o['id'],o['method'].upper()+' '+o['path'],o['actor']+' / '+o['permission'],fields(o.get('input')),fields(o.get('output')),comma(o['features'])) for o in O.values()]),'',
 'Internal email worker commands are in-process only; see [IAM account delivery](../system/iam-account-delivery.md).'])
view('flow-list','Workflow index',table(['Flow','Features'],[(wl(w,w['id']+' — '+w['name']),comma(w['feature_ids'])) for w in W.values()]))
view('screen-list','Screen inventory — 59 product + S00 technical entry',table(['Screen','Actor','Frontend route','Product IDs','Spec','Design'],[(sl(s,s['id']+' '+s['name']),s['actor'],s['route'],comma(s['feature_ids']) if s['id']!='S00' else 'PUBLIC_ENTRY (technical)',s['screen_spec_status'],s['design_status']) for s in S.values()]))
view('traceability','Feature traceability',table(['Feature','Phase','Screen IDs','Flow IDs','Business rules','Acceptance IDs'],[(fl(f),f['phase'],comma(f['screens']),comma(f['flows']),comma(f['rules']),comma(f['acceptance_ids'])) for f in F.values()]))
# A single control board derived from the existing manifest; no duplicate progress registry.
roadmap_path='docs/development-roadmap.md'
roadmap=(R/roadmap_path).read_text(encoding='utf-8')
begin='<!-- BEGIN BACKEND WORKLIST -->';end='<!-- END BACKEND WORKLIST -->'
manifest=load('docs/generated/feature-context-manifest.json')
foundation=manifest['technical_increments']['FOUNDATION_SETUP']
try:
 validate_progress(manifest)
except ValueError as error:
 raise SystemExit(str(error))
def be_label(m):return label(m)
def ui_label(m):return label(m,'ui')
def evidence_links(m):
 links=[]
 for axis,title in (('backend','BE'),('ui','UI')):
  path=m.get(axis+'_evidence')
  if path:
   anchor=(m['feature_id'] or 'FOUNDATION_SETUP').lower()+'-'+title.lower()
   links.append(f'[{title}](../{path}#{anchor})')
 return ' · '.join(links) or '—'
modules=dict(re.findall(r'^## (M\d\d) — (.+)$',(R/'docs/features/README.md').read_text(encoding='utf-8'),re.M))
assert set(modules)=={f['module'] for f in F.values()},'module labels missing'
module_rows=[]
for code,name in sorted(modules.items()):
 rows=[M[f['id']] for f in F.values() if f['module']==code]
 module_rows.append((code,name,len(rows),sum(be_label(m).startswith('[x]') for m in rows),sum(ui_label(m).startswith('[x]') for m in rows)))
ranked=sorted(M.values(),key=lambda x:x['implementation_rank'])
focus=next_rank(manifest)
def feature_link(m):
 if m is foundation:return '[Foundation](../'+m['backend_plan']+')'
 return '['+m['feature_id']+' '+cell(m['name'])+']('+m['feature_entry'].removeprefix('docs/')+')'
def ui_cell(m):
 design=sorted({S[k]['design_status'] for k in (m['active_screen_ids'] or m['all_screen_ids'])})
 return ui_label(m)+' · '+('chưa duyệt' if design==['NOT_DESIGNED'] else comma(design))
def board_summary():
 verified=[m for m in ranked if be_label(m).startswith('[x]')]
 accepted=[m for m in ranked if ui_label(m).startswith('[x]')]
 evidence=' · '.join(feature_link(m)+' '+evidence_links(m)+(' ('+comma(m['technical_gates'])+')' if m is not foundation else '') for m in [foundation,*verified[-1:]] if m.get('backend_evidence'))
 current=f"Foundation {foundation['backend_status']} ({foundation['stage']} · P01a). BE có bằng chứng theo phạm vi {len(verified)}/{len(ranked)}, UI nghiệm thu {len(accepted)}/{len(ranked)}. {evidence}"
 target,step=next_mvp(manifest)
 action='[MVP](mvp.md) · '+step
 if target:action+=' · '+feature_link(target)
 if step in ('BUILD_UI','TEST_FLOW'):
  action+=' · '+', '.join(sid+' `'+S[sid]['route']+'`' for sid in target['active_screen_ids'])
 blockers=[]
 for m in [foundation,*ranked]:
  if disposition(m,manifest)=='BLOCKED':
   blockers.append(feature_link(m)+' '+(m.get('backend_scope_note') or m.get('review_gap') or evidence_links(m)))
  elif m.get('review_gap') and (m == focus or backend_done(m)):
   blockers.append(m['feature_id']+' · '+m['review_gap'])
 design=next((m for m in ranked if not backend_done(m) and m['specification_status'] in ('DETAILED','LOGICAL','BLOCKED')),None)
 levels=Counter(m['specification_status'] for m in ranked)
 design_work=(feature_link(design)+' · '+(design.get('review_gap') or 'Xem Cần chốt trước khi nâng mức.') if design else 'Rà soát điều kiện còn mở.')
 be='Đối chiếu evidence trước khi đóng slice.'
 if focus == foundation:be='B0/B1 và P01a trước feature.'
 elif focus:
  mode=disposition(focus,manifest)
  be=(focus.get('design_scope','Đối chiếu contract.') if mode in ('SCOPED_POC','CHECK_IMPLEMENTATION_GATES') else 'Chưa mở code. Kiểm tra điều kiện và chốt thiết kế trước.')
  be+=' Gate '+comma(focus['technical_gates'])+'. Phụ thuộc '+comma(focus['hard_dependency_ids'])+'.'
 ui=target if step in ('BUILD_UI','TEST_FLOW') else None
 ui_work='Chờ đủ BE theo vùng hoặc nghiệm thu đã xong.'
 if ui:
  regions=ui['active_screen_ids']
  ui_work=feature_link(ui)+' · Screen '+comma(regions)+' · '+ui_cell(ui)+'. [Từ API đến UI](system/stitch-workflow.md#regional-handoff).'
  if step=='BUILD_UI' and ui['backend_status']=='BE_VERIFIED':
   ui_work+=' `python scripts/feature-context.py '+ui['feature_id']+' --stitch`.'
 lines=['## CURRENT STATE',current,' · '.join(f"{k} {v}" for k,v in sorted(levels.items()))+'.',
        '### NEXT ACTION',action,'### BLOCKERS',' '.join(blockers) or 'Không có blocker đã ghi. Kiểm lại gate.',
        '### NEXT DESIGN WORK',design_work,'### NEXT BACKEND WORK',be,'### NEXT UI WORK',ui_work]
 return '\n\n'.join(lines)
worklist=[('00','—',feature_link(foundation),'Slice S01','B0/B1',be_label(foundation),'—','—','P01a',evidence_links(foundation))]
for m in ranked:
 worklist.append((m['implementation_rank'],m['module_id'],feature_link(m),f"{m['target_phase']} · Slice {m['delivery_slice']}",m['specification_status'],be_label(m),ui_cell(m),comma(m['hard_dependency_ids']),comma(m['technical_gates']),evidence_links(m)))
def project(text,begin,end,lines):
 if text.count(begin)!=1 or text.count(end)!=1 or text.index(begin)>text.index(end):
  raise ValueError('Missing or ambiguous projection: '+begin)
 return text.split(begin)[0]+begin+'\n'+lines+'\n'+end+text.split(end)[1]
module_lines=['### Ordered worklist (rank 00 then 1–148)','',*table(['Rank','Module','Feature ID · context','Phase/Slice','Design readiness','BE','UI · Stitch','Dependencies','Gate','Evidence'],worklist),'','### Module progress (read-only summary; execute by rank above)','',*table(['Module','Name','Features','BE tick','UI tick'],module_rows)]
roadmap=project(roadmap,begin,end,'\n'.join(module_lines))
outputs[roadmap_path]=project(roadmap,'<!-- BEGIN CURRENT STATE -->','<!-- END CURRENT STATE -->',board_summary())

# Only delimited navigation is generated. Behavior, tasks and test cases stay editorial.
rules=local_rules((R/'docs/system/business-rules.md').read_text(encoding='utf-8'))
def feature_context(m):
 fid=m['feature_id']
 direct=m['status']=='PRIMARY_CURRENT_SCOPE'
 qualified=m['status']=='PARTIAL_S01_SUPPORT'
 paths=m['source_paths']
 flow=comma([f"[{w['id']}](../../{W[w['id']]['path']})" for w in m['flows']])
 sections=[
  f"Rank {m['implementation_rank']} · {m['module_id']} {modules[m['module_id']]} · {m['target_phase']} · Slice {m['delivery_slice']} · [{m['specification_status']}](../../system/implementation-status.md#design-readiness)",
  f"- Phụ thuộc {comma(m['hard_dependency_ids'])} · [gate](../../system/vertical-slices.md) {comma(m['technical_gates'])} · [support](../../system/dependency-graph.md) {comma(m['required_support_capabilities'])}",
  f"- [BR](../../system/business-rules.md) {comma(rule_ids(F[fid],rules))} · [Security](../../system/security-invariants.md) {comma(m['security_ids'])} · [quyền](../../system/permissions.md) · {flow}"]
 if direct:
  sections.append(f"- [B2](../../../{m['backend_tasks']}) 02-0{m['implementation_rank']} · [giao thức và khóa](../../system/iam-account-delivery.md) · [mapping](../../system/engineering.md#{fid.lower()})")
 if direct or qualified:
  tables=comma([f"[{k}](../../system/database-schema.md#{k.replace('.','')})" for k in (v['section'] for v in m['database_sections'])])
  sections.append(('- Slice S01 chỉ hỗ trợ F01-01' if qualified else '- Slice S01')+f" · {tables} · [HTTP](../../system/api-contract.md#s01-operation-behavior) {comma(m['operation_ids'])}")
 if not direct:
  sections.append(f"- [Mô hình logic](../../system/domain-model.md#logical-erd) · BE dự kiến {comma(paths['backend']+paths.get('workers',[]))}. Chưa mở DDL, HTTP mới hoặc code cho toàn feature.")
 return '\n'.join(sections[:1]+['']+sections[1:])
def screen_context(m):
 active=m['active_screen_ids']
 rows=[]
 for sid in m['all_screen_ids']:
  s=S[sid]
  region=sid in active
  ops=[op for op in s['operation_ids'] if op in m['operation_ids']] if region else []
  rows.append((f"[Screen {sid} · {s['name']}](../../{s['path']})",s['route'],comma(ops) if region else 'Chưa mở',s['design_status']))
 return '\n'.join(table(['Màn hình','Route','Operation thuộc vùng','Thiết kế'],rows))
for m in ranked:
 fn=m['feature_entry']
 text=(R/fn).read_text(encoding='utf-8')
 for key,body in [('FEATURE',feature_context(m)),('SCREEN',screen_context(m))]:
  text=project(text,f'<!-- BEGIN {key} CONTEXT -->',f'<!-- END {key} CONTEXT -->',body)
 outputs[fn]=text

p=argparse.ArgumentParser();p.add_argument('--check',action='store_true');opt=p.parse_args()
mismatch=[]
for fn,content in outputs.items():
 out=R/fn
 if opt.check:
  if not out.exists() or out.read_text(encoding='utf-8')!=content:mismatch.append(fn)
 elif not out.exists() or out.read_text(encoding='utf-8')!=content:out.write_text(content,encoding='utf-8',newline='\n')
if mismatch:print('Documentation index drift:',*mismatch,sep='\n');sys.exit(1)
print(f'{len(outputs)} deterministic specification projections '+('match' if opt.check else 'generated')+'; runtime NOT_RUN')
