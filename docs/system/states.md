# D02 state/transition design (proposed, D03 contracts open)

```mermaid
stateDiagram-v2
  [*] --> DRAFT
  DRAFT --> SENT: authorized preflight/frozen snapshot
  SENT --> IN_PROGRESS: eligible recipient action
  SENT --> DECLINED
  SENT --> CANCELLED
  SENT --> EXPIRED
  IN_PROGRESS --> COMPLETED: required actions and verified durable artifacts
  IN_PROGRESS --> DECLINED
  IN_PROGRESS --> CANCELLED
  IN_PROGRESS --> EXPIRED
```
Recipient WAITING → READY → SIGNING_PENDING → SIGNED. APPROVED is non-crypto; optional viewer VIEWED. Pending signing failure returns safe retry/review or unknown reconcile, never false complete. Cancellation/expiration closes future action via durable ordering; cannot undo committed signature. P0 sequential two signers; P2 parallel business group still serialized per document.

| Command | Guard | Durable output / exception |
|---|---|---|
| SAVE_DRAFT | sender scope, expected draft version | save/preview consistent or conflict; cannot overwrite stale/frozen |
| SEND | draft preflight, versions/recipients/field/routing valid | immutable snapshot, first group, outbox; delivery separate |
| REDEEM_INVITE | right verified account, token assignment scope + expiry | grant/session narrow; replay/forward denied |
| ENROLL | separate approved fixture identity + restricted PKI role | CSR/key/cert match before active; failed issuer/revoke pending blocks sign |
| PREPARE | actor/assignment eligible, active cert and base/fields current | immutable staged reviewed PDF + ByteRange and DER attributes, no key call; not published revision |
| CONSENT | actor eligible turn+active cert, exact rendered version/revision/digest, required values, fresh MFA | short-lived one-use scoped intent tied to already prepared exact bytes + DER attributes, stale rejected for new review |
| SIGN | validate intent and expected base revision under isolated gateway | durably claim/consume once into unique job and fence before dispatch; exact DER; no second key call per grant; unknown quarantine/reconcile |
| VERIFY_COMMIT | valid candidate artifact exists and expected grant/revision/state | verified current pointer + signature/evidence/event/recipient action in durable transition; no false success if failure |
| CANCEL/DECLINE/EXPIRE | current nonterminal state, actor/clock policy | blocks future grants, explicit race ordering with pending sign; history kept |
| COMPLETE | every needed action/item verified and final bytes/evidence durable | terminal completed+download; cannot falsely finish when job fails |
| REVOKE | issuer/serial and authorized operator | disable new sig; status update or pending/reconcile; historical verdict per evidence |
| AI_REQUEST | authorized snapshot exact bytes hash | cite/read-only output; revoke or stale render drops result, no write/signing dependency |
| P2 batch/correction/condition | pinned template/rule, explicit actor preview/authorization | each copy independent, affected grant invalidated, signed bytes preserved, revision changed reconsent |
| P2 form/gen/workflow/CLM | published versioned definition, scoped actor/approval; bounded graph | generated draft or reviewed metadata/step; no automatic sign, no unchecked AI action |
| P3 connector | explicit account consent/allowlist/scoped grant + verified callback | typed minimized payload, replay/SSRF deny, retries not domain truth |

Authorization logical ISSUED → CONSUMED atomically when irrevocably bound to one fenced job, before any provider dispatch; if not claimed, may expire/invalidate. CONSUMED never transitions back or on commit; failure/UNKNOWN are job outcomes, not authorization replay. Prepare before consent is separate, no crypto. Job QUEUED→CLAIMED→KEY_CALL_STARTED (durable before provider)→CANDIDATE_STAGED→VERIFYING→VERIFIED→COMMITTED or known pre-call RETRYABLE / UNKNOWN / QUARANTINED. Resume a durable candidate, never blind repeat provider. Termination/expiry before commit blocks stale publication even if remote key operation succeeded. Identity enrollment PENDING→APPROVED/REJECTED; cert ISSUING→ACTIVE/FAILED, ACTIVE→disabled/pending revoke/revoked/expired/superseded. AI execution QUEUED→PROCESSING→READY/PARTIAL/UNSUPPORTED/FAILED/CANCELLED; freshness is a separate current/stale/revoked binding; append human ReviewDecision DRAFT/CONFIRMED/REJECTED without overwriting immutable candidate. Q&A outcome ANSWERED/INSUFFICIENT/CONFLICTED distinct from execution. Workflow instance in-flight pinned published version; archive prevents new use, not terminal revive. State codes are logical, exact point-of-no-return, event ordering, idempotency and allowed PDF modification need proof and D03. See [business rules](business-rules.md) and [signing protocol](pki-and-signing.md).
