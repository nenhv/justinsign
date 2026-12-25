"""Read-only rules shared by the roadmap, selector and static documentation checks."""
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SETUP = "FOUNDATION_SETUP"
BE_STATES = {
    "SPEC_CANDIDATE_P01_NOT_RUN": "P01 candidate",
    "SPEC_LOGICAL_NOT_RUN": "Planned",
    "BE_READY": "Ready",
    "BE_IN_PROGRESS": "In progress",
    "BE_IMPLEMENTED_UNVERIFIED": "Implemented, unverified",
    "BLOCKED": "Blocked",
}
UI_STATES = {
    "UNKNOWN_NOT_STARTED": "Pending", "UNKNOWN": "Pending", "UI_PENDING": "Pending",
    "UI_RUNNABLE": "Chạy được · chờ test", "UI_PENDING_APPROVAL": "Await approval",
    "UI_INTEGRATED": "Test tay", "BLOCKED": "Blocked",
}


def journal_section(record, axis, root=ROOT):
    """A reference must resolve to the same subject and stage in a project journal."""
    path = record.get(axis + "_evidence")
    if not isinstance(path, str) or not re.fullmatch(r"docs/journals/[\w.-]+\.md", path):
        return ""
    target = (root / path).resolve()
    if target.parent != (root / "docs/journals").resolve() or not target.is_file():
        return ""
    subject = record["feature_id"] or SETUP
    header = f"## {subject} {'BE' if axis == 'backend' else 'UI'}"
    parts = re.split(r"^## ", target.read_text(encoding="utf-8"), flags=re.M)
    matches = [p for p in parts[1:] if p.partition("\n")[0].strip() == header[3:]]
    return matches[0].partition("\n")[2].strip() if len(matches) == 1 else ""


def valid_evidence(record, axis, root=ROOT):
    body = journal_section(record, axis, root)
    # Structure only. Actual run, approval, subclaims and currency still require review.
    if re.findall(r"^Result:[ \t]*(.*)$", body, re.M) != ["PASS"]:
        return False
    required = ["Revision", "Observed", "Fixture"]
    required += ["Command", "Gate"] if axis == "backend" else ["Design", "Manual acceptance"]
    if any(not re.search(rf"^{key}:[ \t]*\S", body, re.M) for key in required):
        return False
    if record["feature_id"] is None:
        return "P01a" in body and axis == "backend"
    if axis == "ui":
        active = record["active_screen_ids"]
        required_screens = active or record["all_screen_ids"]
        return bool(required_screens) and all(
            re.search(rf"\bUIAC-{s}-[0-9]+\b", body) for s in required_screens
        )
    return all(ac in body for ac in record["acceptance_ids"]) and all(
        gate.split()[0] in body for gate in record["technical_gates"]
    )


def label(record, axis="backend", root=ROOT):
    be = axis == "backend"
    state = record.get("backend_status" if be else "ui_delivery_status")
    if record["feature_id"] is None:
        if state in ("SETUP_NOT_RUN", "SETUP_VERIFIED"):
            if state == "SETUP_NOT_RUN":
                return "[ ] Setup/P01a"
            return "[x] Setup proof" if valid_evidence(record, axis, root) else None
        if state not in ("BE_IN_PROGRESS", "BLOCKED", "BE_IMPLEMENTED_UNVERIFIED", "BE_READY"):
            return None
    if state == ("BACKEND_NOT_APPLICABLE" if be else "UI_NOT_APPLICABLE"):
        if be and record.get("operation_ids"):
            return None
        if not (record.get(axis + "_scope_note") or "").strip():
            return None
        return "— UI-only" if be else "— N/A"
    labels = BE_STATES if be else UI_STATES
    if state in labels:
        return "[ ] " + labels[state]
    verified = {"BE_VERIFIED": "BE (scoped)"} if be else {"UI_ACCEPTED": "Manual OK"}
    if be and record["feature_id"] == "F03-01":
        verified["BE_VERIFIED_S02A_SUBSET"] = "S02a subset"
    if state in verified and valid_evidence(record, axis, root):
        return "[x] " + verified[state]
    return None


def backend_done(record):
    return (label(record) or "").startswith(("[x]", "—"))


