# douhot-search-export-bookmarklet

在 `https://douhot.douyin.com/` 的「榜单聚合 → 搜索榜」页面，通过**收藏夹书签脚本（Bookmarklet）**自动翻页采集表格数据，并一键导出为 CSV。

> 说明：该脚本基于页面 DOM 采集（不是直接调用接口）。请自行确保使用行为符合相关网站的服务条款与适用法律法规。

## 功能

- 自动翻页采集当前列表（默认按 50 条/页）
- 导出 CSV（带 UTF-8 BOM，兼容 Excel 打开不乱码）
- 支持随时停止（可选停止书签）

## 输出字段（CSV）

表头固定为：

`rank,keyword,score_text,page,idx`

- `rank`：按页推算的全局排名（从 1 开始）
- `keyword`：搜索词
- `score_text`：页面展示的热度值文本（如 `3.8亿` / `4152.5万`）
- `page`：所在页码
- `idx`：页内序号（1-50）

## 使用方法（Chrome）

1. 打开书签栏：`Ctrl+Shift+B`
2. 右键书签栏 → “添加网页…”
3. 名称随意（例如 `导出搜索榜CSV`）
4. 将 `douhot-search-export-bookmarklet/bookmarklet-url.txt` 中的整行内容复制到“网址(URL)”并保存
5. 打开目标页面（示例）：
   - `https://douhot.douyin.com/square/hotspot?active_tab=hotspot_search&date_window=24&sub_type=3001`
6. 建议先手动切到：
   - 第 1 页
   - `50 条/页`
7. 点击书签开始运行：
   - 会弹窗询问 `maxPages`（最多翻多少页），默认 `1000`
8. 采集完成后会自动下载 `douhot_search_*.csv`

## 停止（可选）

如果希望中途停止，新增第二个书签，URL 用 `douhot-search-export-bookmarklet/bookmarklet-stop-url.txt` 的内容；运行采集过程中点击“停止”即可。

## 常见问题

### 1) CSV 里出现字面量 `\n`，没有正确换行

请使用本项目提供的最新版书签 URL（`bookmarklet-url.txt`）。该版本使用真实的 `\r\n` 换行，不会导出 `\\n` 字面量。

### 2) 导出条数不对

- 确认页面显示的是你想要的筛选条件（近 1 小时/天/3天/7天、类型、关键词等）
- 尽量先手动切到 `50 条/页`
- `maxPages` 至少要覆盖总页数（例如 10,000 条在 50/页时是 200 页）

## 文件说明

- `bookmarklet-source.js`：可读的源码（建议审阅后再使用）
- `bookmarklet-url.txt`：可直接粘贴到书签 URL 的一行版本
- `bookmarklet-stop-url.txt`：停止脚本的一行版本

