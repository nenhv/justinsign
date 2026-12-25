#!/usr/bin/env python3
"""Select one work package. Static metadata never authorizes a gate or an implementation."""
import argparse
import json
import re
import sys

sys.dont_write_bytecode = True
from progress import ROOT, SETUP, backend_done, validate_progress, disposition, local_rules, rule_ids, next_mvp

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8")


def read(path):
    return json.loads((ROOT / path).read_text(encoding="utf-8"))


manifest = read("docs/generated/feature-context-manifest.json")
features = {f["feature_id"]: f for f in manifest["features"]}
catalog = {f["id"]: f for f in read("docs/generated/features.json")["features"]}
local = local_rules((ROOT / "docs/system/business-rules.md").read_text(encoding="utf-8"))
owners = {t["name"]: t["owner"] for t in read("docs/system/schema-registry.json")["tables"]}
operations = {o["id"]: o for o in read("docs/system/operation-registry.json")["operations"]}
screens = {s["id"]: s for s in read("docs/generated/screens.json")}
foundation = manifest["technical_increments"][SETUP]
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("feature", nargs="?", help="Fxx-yy")
parser.add_argument("--next", action="store_true", help="First unfinished rank and gate")
parser.add_argument("--mvp", action="store_true", help="Next runnable flow, compact context")
parser.add_argument("--stage", choices=("design", "backend", "ui", "test"), default="backend")
parser.add_argument("--brief", action="store_true", help="Compact view of --next or one feature")
parser.add_argument("--stitch", action="store_true", help="Print the visual brief for a verified backend region")
parser.add_argument("--screen", help="One screen only, with --features")
parser.add_argument("--features", nargs="+", help="Only the requested feature regions")


def ranges(path, pattern, keys):
    """Return one-based line ranges, derived on each run instead of stored line offsets."""
    lines = (ROOT / path).read_text(encoding="utf-8").splitlines()
    hits = [(n, m[1]) for n, line in enumerate(lines, 1) if (m := re.match(pattern, line))]
    spans = {}
    for (start, name), (stop, _) in zip(hits, hits[1:] + [(len(lines) + 1, "")]):
        if name in keys:
            spans[name] = [start, stop - 1]
    if set(spans) != set(keys):
        raise ValueError(f"{path}: missing context sections {set(keys) - set(spans)}")
    return spans


def technical(f):
    fid = f["feature_id"]
    ops = f["operation_ids"]
    tables = [x["section"] for x in f["database_sections"]]
    result = {
        "gate_section": "docs/system/vertical-slices.md → Slice " + f["delivery_slice"],
        "security": f["security"],
        "database_sections": f["database_sections"],
        "operation_ids": ops,
        "api_path": f["api_path"],
        "source_paths": {k: v for k, v in f["source_paths"].items() if k != "frontend"},
        "test_paths": {**f["test_paths"], "specification": f["feature_entry"] + "#ca-kiểm-thử"},
    }
    if not ops:
        result.pop("api_path")
    if not (f["test_paths"].get("proposed") or f["test_paths"].get("actual")):
        result["test_conventions"] = "docs/system/engineering.md#kiểm-thử"
    if f["module_id"] in ("M11", "M12", "M13", "M14") or fid in ("F10-03", "F10-04"):
        result["trust_sections"] = "pki-and-signing.md §§1,8 + " + {
            "M11": "§2 enrollment, §6 trust", "M12": "§§3–6 consent, CMS, fence, verification",
            "M13": "§6 independent verification"
        }.get(f["module_id"], "§§3,5,6 consent, evidence, receipt")
    if f["module_id"] in ("M15", "M16"):
        result["trust_sections"] = "ai-rag.md §§4–6,8 and P08 visibility proof"
    if tables:
        result["schema_registry"] = "docs/system/schema-registry.json → tables[].name"
        result["db_lines"] = ranges("docs/system/database-schema.md", r"^#{1,2} (.+)$", tables)
    if ops:
        paths = {k: o["path"] for k, o in operations.items()}
        spans = ranges(f["api_path"], r"^(?:  )?(/[^:]+|components):$", [paths[k] for k in ops])
        result["api_lines"] = {k: spans[paths[k]] for k in ops}
        result["shared_http"] = "servers + components, docs/system/api-contract.md → S01"
    if f["status"] == "PRIMARY_CURRENT_SCOPE":
        result["task_lines"] = ranges(f["backend_tasks"], r"^## (\S+)", ["02-0" + str(f["implementation_rank"])])
        result["iam_transaction"] = "Transaction protocol → Audit facts by command"
        result["iam_sections"] = {
            "F01-01": "Algorithm through Registration browser binding, Normalization and proof bytes, Minimal S01 dispatch persistence",
            "F01-02": "Preauth, Authenticated S09 snapshot, Normalization and proof bytes",
            "F01-04": "Scope and worker decisions (cookies), Authenticated S09 snapshot",
        }[fid] + ". Also S01 executable policy, precise errors and Red-team closure for relevant guards."
        result["engineering"] = "docs/system/engineering.md"
        result["engineering_lines"] = ranges(
            result["engineering"], r"^## (.+)$",
            ["Thêm capability", "Backend", "Express 5 adapter", fid, "Kiểm thử"],
        )
    else:
        result["contract_boundary"] = (
            "S01 support references only. Full feature is logical, no new API or DDL frozen."
            if f["status"] == "PARTIAL_S01_SUPPORT" else
            "Design only. No frozen physical API/DDL. Read domain-model.md and the feature decision."
        )
    if f.get("proof_start"):
        start = f["proof_start"]
        result["proof_start"] = {**start, "api_lines": {op: result["api_lines"][op] for op in start["operation_ids"]}}
    return result


