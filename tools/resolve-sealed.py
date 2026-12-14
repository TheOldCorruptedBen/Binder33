#!/usr/bin/env python3
"""Issue the deployment envelope only for an official, current declaration."""
import argparse
import base64
from datetime import datetime, timezone
import json
from pathlib import Path
import tempfile

EVENT = 'b33:2026-12-21'
DEADLINE = datetime.fromisoformat('2026-12-20T23:00:00+00:00')
COMMANDS = {'Pari gagné': 'victory', 'Pari perdu': 'defeat'}
ROOT = Path(__file__).resolve().parents[1]
PENDING = {'status': 'pending'}


def javascript_config(path, name):
    prefix = f'const {name} = '
    source = path.read_text(encoding='utf-8').strip()
    if not source.startswith(prefix) or not source.endswith(';'):
        raise ValueError('Configuration illisible.')
    return json.loads(source[len(prefix):-1])


def validate_declaration(command, now, current):
    if command not in COMMANDS:
        raise ValueError('Déclaration officielle requise.')
    if now < DEADLINE:
        raise ValueError('La résolution est verrouillée jusqu’au 21 décembre 2026 à 00 h 00, heure de Paris.')
    if current != PENDING:
        raise ValueError('Le pari a déjà été résolu ou son état doit être vérifié.')
    return COMMANDS[command]


def signed_envelope(status, issued_at, packet, public_key):
    from cryptography.hazmat.primitives import hashes, serialization
    from cryptography.hazmat.primitives.asymmetric import ec, utils

    if packet['protocol'] != EVENT or packet['publicKey'] != public_key:
        raise ValueError('Le dossier de résolution ne correspond pas à cette version.')
    signer = serialization.load_der_private_key(base64.b64decode(packet['signer']), password=None)
    derived = signer.public_key().public_bytes(serialization.Encoding.DER,serialization.PublicFormat.SubjectPublicKeyInfo)
    if base64.b64encode(derived).decode() != public_key:
        raise ValueError('La clef ne correspond pas au dispositif publié.')
    grants = packet['grants'][status]
    message = json.dumps([EVENT,status,issued_at,grants],separators=(',',':')).encode()
    der = signer.sign(message,ec.ECDSA(hashes.SHA256()))
    r,s = utils.decode_dss_signature(der)
    return dict(status=status,issuedAt=issued_at,grants=grants,
                signature=base64.b64encode(r.to_bytes(32,'big')+s.to_bytes(32,'big')).decode())


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('declaration', choices=COMMANDS)
    parser.add_argument('--packet', type=Path, required=True)
    args = parser.parse_args()
    config = ROOT / 'sealed-release.js'
    now = datetime.now(timezone.utc)
    try:
        status = validate_declaration(args.declaration,now,javascript_config(config,'sealedB33Release'))
        packet = json.loads(args.packet.read_text(encoding='utf-8'))
        public = javascript_config(ROOT / 'sealed-package.js','sealedB33Package')['publicKey']
        release = signed_envelope(status,int(now.timestamp()*1000),packet,public)
    except (OSError,ValueError,TypeError,KeyError) as error:
        parser.exit(1,f'{error}\n')
    with tempfile.NamedTemporaryFile(mode='w',encoding='utf-8',dir=ROOT,delete=False) as temp:
        path = Path(temp.name)
        temp.write('const sealedB33Release = '+json.dumps(release,separators=(',',':'))+';\n')
    path.chmod(0o644)
    path.replace(config)
    print('Autorisation enregistrée pour la version candidate.')


if __name__ == '__main__':
    main()
