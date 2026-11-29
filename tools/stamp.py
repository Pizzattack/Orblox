#!/usr/bin/env python3
"""Assemble le site dans un dossier de sortie et prépare le service worker.
Usage : python3 tools/stamp.py [--out _site] [--build IDENTIFIANT]
Copie index.html, manifest, levels/, icons/, sw.js vers le dossier de sortie, puis remplace dans sw.js
__BUILD__ (identifiant de version) et __PRECACHE__ (liste des fichiers à mémoriser hors ligne)."""
import argparse, json, os, shutil, time
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ap = argparse.ArgumentParser()
ap.add_argument('--out', default='_site'); ap.add_argument('--build', default=time.strftime('%Y%m%d%H%M%S'))
a = ap.parse_args()
out = os.path.join(root, a.out)
shutil.rmtree(out, ignore_errors=True); os.makedirs(out)
for f in ('index.html', 'manifest.webmanifest', 'i18n.js'): shutil.copy(os.path.join(root, f), out)
for d in ('levels', 'icons', 'img', 'locales'): shutil.copytree(os.path.join(root, d), os.path.join(out, d))
open(os.path.join(out, '.nojekyll'), 'w').close()
files = ['./', 'index.html', 'manifest.webmanifest', 'i18n.js']
for d in ('levels', 'icons', 'img', 'locales'):
    files += [d + '/' + f for f in sorted(os.listdir(os.path.join(out, d)))]
sw = open(os.path.join(root, 'sw.js'), encoding='utf-8').read()
sw = sw.replace('__BUILD__', a.build[:40]).replace('__PRECACHE__', json.dumps(files))
open(os.path.join(out, 'sw.js'), 'w', encoding='utf-8').write(sw)
print('site prêt dans', a.out, '| build', a.build[:40], '|', len(files), 'fichiers mis en cache')
