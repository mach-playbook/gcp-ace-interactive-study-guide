#!/usr/bin/env python3
"""Remove Windows NTFS Zone.Identifier metadata files without inline shell find."""

import argparse
import os
from pathlib import Path
import sys
from typing import List, Optional, Set


EXCLUDED_DIRS: Set[str] = {".git", "node_modules", "vendor", ".metrics"}
ZONE_SUFFIXES = (":Zone.Identifier", ".Zone.Identifier")


def default_repo_root() -> Path:
    return Path(__file__).resolve().parent.parent


def find_zone_files(root: Path) -> List[Path]:
    matches: List[Path] = []
    for current_root, dirs, files in os.walk(str(root)):
        dirs[:] = sorted(d for d in dirs if d not in EXCLUDED_DIRS)
        for name in sorted(files):
            if name.endswith(ZONE_SUFFIXES):
                matches.append(Path(current_root) / name)
    return matches


def main(argv: Optional[List[str]] = None) -> int:
    parser = argparse.ArgumentParser(
        description="Detecta y elimina archivos residuales *:Zone.Identifier y *.Zone.Identifier."
    )
    parser.add_argument(
        "--root",
        type=Path,
        default=default_repo_root(),
        help="Directorio raíz del repositorio a escanear.",
    )
    parser.add_argument(
        "--dry-run",
        action="store_true",
        help="Lista los archivos encontrados sin eliminarlos.",
    )
    args = parser.parse_args(argv)

    root = args.root.resolve()
    if not root.is_dir():
        print(f"❌ Directorio raíz inválido: {root}", file=sys.stderr)
        return 1

    matches = find_zone_files(root)
    if not matches:
        mode_note = " (dry-run)" if args.dry_run else ""
        print(f"✅ Sin archivos Zone.Identifier en {root}{mode_note}.")
        return 0

    if args.dry_run:
        print(f"⚠️ Se encontraron {len(matches)} archivos Zone.Identifier (dry-run, sin borrar):")
        for item in matches:
            print(f"  - {item}")
        return 0

    removed = 0
    errors = 0
    for item in matches:
        try:
            item.unlink()
            removed += 1
            print(f"🧹 Eliminado: {item}")
        except OSError as exc:
            errors += 1
            print(f"❌ Error al eliminar {item}: {exc}", file=sys.stderr)

    print(f"✅ Limpieza completada: {removed} eliminados, {errors} errores.")
    return 1 if errors > 0 else 0


if __name__ == "__main__":
    sys.exit(main())
