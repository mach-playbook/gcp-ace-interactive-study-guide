#!/usr/bin/env python3
"""Aggregate local and global AI/MCP telemetry JSONL logs into a budget & health ledger."""

import argparse
import json
import math
import os
from pathlib import Path
import sys
from typing import Any, Dict, List, Optional, Tuple


PROVIDER_ALIASES = {
    "ollama": "ollama-local",
    "ollama-local": "ollama-local",
    "groq": "groq-cloud",
    "groq-cloud": "groq-cloud",
    "nvidia": "nvidia-nim",
    "nvidia-nim": "nvidia-nim",
}

FAILURE_STATUSES = {"fail", "failed", "error", "timeout"}

SENSITIVE_CATEGORIES = {
    "secretos_offline",
    "secretos",
    "offline",
    "sensitive",
    "pii",
    "credentials",
    "secrets",
}


def default_repo_root() -> Path:
    return Path(__file__).resolve().parent.parent


def default_global_log_path() -> Path:
    if os.name == "nt":
        return Path(r"C:\Users\lenin\AppData\Local\Xeon-Nexus-Sentinel\logs\agent-telemetry.jsonl")
    return Path("/mnt/c/Users/lenin/AppData/Local/Xeon-Nexus-Sentinel/logs/agent-telemetry.jsonl")


def normalize_provider(raw_provider: Any) -> str:
    value = str(raw_provider or "unknown").strip().lower()
    return PROVIDER_ALIASES.get(value, value or "unknown")


def safe_int(value: Any, default: int = 0) -> int:
    if value is None or isinstance(value, bool):
        return default
    try:
        return int(value)
    except (TypeError, ValueError):
        return default


def safe_float(value: Any) -> Optional[float]:
    if value is None or isinstance(value, bool):
        return None
    try:
        return float(value)
    except (TypeError, ValueError):
        return None


def percentile_95(values: List[float]) -> Optional[float]:
    if not values:
        return None
    ordered = sorted(values)
    index = min(len(ordered) - 1, math.ceil(0.95 * len(ordered)) - 1)
    return ordered[index]


def is_sensitive_event(record: Dict[str, Any]) -> bool:
    if record.get("sensitive") is True:
        return True
    category = str(record.get("category") or "").strip().lower()
    return category in SENSITIVE_CATEGORIES


def load_jsonl(path: Path) -> Tuple[List[Dict[str, Any]], int]:
    if not path.is_file():
        return [], 0
    records: List[Dict[str, Any]] = []
    malformed = 0
    with path.open("r", encoding="utf-8", errors="replace") as handle:
        for line in handle:
            stripped = line.strip()
            if not stripped:
                continue
            try:
                parsed = json.loads(stripped)
            except json.JSONDecodeError:
                malformed += 1
                continue
            if isinstance(parsed, dict):
                records.append(parsed)
            else:
                malformed += 1
    return records, malformed


def new_bucket() -> Dict[str, Any]:
    return {
        "calls": 0,
        "failures": 0,
        "routed": 0,
        "in_tokens": 0,
        "out_tokens": 0,
        "durations_ms": [],
        "quotas": [],
        "quota_alerts": 0,
    }


def update_bucket(bucket: Dict[str, Any], record: Dict[str, Any]) -> None:
    calls = max(1, safe_int(record.get("calls"), 1))
    status = str(record.get("status") or "").strip().lower()

    bucket["calls"] += calls
    if status in FAILURE_STATUSES:
        bucket["failures"] += calls
    elif status == "routed":
        bucket["routed"] += calls

    bucket["in_tokens"] += max(0, safe_int(record.get("est_in_tokens"), 0))
    bucket["out_tokens"] += max(0, safe_int(record.get("est_out_tokens"), 0))

    duration = safe_float(record.get("duration_ms"))
    if duration is not None and duration >= 0:
        bucket["durations_ms"].append(duration)

    quota = safe_float(record.get("quota_remaining_pct"))
    if quota is not None:
        bucket["quotas"].append(quota)

    if record.get("quota_alert") is True:
        bucket["quota_alerts"] += 1