def frontend_conventions():
    path = "docs/system/engineering.md"
    return {"engineering": path, "engineering_lines": ranges(path, r"^## (.+)$", ["Frontend"])}


def permission_rows(f):
    if f["module_id"] == "M01":
        return {"F01-01": "Public IAM S01", "F01-02": "Public IAM S01, Preauth, Account"}.get(f["feature_id"], "Account")
    return {"M02": "Account", "M03": "Organization S02, Document S03", "M05": "Document S03",
            "M04": "Projection M04", "M06": "Envelope M06–08", "M07": "Envelope M06–08",
            "M08": "Envelope M06–08", "M09": "Routing M09, Assignment S04+", "M10": "Assignment S04+, Signing S06", "M11": "PKI S05",
            "M12": "Signing S06", "M13": "Verify S06", "M14": "Evidence M14", "M15": "AI S08", "M16": "AI S08",
            "M17": "Agreements M17", "M18": "Delivery M18", "M19": "Operations M19",
            "M20": "Automation M20", "M21": "Forms M21", "M22": "Desk M22"
            }.get(f["module_id"], "Principal table + feature guard")


def context(f, stage, screen=None):
    keys = ("feature_id", "module_id", "name", "delivery_slice", "implementation_rank",
            "hard_dependency_ids", "required_support_capabilities", "technical_gates", "acceptance_ids",
            "specification_status", "implementation_status", "verification_status", "backend_status",
            "ui_delivery_status", "scope_note", "backend_plan", "backend_tasks", "group_closure_gate",
            "backend_evidence", "backend_scope_note", "read_first", "flows")
    result = {k: f[k] for k in keys if k in f}
    result["depth"] = ("ACTIVE" if f["status"] == "PRIMARY_CURRENT_SCOPE" else
                       "UPCOMING" if f["delivery_slice"] == "S02" else "FUTURE")
    fid = f["feature_id"]
    result["stage"] = stage
    result["work_mode"] = disposition(f, manifest)
    result["entry"] = f["feature_entry"]
    result["business_rules"] = rule_ids(catalog[fid], local)
    result["security_rules"] = f["security_ids"]
    result["permission"] = "docs/system/permissions.md → " + permission_rows(f) + " + technical-spec.md → Quyết định nghiệp vụ"
    result["read_first"] = ["AGENTS.md", "docs/development-roadmap.md#current-state"]
    sections = ["Quyết định nghiệp vụ", "Stable acceptance criteria"]
    if stage == "design":
        sections.append("Kịch bản nghiệp vụ")
    elif stage == "ui":
        sections.append("Giao diện")
    elif stage == "test":
        sections.append("Ca kiểm thử")
    result["spec_lines"] = ranges(f["feature_entry"], r"^## (.+)$", sections)
    result["dependency_status"] = [
        {k: features[d][k] for k in ("feature_id", "backend_status", "backend_evidence") if k in features[d]}
        for d in f["hard_dependency_ids"]
    ]
    result["deferred_edges"] = f["deferred_or_incremental_dependency_refs"]
    result["deferred_scope"] = catalog[fid]["scope"]
    if f["status"] == "PARTIAL_S01_SUPPORT":
        result["support_evidence"] = {"feature_id": "F01-01", "journal": features["F01-01"].get("backend_evidence"),
                                      "limit": f["scope_note"]}
    result["table_owners"] = {v["section"]: owners[v["section"]] for v in f["database_sections"]}
    result["logical_owner"] = "docs/system/domain-model.md → " + f["module_id"]
    result["slice"] = "Slice " + f["delivery_slice"]
    decisions = (ROOT / f["feature_entry"]).read_text(encoding="utf-8").split("## Quyết định nghiệp vụ")[-1]
    for field, key in [("Lệnh và dữ liệu", "logical_operation"), ("Cần chốt", "open_decision")]:
        hit = re.search(r"^- " + field + r": (.+)$", decisions, re.M)
        if hit:
            result[key] = hit[1]
    for key in ("design_scope", "review_gap", "ui_evidence", "ui_scope_note"):
        if f.get(key):
            result[key] = f[key]
    result["gate_section"] = "docs/system/vertical-slices.md → " + result["slice"]
    result["done"] = "docs/system/implementation-status.md#completion-evidence"
    result["gate_heading"] = next(line[3:] for line in (ROOT / "docs/system/vertical-slices.md").read_text(
        encoding="utf-8").splitlines() if line.startswith("## " + f["delivery_slice"] + " — "))
    result["lookup"] = [
        "docs/system/business-rules.md → business_rules",
        "docs/system/security-invariants.md → security_rules",
        "permissions → flows → gate_section",
    ]
    result["operation_ids"] = f["operation_ids"]
    result["support"] = {k: manifest["support_capabilities"][k] for k in f["required_support_capabilities"]}
    if stage in ("backend", "test"):
        result.update(technical(f))
        result["lookup"].append("task_lines → protocol → db_lines → api_lines → engineering_lines")
        if stage == "test":
            result["test_focus"] = "technical-spec.md#ca-kiểm-thử → ID/AC, rollback, race, dependency failures. Browser claims require B4."
            result["engineering"] = "docs/system/engineering.md"
            result["engineering_lines"] = ranges(result["engineering"], r"^## (.+)$", ["Kiểm thử"])
    elif stage == "design":
        result["security"] = f["security"]
        result["source_paths"] = f["source_paths"]
        result["decision_refs"] = ["docs/system/decisions.md → Library decisions", "technical-spec.md#quyết-định-nghiệp-vụ"]
        result["lookup"].append("logical_owner → decision_refs → technical-spec.md#ca-kiểm-thử before activation")
    else:
        result["source_paths"] = {"frontend": f["source_paths"]["frontend"]}
        result["lookup"].append("Screen → Interactions, Validation, UI states, Accessibility, Acceptance, Stitch Fxx-yy")
        active = f["active_screen_ids"]
        result["screens"] = []
        for sid in ([screen] if screen else f["all_screen_ids"]):
            s = screens[sid]
            row = {k: s[k] for k in ("id", "route", "design_status",
                                      "operation_ids", "screen_ac_ids", "source_paths_proposed")}
            row.update(path="docs/" + s["path"], design_ref_dir=s["design_reference_dir"],
                       active_region=sid in active)
            row["region_operation_ids"] = [op for op in row["operation_ids"] if op in f["operation_ids"]] if row["active_region"] else []
            row["operation_ids"] = row["region_operation_ids"]
            result["screens"].append(row)
        result["operation_ids"] = list(dict.fromkeys(
            op for s in result["screens"] for op in s["region_operation_ids"]))
        result["design_context"] = ["DESIGN.md", "docs/system/design-tokens.json", "docs/system/stitch-workflow.md"]
        result.update(frontend_conventions())
        result["rule"] = "Check mounted routes, DTOs and journal. Draft with DESIGN.md. Navigation grants no capability."
    if stage == "ui":
        action = "CHECK_REGION_AND_WIRE_UI"
    elif stage == "test":
        action = ("VERIFY_SCOPED_CLAIMS" if result["work_mode"] in (
            "CHECK_IMPLEMENTATION_GATES", "REVIEW_EVIDENCE", "SCOPED_POC") else "DESIGN_TESTS_ONLY")
    elif stage == "design":
        action = "REVIEW_DESIGN_GAPS"
    else:
        action = result["work_mode"]
    if f.get("deferred_acceptance_ids"):
        result["deferred_acceptance_ids"] = f["deferred_acceptance_ids"]
    if f.get("support_operation_refs"):
        result["support_operation_refs"] = f["support_operation_refs"]
    if stage in ("backend", "test") and result["depth"] != "ACTIVE":
        result["lookup"][-1] = "logical_owner → gate_heading → technical-spec.md#ca-kiểm-thử. No new physical contract."
    if stage == "ui" and not any(s["active_region"] for s in result["screens"]):
        action = "REFERENCE_ONLY"
    result["stage_action"] = action
    return result


