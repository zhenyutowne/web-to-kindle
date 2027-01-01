# Web to Kindle

一个给喜欢在 Kindle 上读短篇小说和长文的人用的 Codex Skill。把文章链接发给 Codex，它会保存 PDF、转换为 EPUB，检查正文和插图，经你授权后通过 Gmail 发送到 Kindle。也可以只保存在本地。

## 让 Codex 帮你安装

复制本仓库的网址，连同下面这段话一起发给 Codex。

> 请帮我安装这个仓库里的 web-to-kindle Skill，检查本机依赖，并引导我运行安装向导。我会在本机填写 Kindle 邮箱。安装后先试着导出一篇文章，只保存在本地。

## 手动安装

1. 先安装 Python 3、Node.js、Google Chrome 和 Calibre。确保 Codex 能运行本地命令，并能预览 PDF 或提取文字。
2. 点击本页 **Code → Download ZIP**。解压后，在包含 install.py 的目录打开终端，运行 `python3 install.py`（Windows 可用 `py -3 install.py`）。已有同名 Skill 时安装程序会停止，避免覆盖旧版。
3. 选择「发送到 Kindle」并输入、确认自己的 Kindle 邮箱，或选择「仅本地导出 EPUB」跳过邮箱设置。安装过程不会发邮件。发送功能还需要在 Codex 连接 Gmail，并将发件邮箱加入亚马逊认可的发件人列表。
4. 重新打开 Codex。若缺少 Playwright，在安装后的 web-to-kindle 目录运行 `npm install playwright`。默认安装目录为 `~/.codex/skills/web-to-kindle`，设置了 CODEX_HOME 时使用其下的 skills 目录。

手动复制 Skill 文件夹不会启动安装向导。请在安装后的 web-to-kindle 目录运行 `python3 scripts/setup.py`，以后也可以用它修改邮箱或切换模式。配置仅存于本机用户目录下的 `.config/web-to-kindle/config.json`，请勿分享该文件。无需填写任何密码。

## 用法

- 用 $web-to-kindle 把 https://example.com/ 转成 EPUB 并发送到我的 Kindle。
- 用 $web-to-kindle 把 https://example.com/ 只保存为 PDF，不发送。

请将示例网址换成可直接访问的文章链接。默认输出目录为当前工作区的 outputs。
