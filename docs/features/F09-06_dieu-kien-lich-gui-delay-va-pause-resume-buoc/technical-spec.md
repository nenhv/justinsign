# F09-06 — Điều kiện, lịch gửi, delay và pause/resume bước

<!-- BEGIN FEATURE CONTEXT -->
Rank 96 · M09 Signing Workflow · P2 · Slice S09 · [LOGICAL](../../system/implementation-status.md#design-readiness)

- Phụ thuộc F06-02, F07-09, F09-01, F09-03, F12-03, F14-01, F18-01 · [gate](../../system/vertical-slices.md) P09 · [support](../../system/dependency-graph.md) —
- [BR](../../system/business-rules.md) BR-08, BR-13, BR-15, BR-31, BR-34 · [Security](../../system/security-invariants.md) SEC-02, SEC-04, SEC-05, SEC-08, SEC-10, SEC-11 · [quyền](../../system/permissions.md) · [WF-33](../../flows/WF-33_advanced-route.md)
- [Mô hình logic](../../system/domain-model.md#logical-erd) · BE dự kiến apps/api/src/modules/signing/workflow/. Chưa mở DDL, HTTP mới hoặc code cho toàn feature.
<!-- END FEATURE CONTEXT -->

## Quyết định nghiệp vụ

- Chủ thể và quyền: Scheduler chỉ thực thi DAG đã freeze theo policy được sender có quyền chọn.
- Lệnh và dữ liệu: M09 · evaluateRoute(graphVersion, committedInputs, dueUtc) → nhánh và lý do.
- Chuyển trạng thái: Khi đủ required actions, đặt một mốc trễ. Claim tới hạn kiểm lại epoch và pause trước khi mở bước.
- Từ chối: Thiếu giá trị hoặc cycle chặn chuyển. Không suy đoán nhánh bằng AI.
- Cần chốt: Thứ tự ưu tiên khi nhiều nhánh cùng đúng.

## Kịch bản nghiệp vụ

- Phase: P2; M09 là execution nghiệp vụ, M20 là authoring workflow tự động nếu nâng cấp.
- Actor: SENDER/ORG_ADMIN policy, scheduler. Main: configure validated route DAG/steps tuần tự/same-stage, branch theo giá trị field committed/metadata allowed, delay relative after last required step, optional scheduled initial send and pause/resume with authorization; publish frozen rule graph, worker claim due and recheck state, explain skipped steps. Alt static route F09-01. Exc cycle/unreachable/no signer, uncertain branch, timer stale/cancel → fail closed/explicit intervention không gửi nhầm.
- Perm/security: bounded expression allowlist, no AI deciding recipient/branch, policy visibility; deterministic versioned decisions, UTC times/restart idempotency, no role escalation or out-of-turn signature; same-stage logistics not concurrent byte mutation.
- Dependencies: F09-01, F09-03, F06-02, F07-09, F12-03, F18-01, F14-01. Screen: S43, S19, S35 link if applicable. Workflow: WF-33.


- Source: DS-ROUTECOND, DS-DELAY, DS-E.

## Stable acceptance criteria
| AC ID | Kết quả cần quan sát | Phạm vi |
|---|---|---|
| AC-F09-06-01 | discount condition selects exact role, non-match logged skipped, 2 recipients step1 both DONE start delay only then; restart not duplicate advance; pause requires authorized resume; after cancel no timer triggers. | P2 proposed |

## Backend logical implementation (activation-gated)

- **Lệnh:** sender/policy admin config bounded route DAG/branch/due delay or scheduled initial send; validate acyclic, reachable signer, unique slots, allowed input field/metadata from committed visible values, no AI arbitrary expression. Freeze rule graph, deterministic branch precedence/exact output; undefined evaluation block and require intervention. Delay starts only after all required prior stage success, UTC authoritative timestamps.
- **Durable/transaction:** extend same route owner with pinned graph, decision event/reason, due stage/fence; due worker under lock/timestamp/live eligibility claims next transition, writes step activation/invite exactly once via existing outbox. Pause/resume authorized expected revision and reason; pause prohibits new activation, unknown signing job reconcile; cancel terminal fences timers. Same-stage eligible logistics not parallel mutation of shared PDF; F12-03 serializes actual item revisions. No generic distributed scheduler until measured need.
- **Test / AC-F09-06-01:** condition exact branch and skipped reason; milestone of 2 DONE starts delay after second; restart no duplicate advance, pause requires permission, terminal cancel timer denied, undefined rule not sends wrong signer. [Vendor conditional routing](https://developers.docusign.com/docs/esign-rest-api/esign101/concepts/recipients/conditional-recipients/).

## Giao diện

<!-- BEGIN SCREEN CONTEXT -->
| Màn hình | Route | Operation thuộc vùng | Thiết kế |
| --- | --- | --- | --- |
| [Screen S43 · Advanced routing](../../screens/S43_advanced-routing/spec.md) | /w/:workspaceId/envelopes/:envelopeId/routing | Chưa mở | NOT_DESIGNED |
| [Screen S19 · Envelope detail](../../screens/S19_envelope-detail/spec.md) | /w/:workspaceId/envelopes/:envelopeId | Chưa mở | NOT_DESIGNED |
| [Screen S35 · Workflow automation](../../screens/S35_workflow-automation/spec.md) | /w/:workspaceId/workflows | Chưa mở | NOT_DESIGNED |
<!-- END SCREEN CONTEXT -->

## Ca kiểm thử

### Kiểm thử theo quyết định · NOT_RUN

TC-F09-06-01 → AC-F09-06-01 · fixture tổng hợp. Pause ngay trước hạn, restart worker và đánh thức timer hai lần. Kiểm không invite lúc pause và chỉ một lần advance sau resume hợp lệ.
