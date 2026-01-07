/* Bookmarklet source (readable).
 *
 * Target page:
 * - douhot.douyin.com -> 榜单聚合 -> 搜索榜
 *
 * It scrapes the visible HTML table and paginates using the Arco pagination UI.
 */
(async () => {
  try {
    const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

    const getActivePage = () => {
      const el = document.querySelector(".arco-pagination-item-active");
      const n = el ? parseInt(el.textContent.trim(), 10) : NaN;
      return Number.isFinite(n) ? n : null;
    };

    const getNextBtn = () =>
      document.querySelector(".arco-pagination-item-next button") ||
      document.querySelector(".arco-pagination-item-next");

    const isNextDisabled = () => {
      const btn = getNextBtn();
      if (!btn) return true;
      return (
        !!btn.disabled ||
        btn.getAttribute("aria-disabled") === "true" ||
        /disabled/.test(btn.className)
      );
    };

    const clickNext = () => {
      const btn = getNextBtn();
      if (!btn) throw new Error("找不到“下一页”按钮");
      btn.click();
    };

    const pages = {};
    const rows = [];
    let pageSize = 0;

    const scrapePage = (pageNum) => {
      const trs = Array.from(document.querySelectorAll("tbody tr"));
      pageSize = pageSize || trs.length || 50;
      trs.forEach((tr, i) => {
        const tds = Array.from(tr.querySelectorAll("td")).map((td) =>
          td.innerText.trim(),
        );
        const keyword = (tds[1] || "").trim();
        if (!keyword) return;
        rows.push({
          rank: (pageNum - 1) * pageSize + (i + 1),
          keyword,
          score_text: (tds[3] || "").trim(),
          page: pageNum,
          idx: i + 1,
        });
      });
      pages[pageNum] = 1;
      console.log("[douhot] page", pageNum, "rows", rows.length);
    };

    const maxPages = parseInt(
      prompt("最多翻页数(maxPages)", String(1000)),
      10,
    ) || 1000;

    for (let step = 0; step < maxPages; step++) {
      const p = getActivePage();
      if (!p) throw new Error("无法识别页码：确认在搜索榜列表页");

      if (!pages[p]) scrapePage(p);
      if (isNextDisabled()) break;

      const old = p;
      clickNext();

      for (let i = 0; i < 80; i++) {
        await sleep(150);
        const now = getActivePage();
        if (now && now !== old) break;
      }
      await sleep(150);
    }

    if (!rows.length) throw new Error("未采集到数据");

    const escapeCsv = (value) => {
      const s = String(value == null ? "" : value);
      return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
    };

    const header = ["rank", "keyword", "score_text", "page", "idx"];
    const lines = [header.join(",")];
    for (const r of rows) {
      lines.push(
        [r.rank, r.keyword, r.score_text, r.page, r.idx].map(escapeCsv).join(","),
      );
    }

    const csv = "\ufeff" + lines.join("\r\n");
    const ts = new Date().toISOString().replace(/[:.]/g, "-");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });

    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `douhot_search_${ts}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 5000);

    alert(`已导出CSV：${rows.length}条`);
  } catch (e) {
    console.error(e);
    alert(String((e && e.message) || e));
  }
})();