def validate_progress(manifest):
    foundation = manifest["technical_increments"][SETUP]
    features = {m["feature_id"]: m for m in manifest["features"]}
    for m in [foundation, *features.values()]:
        fid = m["feature_id"] or SETUP
        for axis in (["backend", "ui"] if m is not foundation else ["backend"]):
            if not label(m, axis):
                raise ValueError(f"{fid}: invalid {axis} status, scope or completion evidence")
            if m.get(axis + "_evidence") and not journal_section(m, axis):
                raise ValueError(f"{fid}: missing or invalid {axis} journal section")
        if m.get("backend_status") == "BLOCKED" and not (
                (m.get("backend_scope_note") or "").strip() or m.get("backend_evidence")):
            raise ValueError(f"{fid}: BLOCKED requires blocker and next action")
        if m is foundation:
            continue
        active = m["active_screen_ids"]
        if len(set(active)) != len(active) or not set(active) <= set(m["all_screen_ids"]):
            raise ValueError(f"{fid}: invalid active screen scope")
        if m.get("specification_status") not in DESIGN_STATES:
            raise ValueError(f"{fid}: unknown design readiness")
        if "code_ready" in m or "design_status" in m:
            raise ValueError(f"{fid}: ambiguous feature readiness flag")
        if m["specification_status"].startswith("READY_FOR_"):
            if m["status"] != "PRIMARY_CURRENT_SCOPE":
                raise ValueError(f"{fid}: support or roadmap scope cannot activate a whole feature")
            if not (m.get("design_scope") and m.get("backend_plan") and m.get("technical_gates")):
                raise ValueError(f"{fid}: readiness requires scope, plan and gates")
        if m["specification_status"] == "BLOCKED" and not m.get("review_gap"):
            raise ValueError(f"{fid}: missing design blocker")
        if m.get("ui_delivery_status") == "UI_RUNNABLE":
            body = journal_section(m, "ui")
            for field in ("Revision", "URL", "Fixture", "Observed"):
                if not re.search(rf"^{field}:[ \t]*\S", body, re.M):
                    raise ValueError(f"{fid}: UI_RUNNABLE requires {field} in UI journal")
            if re.findall(r"^Result:[ \t]*(.*)$", body, re.M) not in (["NOT_RUN"], ["FAIL"]):
                raise ValueError(f"{fid}: UI_RUNNABLE requires NOT_RUN or FAIL pending verification")
        if m.get("ui_delivery_status") == "UI_ACCEPTED" and not backend_done(m):
            raise ValueError(f"{fid}: manual acceptance before required backend")
        if label(m).startswith("[x]"):
            for dep in [foundation, *(features[k] for k in m["hard_dependency_ids"])]:
                if not backend_done(dep):
                    raise ValueError(f"{fid}: unfinished prerequisite {dep['feature_id'] or SETUP}")

DESIGN_STATES = {"LOGICAL", "DETAILED", "READY_FOR_POC", "READY_FOR_IMPLEMENTATION", "BLOCKED"}


def next_rank(manifest):
    setup = manifest["technical_increments"][SETUP]
    ranked = sorted(manifest["features"], key=lambda m: m["implementation_rank"])
    return next((m for m in [setup, *ranked] if not backend_done(m)), None)


def disposition(record, manifest):
    """Planning advice only. Never grants execution or closes a gate."""
    if record.get("backend_status") == "BLOCKED" or record.get("specification_status") == "BLOCKED":
        return "BLOCKED"
    if backend_done(record):
        return "REVIEW_EVIDENCE"
    if record["feature_id"] is None:
        return "SETUP"
    if record["specification_status"] in ("LOGICAL", "DETAILED"):
        return "DESIGN_ONLY"
    if next_rank(manifest) != record:
        return "WAIT_RANK"
    if record["status"] != "PRIMARY_CURRENT_SCOPE":
        return "WAIT_ACTIVATION"
    if record["specification_status"] == "READY_FOR_POC":
        return "SCOPED_POC"
    return "CHECK_IMPLEMENTATION_GATES"


def next_mvp(manifest):
    """Prefer a runnable region within the current rank boundary. No gate promotion."""
    focus = next_rank(manifest)
    if focus is manifest["technical_increments"][SETUP]:
        return focus, disposition(focus, manifest)
    for m in sorted(manifest["features"], key=lambda row: row["implementation_rank"]):
        if focus and m["implementation_rank"] > focus["implementation_rank"]:
            break
        if m["status"] != "PRIMARY_CURRENT_SCOPE" or not m["active_screen_ids"]:
            continue
        mode = disposition(m, manifest)
        if mode == "BLOCKED" or m["ui_delivery_status"] == "BLOCKED":
            return m, "BLOCKED"
        if not backend_done(m) and not (
                mode == "CHECK_IMPLEMENTATION_GATES"
                and m["backend_status"] == "BE_IMPLEMENTED_UNVERIFIED"):
            continue
        if m["ui_delivery_status"] == "UI_RUNNABLE":
            return m, "TEST_FLOW"
        if m["ui_delivery_status"] in ("UNKNOWN_NOT_STARTED", "UNKNOWN", "UI_PENDING"):
            return m, "BUILD_UI"
    return (focus, disposition(focus, manifest)) if focus else (None, "REVIEW_GATES")


def local_rules(text):
    """Expand local registry references such as F05-02–05, without guessing by prefix."""
    from collections import defaultdict
    by_feature = defaultdict(list)
    for row in text.splitlines():
        cells = [s.strip() for s in row.split("|")]
        if len(cells) < 5 or not re.fullmatch(r"BR\d\d-\d\d", cells[1]):
            continue
        for domain, start, end in re.findall(r"F(\d\d)-(\d\d)(?:[–-](\d\d))?", cells[-2]):
            for n in range(int(start), int(end or start) + 1):
                by_feature[f"F{domain}-{n:02}"].append(cells[1])
    return by_feature


def rule_ids(catalog_entry, local):
    fid = catalog_entry["id"]
    module = catalog_entry["module"]
    family = {"M15": ("AI", 8), "M16": ("AI", 8), "M17": ("AGR", 2),
              "M18": ("NOT", 3), "M20": ("AUTO", 2)}.get(module)
    ids = list(catalog_entry["rules"]) + local.get(fid, [])
    # Local trust rules also use bullet definitions. Include explicit cross-domain
    # references from the authored text, never yesterday's generated projection.
    directory = ROOT / "docs" / catalog_entry["dir"]
    spec = (directory / "technical-spec.md").read_text(encoding="utf-8")
    body = spec.partition("<!-- END FEATURE CONTEXT -->")[2].partition("## Giao diện")[0]
    ids.extend(re.findall(r"\bBR(?:\d\d-|-)(?:[A-Z]+-)?\d\d\b", body))
    if family:
        prefix, count = family
        ids.extend(f"BR-{prefix}-{n:02}" for n in range(1, count + 1))
    return list(dict.fromkeys(ids))