def summarize_bucket(bucket: Dict[str, Any]) -> Dict[str, Any]:
    calls = bucket["calls"]
    failures = bucket["failures"]
    fail_pct = (failures / calls * 100.0) if calls > 0 else 0.0
    p95 = percentile_95(bucket["durations_ms"])
    min_quota = min(bucket["quotas"]) if bucket["quotas"] else None
    return {
        "calls": calls,
        "failures": failures,
        "routed": bucket["routed"],
        "in_tokens": bucket["in_tokens"],
        "out_tokens": bucket["out_tokens"],
        "fail_pct": round(fail_pct, 2),
        "p95_ms": round(p95, 1) if p95 is not None else None,
        "min_quota_pct": round(min_quota, 2) if min_quota is not None else None,
        "quota_alerts": bucket["quota_alerts"],
    }


def analyze_records(records: List[Dict[str, Any]]) -> Dict[str, Any]:
    by_pair: Dict[Tuple[str, str], Dict[str, Any]] = {}
    by_provider: Dict[str, Dict[str, Any]] = {}

    non_sensitive_calls = 0
    non_sensitive_ollama_calls = 0

    for record in records:
        provider = normalize_provider(record.get("provider"))
        model = str(record.get("model") or "unknown").strip() or "unknown"
        calls = max(1, safe_int(record.get("calls"), 1))

        pair_key = (provider, model)
        if pair_key not in by_pair:
            by_pair[pair_key] = new_bucket()
        update_bucket(by_pair[pair_key], record)

        if provider not in by_provider:
            by_provider[provider] = new_bucket()
        update_bucket(by_provider[provider], record)

        if not is_sensitive_event(record):
            non_sensitive_calls += calls
            if provider == "ollama-local":
                non_sensitive_ollama_calls += calls

    rows: List[Dict[str, Any]] = []
    for (provider, model), bucket in sorted(by_pair.items()):
        summary = summarize_bucket(bucket)
        rows.append({"provider": provider, "model": model, **summary})

    provider_summaries: Dict[str, Dict[str, Any]] = {}
    for provider, bucket in sorted(by_provider.items()):
        provider_summaries[provider] = summarize_bucket(bucket)

    alerts: List[str] = []

    for row in rows:
        min_q = row["min_quota_pct"]
        if (min_q is not None and min_q <= 20.0) or row["quota_alerts"] > 0:
            q_label = f"{min_q:.2f}%" if min_q is not None else "flag quota_alert=true"
            alerts.append(
                f"⚠️ ALERTA CUOTA (≤ 20%): {row['provider']} / `{row['model']}` → cuota mínima observada: {q_label}."
            )

    for provider, summary in provider_summaries.items():
        if summary["calls"] >= 3 and summary["fail_pct"] > 10.0:
            alerts.append(
                f"⚠️ ALERTA ESTABILIDAD: {provider} → {summary['failures']}/{summary['calls']} fallos ({summary['fail_pct']:.1f}% > 10% con ≥ 3 llamadas)."
            )

    for row in rows:
        if row["calls"] >= 3 and row["fail_pct"] > 10.0:
            alerts.append(
                f"⚠️ ALERTA ESTABILIDAD (modelo): {row['provider']} / `{row['model']}` → {row['failures']}/{row['calls']} fallos ({row['fail_pct']:.1f}% > 10% con ≥ 3 llamadas)."
            )

    non_sensitive_ollama_pct = (
        (non_sensitive_ollama_calls / non_sensitive_calls * 100.0)
        if non_sensitive_calls > 0
        else 0.0
    )
    if non_sensitive_calls > 0 and non_sensitive_ollama_pct > 25.0:
        alerts.append(
            f"⚠️ ALERTA ROUTING: `ollama-local` concentra {non_sensitive_ollama_calls}/{non_sensitive_calls} llamadas ({non_sensitive_ollama_pct:.1f}% > 25%) en tareas no-sensibles."
        )

    return {
        "rows": rows,
        "providers": provider_summaries,
        "non_sensitive_calls": non_sensitive_calls,
        "non_sensitive_ollama_calls": non_sensitive_ollama_calls,
        "non_sensitive_ollama_pct": round(non_sensitive_ollama_pct, 2),
        "alerts": alerts,
    }


