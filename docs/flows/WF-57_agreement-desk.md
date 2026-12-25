# WF-57 — Agreement Desk

> D05: business workflow retained. Future physical API/table names, if shown, are historical examples; freeze contracts only at slice activation.

**Feature links:** [F15-07](../features/F15-07_ai-review-contract-theo-playbook-phien-ban-hoa/technical-spec.md), [F22-01](../features/F22-01_agreement-desk-request-intake-task-board-va-assignment/technical-spec.md), [F22-02](../features/F22-02_clause-library-versioned-review-playbooks/technical-spec.md), [F22-03](../features/F22-03_negotiation-workspace-comment-redline-va-revision-comparison/technical-spec.md), [F22-04](../features/F22-04_human-approvals-finalization-handoff-to-signing-lifecycle/technical-spec.md)

**Business workflow:**

| WF-57 Agreement Desk | requester/reviewer/sender | request→triage→review/redline/new version→approve exact version→explicit draft handoff; stale/deny/reject, approval ≠ signature |

For transition/state guard, trust boundary and durable consistency see [state design](../system/states.md), [architecture](../system/architecture-detail.md), [canonical business rules](../system/business-rules.md). Do not assume physical API or enum yet.

## D04 related UI (proposed)
- [S13 So sánh phiên bản](../screens/S13_so-sanh-phien-ban/spec.md) — /w/:workspaceId/documents/:documentId/compare
- [S18 Review & send](../screens/S18_review-send/spec.md) — /w/:workspaceId/envelopes/:envelopeId/review
- [S61 Playbook review & suggested redlines](../screens/S61_playbook-review-suggested-redlines/spec.md) — /w/:workspaceId/intelligence/review/:documentVersionId
- [S64 Request inbox/queue](../screens/S64_request-inbox-queue/spec.md) — /w/:workspaceId/agreement-requests
- [S65 Request detail/negotiation](../screens/S65_request-detail-negotiation/spec.md) — /w/:workspaceId/agreement-requests/:requestId
- [S66 Clause library/playbook admin](../screens/S66_clause-library-playbook-admin/spec.md) — /w/:workspaceId/settings/playbooks
Backend is authoritative; UI labels follow state guard; no direct key action or AI sensitive action.
