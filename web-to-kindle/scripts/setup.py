"""Interactive setup. Store preferences outside the distributable skill."""
import json
import os
from pathlib import Path
import re
import sys
import tempfile

config = Path.home() / ".config" / "web-to-kindle" / "config.json"

def valid(address):
    return isinstance(address, str) and bool(re.fullmatch(
        r"[A-Za-z0-9_+-]+(?:\.[A-Za-z0-9_+-]+)*@kindle\.com", address, re.I | re.ASCII))

def read():
    try:
        data = json.loads(config.read_text(encoding="utf-8"))
        if isinstance(data, dict):
            if data == {"mode": "local"}:
                return data
            if data.get("mode") == "kindle" and valid(data.get("recipient")):
                return {"mode": "kindle", "recipient": data["recipient"]}
    except (OSError, ValueError):
        pass
    return {"mode": "unconfigured"}

def configure():
    choice = input("选择默认模式 [1] 发送到 Kindle  [2] 仅本地导出 EPUB > ").strip()
    if choice == "2":
        data = {"mode": "local"}
    elif choice == "1":
        address = input("请输入自己的 Send to Kindle 邮箱（以 @kindle.com 结尾）> ").strip()
        if not valid(address):
            sys.exit("地址格式有误，请重新配置。")
        if input("确认收件地址为 " + address + " ？[y/N] ").strip().lower() != "y":
            sys.exit("已取消，原配置未更改。")
        data = {"mode": "kindle", "recipient": address}
    else:
        sys.exit("未选择有效模式，原配置未更改。")
    config.parent.mkdir(mode=0o700, parents=True, exist_ok=True)
    with tempfile.NamedTemporaryFile(mode="w", encoding="utf-8", dir=config.parent, delete=False) as f:
        json.dump(data, f)
    os.replace(f.name, config)
    print("配置已保存。未发送邮件。")
    if choice == "1":
        print("请在 Codex 中连接 Gmail，并将发件地址加入亚马逊认可的发件人列表。")

if __name__ == "__main__":
    if sys.argv[1:] == ["--status"]:
        print(json.dumps(read()))
    elif not sys.argv[1:]:
        configure()
    else:
        sys.exit("Usage: setup.py [--status]")
