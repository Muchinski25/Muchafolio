#!/usr/bin/env python3
"""Baixa todas as imagens e vídeos do seu portfólio do Framer para a pasta img/.
Rode UMA vez no seu computador, dentro da pasta do site:  python3 baixar-imagens.py
Depois disso o site não depende mais do Framer (pode cancelar o plano)."""
import re, pathlib, urllib.request, sys

root = pathlib.Path(__file__).parent
out = root / "img"
out.mkdir(exist_ok=True)
ids = set()
for f in root.glob("*.html"):
    txt = f.read_text(encoding="utf-8")
    ids.update(re.findall(r'data-(?:img|video)="([^"]+)"', txt))

print(f"{len(ids)} arquivos para baixar")
fail = []
for i, name in enumerate(sorted(ids), 1):
    dest = out / name
    if dest.exists() and dest.stat().st_size > 0:
        continue
    url = "https://framerusercontent.com/assets/" + name
    try:
        req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
        with urllib.request.urlopen(req, timeout=60) as r, open(dest, "wb") as fh:
            fh.write(r.read())
        print(f"[{i}/{len(ids)}] ok  {name}")
    except Exception as e:
        fail.append(name)
        print(f"[{i}/{len(ids)}] ERRO {name}: {e}")
print("Pronto." if not fail else f"Falharam {len(fail)}: {fail}")
