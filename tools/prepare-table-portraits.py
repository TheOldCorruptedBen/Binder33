#!/usr/bin/env python3
"""Export three square expressions without distorting their source geometry.

Usage: python3 tools/prepare-table-portraits.py --id mina --sheet /path/sheet.png
Only caption-free horizontal sheets of three square panels are accepted.
"""
import argparse
import json
from pathlib import Path
import subprocess

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('--id', required=True)
parser.add_argument('--sheet', type=Path, required=True)
args = parser.parse_args()
root = Path(__file__).resolve().parents[1]
# IDs are checked before constructing any output path.
cast_ids = subprocess.check_output(['node', '-e',
    "console.log(JSON.stringify(require('./table-cast.js').map(x=>x.id)))"],
    cwd=root, text=True)
if args.id not in json.loads(cast_ids):
    parser.error('Unknown traveler')
width, height = map(int, subprocess.check_output(
    ['magick', 'identify', '-format', '%w %h', str(args.sheet)], text=True).split())
if width != 3 * height or height < 384:
    parser.error('Use a caption-free 3:1 sheet containing three square panels')
margin = 4
side = height - 2 * margin
for index, suffix in enumerate(['', '-negative', '-positive']):
    target = root / 'mastery-art' / f'guest-{args.id}{suffix}.webp'
    subprocess.run(['magick', str(args.sheet), '-crop',
        f'{side}x{side}+{index * height + margin}+{margin}', '+repage',
        '-filter', 'point', '-resize', '384x384', '-quality', '88', str(target)], check=True)
print(json.dumps({'id': args.id, 'source': [width, height],
    'squareCrop': [side, side], 'output': [384, 384], 'uniformScale': 384 / side}))
