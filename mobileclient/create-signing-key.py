"""Create the new app's long-lived signing identity once, without printing secrets."""
import base64
import os
from pathlib import Path
import secrets
import shutil
import subprocess

project = Path(__file__).resolve().parent
destination = project / '.signing'
store = destination / 'release.p12'
secret_file = destination / 'github-secrets.env'
if store.exists() or secret_file.exists():
    raise SystemExit('Signing material already exists. Reuse and back it up; do not replace the release key.')

java_home = os.environ.get('JAVA_HOME')
keytool = str(Path(java_home) / 'bin' / ('keytool.exe' if os.name == 'nt' else 'keytool')) if java_home else shutil.which('keytool')
if not keytool or not Path(keytool).is_file():
    raise SystemExit('Set JAVA_HOME to JDK 17 or put keytool on PATH.')

destination.mkdir(mode=0o700, parents=True, exist_ok=True)
password = secrets.token_urlsafe(36)
environment = dict(os.environ, SPEAKI_NEW_KEY_PASSWORD=password)
subprocess.run([
    keytool, '-genkeypair', '-noprompt', '-storetype', 'PKCS12', '-keystore', str(store),
    '-alias', 'speaki-mobile', '-keyalg', 'RSA', '-keysize', '3072', '-validity', '10000',
    '-dname', 'CN=SpeakiRPG Android, O=DJTOMATO',
    '-storepass:env', 'SPEAKI_NEW_KEY_PASSWORD', '-keypass:env', 'SPEAKI_NEW_KEY_PASSWORD',
], env=environment, check=True)
values = {
    'ANDROID_KEYSTORE_BASE64': base64.b64encode(store.read_bytes()).decode('ascii'),
    'ANDROID_KEYSTORE_PASSWORD': password,
    'ANDROID_KEY_ALIAS': 'speaki-mobile',
    'ANDROID_KEY_PASSWORD': password,
}
with secret_file.open('x', encoding='utf-8', newline='\n') as output:
    output.write(''.join(f'{name}={value}\n' for name, value in values.items()))
store.chmod(0o600)
secret_file.chmod(0o600)
print('Created a new signing key and GitHub secrets file in mobileclient/.signing/.')
print('Back up both files securely. They are ignored by Git and must never be committed.')
print('Repository setup: gh secret set --repo DJTOMATO/SpeakiRPG --env-file mobileclient/.signing/github-secrets.env')
