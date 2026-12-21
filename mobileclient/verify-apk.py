"""Verify that the APK packages the current shared hooks and independent bootstrap."""
from pathlib import Path
import sys
import zipfile

project = Path(__file__).resolve().parent
with zipfile.ZipFile(sys.argv[1]) as apk:
    for entry, source in {
        'assets/injects.js': project.parent / 'assets/injects.js',
        'assets/wrapper.js': project / 'app/src/main/assets/wrapper.js',
    }.items():
        if apk.read(entry) != source.read_bytes():
            raise SystemExit(f'Packaged {entry} does not match its source')
    if any('keystore' in name.lower() or name.endswith(('.p12', '.jks')) for name in apk.namelist()):
        raise SystemExit('Signing material must never be included in the APK')
print('APK contains the current shared hooks and wrapper bootstrap; no keystore is packaged.')
