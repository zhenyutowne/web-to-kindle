from pathlib import Path
import os
import shutil
import subprocess
import sys

source = Path(__file__).resolve().parent / "web-to-kindle"
dest = Path(os.getenv("CODEX_HOME") or Path.home() / ".codex") / "skills" / source.name
if dest.exists():
    sys.exit("已有同名 Skill，未覆盖。请先备份并移走旧版。")
subprocess.run([sys.executable, str(source / "scripts/setup.py")], check=True)
dest.parent.mkdir(parents=True, exist_ok=True)
shutil.copytree(source, dest)
print("安装成功。请重新打开 Codex。")