def stitch_prompt(feature):
    """Export only reviewed visual copy, never journal, schema or runtime data."""
    ids = feature["active_screen_ids"]
    fid = feature["feature_id"]
    if (not ids or feature["status"] != "PRIMARY_CURRENT_SCOPE" or
            feature["backend_status"] != "BE_VERIFIED" or not backend_done(feature) or
            disposition(feature, manifest) != "REVIEW_EVIDENCE"):
        raise ValueError("Stitch needs active screens and verified BE scope. Check --mvp.")
    palette = read("docs/system/design-tokens.json")["palette"]
    colors = ("background", "surface", "onSurface", "onSurfaceVariant", "primary", "secondary",
              "tertiary", "outline", "outlineVariant", "focus", "error", "aiAccent")
    parts = ["TrustSign · Thiết kế một luồng web tiếng Việt. Giữ cùng bố cục và component giữa các bước.",
             ", ".join(key + " " + palette[key] for key in colors),
             "Red Hat Text cho tiêu đề, Instrument Sans cho nội dung. Desktop 1440px và mobile 390px. "
             "Label rõ, focus bàn phím, vùng chạm 44px, input mobile 16px, lỗi ngay dưới trường.",
             "Chỉ thiết kế. Không tạo API, không thêm chức năng. Dùng dữ liệu giả, che thông tin bí mật."]
    for sid in ids:
        screen = screens[sid]
        spec = (ROOT / "docs" / screen["path"]).read_text(encoding="utf-8")
        matches = re.findall(r"^## Stitch " + re.escape(fid) + r"\n(.*?)(?=^## |\Z)", spec, re.M | re.S)
        if len(matches) != 1 or not matches[0].strip():
            raise ValueError(f"{sid}: prepare ## Stitch {fid} from mounted DTOs and screen states first")
        parts.append(f"{sid} · {screen['name']} · {screen['route']}\n" + matches[0].strip())
    return "\n\n".join(parts)


