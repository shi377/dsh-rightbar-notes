# 右侧栏便签 · dsh-rightbar-notes

> 需要 App 本体？→ **[DSH Go 仓库](https://github.com/ccch1mneyyy/dsh-Go)**（dsh-go — DeepSeek Harness 装进口袋）

给 **DSH 网页版和 DSH Desktop** 的便签插件：在右侧栏放一个草稿页，每个会话一份，输入即自动保存。

> 如果你用的是手机上的 **DSH Go App**，请装 [dsh-go-notes](https://github.com/shi377/dsh-go-notes) —— 那个是 App 原生入口（输入框胶囊 + 便签面板），和这个不是同一个插件。

## 功能

- **右侧栏草稿页**：每个会话一份，边写边存，没有保存按钮
- **导出**：下载 `notes-日期-时间.txt`，同时复制到剪贴板
- **导入**：读取剪贴板，追加到当前草稿（当前为空时直接填入）
- **清空**：连点两次才生效

导出和导入用同一种纯文本格式，一条一段、中间一行 `---`，和手机版可以互导。

## 安装

装在哪台设备，就在哪台设备的终端里执行：

```sh
dsh plugin --profile web add dsh-rightbar-notes
```

装完**刷新页面**（网页版）或**重启应用**（DSH Desktop）。

还没有 npm 包时，用 Release 里的 tgz：

```sh
dsh plugin --profile web add <tgz 直链>
```

## 怎么用

1. 打开任意一个会话
2. 点会话标题栏最右边的「**展开侧栏**」
3. 首次展开是「指南页」，点里面的「**会话便签**」卡片
4. 面板出现后直接写，自动保存

其他入口：输入框上方的「插件」胶囊 → 弹层里选「会话便签」；对话详情页的「插件」页签；右侧栏「信息」里的「便签本」。

## 数据存在哪

浏览器 `localStorage`，键是 `dsh.rightbar-notes.v1.<会话id>`，每个会话一份。

- 只在这台设备的这个浏览器里，不上传
- 换浏览器、清站点数据就没了，需要保留请用「导出」
- 和手机 App 那份便签**不是同一份数据**

## 开发

它是一个普通的 npm 包：`index.js` 是宿主半边（空实现，只为占一行），`client.js` 是浏览器半边，通过 `ctx.sidebarRightTabs` 注册右侧栏的标签类型，并在 `sidebar.right.pane.tab` 槽位渲染面板。

```sh
node --check client.js
```

---

## English

A notes panel for the **DSH web GUI and DSH Desktop**: one scratchpad per session in the right sidebar, saved as you type, with export and import.

Using the **DSH Go mobile app**? Install [dsh-go-notes](https://github.com/shi377/dsh-go-notes) instead — that is a native app plugin, a different package.

Install: `dsh plugin --profile web add dsh-rightbar-notes`, then reload the page (web) or restart the app (Desktop).

Export writes `notes-<date>.txt` and copies the same text; import reads the clipboard and appends. Data lives in `localStorage` under `dsh.rightbar-notes.v1.<sessionId>` — this browser only.

MIT licensed.
