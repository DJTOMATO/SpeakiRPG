#
# SpeakiRPG Desktop / SpeakiMod+
# Copyright (C) 2026 DJTOMATO (and contributors, where applicable)
# Repository: https://github.com/DJTOMATO/SpeakiRPG
#
# Licensed under the GNU General Public License v3.0 (GPL-3.0).
# See the LICENSE file in the repository root for full terms.
#
# Attribution & Distribution Notice:
# - Retain this copyright and origin header and credit SpeakiRPG Desktop /
#   SpeakiMod+ (DJTOMATO) in copies or derivative works.
# - Under GPL-3.0, distributed modifications must remain licensed under
#   GPL-3.0 with corresponding source availability.
# - Provided "AS IS", without warranty of any kind, express or implied.
#
import os
import sys
import json
import re
import hashlib
import subprocess

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))

# Resolve repository root dynamically (parent of modules/)
REPO_ROOT = os.path.abspath(os.path.join(SCRIPT_DIR, ".."))
MODULES_DIR = os.path.join(REPO_ROOT, "modules") if os.path.isdir(os.path.join(REPO_ROOT, "modules")) else SCRIPT_DIR
OUT_PATH = os.path.join(REPO_ROOT, "SpeakiMod.js")
UPSTREAM_HEADER = "/*\n * SpeakiMod (speakimod.js)"
SPEAKIMOD_PLUS_HEADER = "/*\n * SpeakiMod+ modifications and additions:"
REPOSITORY_HEADER = "/*\n * SpeakiRPG Desktop / SpeakiMod+"


def take_leading_comment(content, marker, file_name):
    if not content.startswith(marker):
        raise ValueError(f"{file_name} is missing its expected leading header")
    end = content.find("*/")
    if end == -1:
        raise ValueError(f"{file_name} has an unterminated leading header")
    return content[:end + 2], content[end + 2:].lstrip("\r\n")

# Optional movie duration check if updater script is present
movies_txt = os.path.join(REPO_ROOT, 'assets', 'movies.txt')
if not os.path.exists(movies_txt):
    movies_txt = os.path.join(REPO_ROOT, 'movies.txt')
updater_script = os.path.join(REPO_ROOT, 'tools', 'update_movies.py')
if os.path.exists(movies_txt) and os.path.exists(updater_script):
    try:
        tools_dir = os.path.dirname(updater_script)
        if tools_dir not in sys.path:
            sys.path.insert(0, tools_dir)
        from update_movies import update_movies_file
        update_movies_file(movies_txt)
    except Exception as e:
        print(f"Notice: movies.txt check skipped ({e})")

# Automatically discover and sort all JS module files (e.g. 01_core.js ... 19_cinema.js)
module_files = sorted([
    f for f in os.listdir(MODULES_DIR)
    if f.endswith('.js') and f[0:2].isdigit()
])

if not module_files:
    print(f"[-] Error: No module files found in {MODULES_DIR}")
    sys.exit(1)

print(f"Bundling {len(module_files)} modules from modules/ into SpeakiMod.js...")

bundled_modules = []
upstream_header = None
speaki_mod_plus_header = None
for file_name in module_files:
    file_path = os.path.join(MODULES_DIR, file_name)
    with open(file_path, 'r', encoding='utf-8') as f:
        content = f.read()
        if file_name == "01_core.js":
            upstream_header, content = take_leading_comment(content, UPSTREAM_HEADER, file_name)
            speaki_mod_plus_header, content = take_leading_comment(content, SPEAKIMOD_PLUS_HEADER, file_name)
        elif content.startswith(REPOSITORY_HEADER):
            _, content = take_leading_comment(content, REPOSITORY_HEADER, file_name)
        lines = len(content.splitlines())
        print(f"  + {file_name.ljust(26)} ({lines} lines)")
        bundled_modules.append(content)

if upstream_header is None or speaki_mod_plus_header is None:
    print("[-] Error: Required bundle attribution headers were not found.")
    sys.exit(1)

bundled_code = upstream_header + "\n\n" + speaki_mod_plus_header + "\n\n"
bundled_code += "".join(content + "\n\n" for content in bundled_modules)

with open(OUT_PATH, 'w', encoding='utf-8') as f:
    f.write(bundled_code)

total_lines = len(bundled_code.splitlines())
print(f"\nSuccessfully wrote SpeakiMod.js ({total_lines} lines).\n")

print("[1/2] Running syntax check (node -c)...")
result = subprocess.run(['node', '-c', OUT_PATH], capture_output=True, text=True)
if result.returncode == 0:
    print("Syntax check: PASS\n")
else:
    print("Syntax check: FAIL")
    print(result.stderr)
    sys.exit(1)

# Write deterministic lightweight version.json for live update detection
build_hash = hashlib.sha256(bundled_code.encode("utf-8")).hexdigest()[:16]
proto_match = re.search(r'const\s+SPKMOD_PROTOCOL_VERSION\s*=\s*(\d+)', bundled_code)
protocol_ver = int(proto_match.group(1)) if proto_match else 1
cli_args = sys.argv[1:]
auto_reload = "--auto-reload" in cli_args
version_path = os.path.join(REPO_ROOT, "version.json")

# Preserve the existing display version in version.json unless overridden via --version
mod_version = "v3.1.0"
if os.path.exists(version_path):
    try:
        with open(version_path, "r", encoding="utf-8") as existing_vf:
            existing_data = json.load(existing_vf)
            if isinstance(existing_data, dict) and isinstance(existing_data.get("version"), str) and existing_data["version"].strip():
                mod_version = existing_data["version"].strip()
    except Exception:
        pass

for idx, arg in enumerate(cli_args):
    if arg == "--version" and idx + 1 < len(cli_args) and cli_args[idx + 1].strip():
        mod_version = cli_args[idx + 1].strip()
    elif arg.startswith("--version=") and arg.split("=", 1)[1].strip():
        mod_version = arg.split("=", 1)[1].strip()

with open(version_path, "w", encoding="utf-8") as vf:
    json.dump({
        "version": mod_version,
        "build": build_hash,
        "protocol": protocol_ver,
        "autoReload": auto_reload,
    }, vf, indent=2)
    vf.write("\n")
print(f"[2/2] Updated version.json (version={mod_version}, build={build_hash}, protocol={protocol_ver}, autoReload={str(auto_reload).lower()})\n")