def ui_contract(op):
    """Public fields only. No DB columns, secret values or journal payloads."""
    def fields(schema):
        if "oneOf" in schema:
            return " / ".join(fields(branch) for branch in schema["oneOf"])
        required = schema.get("required", [])
        return ", ".join(name if name in required else name + "?"
                         for name in schema.get("properties", {}))

    return {"http": op["method"].upper() + " " + op["path"],
            "body": fields(op.get("input") or {}),
            "response": str(op["status"]) + " " + fields(op.get("output") or {})}


def brief_context(pack):
    keys = ("entry", "backend_status", "work_mode", "stage_action", "spec_lines", "backend_evidence", "ui_evidence",
            "review_gap", "proof_start", "operation_ids", "engineering_lines")
    result = {k: pack[k] for k in keys if k in pack}
    if pack["stage"] == "ui":
        result["api_contract"] = {op: ui_contract(operations[op]) for op in result.pop("operation_ids")}
        result["screens"] = [{k: s[k] for k in ("id", "route", "path", "operation_ids")}
                             for s in pack["screens"] if s["active_region"]]
    return result


def select(a):
    validate_progress(manifest)
    if a.stitch:
        if a.feature not in features or a.next or a.mvp or a.screen or a.features or a.brief or a.stage != "backend":
            parser.error("Use Fxx-yy --stitch alone")
        return stitch_prompt(features[a.feature])
    if a.mvp:
        if a.next or a.brief or a.feature or a.screen or a.features or a.stage != "backend":
            parser.error("--mvp cannot combine with other selectors")
        target, action = next_mvp(manifest)
        if not target:
            return {"action": action}
        fid = target["feature_id"]
        result = {"next_action": fid or SETUP, "action": action,
                  "work_mode": disposition(target, manifest),
                  "entry": target.get("feature_entry") or target["backend_plan"]}
        if not fid:
            return result
        stage = {"BUILD_UI": "ui", "TEST_FLOW": "test", "DESIGN_ONLY": "design"}.get(action, "backend")
        result["context"] = f"python scripts/feature-context.py {fid} --stage {stage}" + (" --brief" if stage == "ui" else "")
        result["screens"] = [{"id": sid, "route": screens[sid]["route"], "path": "docs/" + screens[sid]["path"]}
                             for sid in target["active_screen_ids"]]
        if action == "BUILD_UI" and target["backend_status"] == "BE_VERIFIED":
            result["stitch"] = f"python scripts/feature-context.py {fid} --stitch"
        for key in ("backend_status", "backend_evidence", "ui_delivery_status", "ui_evidence", "review_gap"):
            if target.get(key):
                result[key] = target[key]
        if action == "BLOCKED":
            result["blocked"] = (target.get("ui_scope_note") or target.get("backend_scope_note")
                                 or target.get("review_gap") or "Review journal.")
        if target["delivery_slice"] == "S02":
            result["prerequisite"] = "Check S01 closure and browser proof before S02."
        return result
    if a.brief and not (a.next or a.feature):
        parser.error("--brief requires --next or one feature")
    if a.next:
        if a.feature or a.screen or a.features or a.stage != "backend":
            parser.error("--next cannot combine with other selectors")
        pending = [m for m in sorted(features.values(), key=lambda m: m["implementation_rank"]) if not backend_done(m)]
        setup = not backend_done(foundation)
        if not pending and not setup:
            return {"status": "NO_PENDING_BACKEND_IN_MANIFEST", "note": "Review manual gates and deferred ACs."}
        focus = foundation if setup else pending[0]
        result = {"next_action": SETUP if setup else focus["feature_id"],
                  "selection": "FIRST_UNFINISHED_BACKEND_BY_RANK_NOT_AUTHORIZATION",
                  "foundation_prerequisite": foundation}
        if pending and not setup:
            result.update(context(pending[0], "backend"))
        if not setup and focus["delivery_slice"] == "S02":
            result["prerequisite"] = "Check S01 B4 closure journal, including actual browser P01 proof. Incomplete evidence blocks activation."
        if setup:
            result["prerequisite"] = "Rank 00 B0/B1 first. Nên runs install and service setup. P01a gates F01-01."
        if focus["backend_status"] == "BLOCKED":
            result["blocked"] = focus.get("backend_scope_note") or focus.get("backend_evidence") or "Review journal."
        result["must_check"] = "Check real source, journal, support and gates. Never skip a blocked rank. After S01 verify group closure before S02."
        if a.brief:
            keep = ("next_action", "selection", "prerequisite", "blocked", "must_check", "entry",
                    "implementation_rank", "work_mode", "specification_status", "design_scope",
                    "review_gap", "backend_status", "dependency_status", "technical_gates", "backend_tasks", "proof_start")
            if setup:
                return {"next_action": SETUP, "work_mode": "SETUP", "prerequisite": result["prerequisite"],
                        "foundation_prerequisite": foundation}
            return {k: result[k] for k in keep if k in result}
        return result
    if a.screen:
        if a.screen == "S00" and not a.feature and not a.features:
            return {**manifest["technical_increments"]["PUBLIC_ENTRY"], **frontend_conventions()}
        if a.feature or not a.features:
            parser.error("--screen requires --features Fxx-yy ...")
        for fid in a.features:
            if fid not in features or a.screen not in features[fid]["all_screen_ids"]:
                parser.error(fid + " not mapped to " + a.screen)
        return {"screen": a.screen, "features": [context(features[i], "ui", a.screen) for i in a.features]}
    if a.features or a.feature not in features:
        parser.error("Provide one valid feature ID such as F01-02")
    pack = context(features[a.feature], a.stage)
    return brief_context(pack) if a.brief else pack


if __name__ == "__main__":
    try:
        result = select(parser.parse_args())
        print(result if isinstance(result, str) else json.dumps(result, ensure_ascii=False, indent=2))
    except ValueError as error:
        parser.error(str(error))