def render_markdown(
    analysis: Dict[str, Any],
    sources: List[Tuple[str, Path, int, int]],
) -> str:
    lines: List[str] = [
        "# 📊 MCP Budget & Telemetry Ledger",
        "",
        "## Fuentes Analizadas",
    ]
    for label, path, count, malformed in sources:
        status = f"{count} registros" if path.is_file() else "no encontrado (omitido)"
        extra = f", {malformed} líneas inválidas" if malformed > 0 else ""
        lines.append(f"- **{label}**: `{path}` → {status}{extra}")

    lines.extend(["", "## Resumen por Proveedor y Modelo", ""])
    rows = analysis["rows"]
    if not rows:
        lines.append("_Sin registros de telemetría disponibles._")
    else:
        lines.append(
            "| Proveedor | Modelo | Llamadas | Tokens In | Tokens Out | Fallo % | P95 (ms) | Cuota Min % |"
        )
        lines.append("| :--- | :--- | ---: | ---: | ---: | ---: | ---: | ---: |")
        for row in rows:
            p95_str = f"{row['p95_ms']:.1f}" if row["p95_ms"] is not None else "N/A"
            quota_str = (
                f"{row['min_quota_pct']:.2f}%"
                if row["min_quota_pct"] is not None
                else "N/A"
            )
            lines.append(
                f"| {row['provider']} | `{row['model']}` | {row['calls']} | {row['in_tokens']} | {row['out_tokens']} | {row['fail_pct']:.1f}% | {p95_str} | {quota_str} |"
            )

    lines.extend(
        [
            "",
            "## Enrutamiento No-Sensible",
            f"- Tareas no-sensibles totales: **{analysis['non_sensitive_calls']}** llamadas",
            f"- Desviadas a `ollama-local`: **{analysis['non_sensitive_ollama_calls']}** ({analysis['non_sensitive_ollama_pct']:.1f}%)",
            "",
            "## Alertas Activas",
        ]
    )

    alerts = analysis["alerts"]
    if alerts:
        for alert in alerts:
            lines.append(f"- {alert}")
    else:
        lines.append("- ✅ Sin alertas activas (cuotas > 20%, fallos ≤ 10% y routing `ollama-local` ≤ 25% en tareas no-sensibles).")

    return "\n".join(lines)


def main(argv: Optional[List[str]] = None) -> int:
    parser = argparse.ArgumentParser(
        description="Genera el ledger de presupuesto, latencia P95, fallos y alertas MCP."
    )
    parser.add_argument(
        "--local-log",
        type=Path,
        default=default_repo_root() / ".metrics" / "ai_telemetry.jsonl",
        help="Ruta al log JSONL local del proyecto.",
    )
    parser.add_argument(
        "--global-log",
        type=Path,
        default=default_global_log_path(),
        help="Ruta al log JSONL global de telemetría.",
    )
    parser.add_argument(
        "--summary-md",
        action="store_true",
        help="Imprime el resumen en formato Markdown (comportamiento por defecto).",
    )
    parser.add_argument(
        "--json",
        action="store_true",
        help="Imprime el análisis completo en JSON.",
    )
    args = parser.parse_args(argv)

    local_records, local_bad = load_jsonl(args.local_log)
    global_records, global_bad = load_jsonl(args.global_log)
    all_records = local_records + global_records

    analysis = analyze_records(all_records)
    sources = [
        ("Local", args.local_log, len(local_records), local_bad),
        ("Global", args.global_log, len(global_records), global_bad),
    ]

    if args.json:
        payload = {
            "sources": [
                {
                    "label": label,
                    "path": str(path),
                    "records": count,
                    "malformed": bad,
                    "exists": path.is_file(),
                }
                for label, path, count, bad in sources
            ],
            "analysis": analysis,
        }
        print(json.dumps(payload, indent=2, ensure_ascii=False))
    else:
        print(render_markdown(analysis, sources))

    return 0


if __name__ == "__main__":
    sys.exit(main())
