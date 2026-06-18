import { searchDevTools, getCollectionStats } from "../lib/devtools-qdrant.js";

const testQueries = [
  "如何使用 VS Code 編輯器進行開發？",
  "Docker 和容器化技術有什麼優勢？",
  "npm 怎樣管理 JavaScript 項目的依賴？",
];

async function runTests() {
  try {
    console.log("開發工具知識庫搜尋測試\n");
    console.log("=".repeat(70));

    // 獲取集合統計信息
    const stats = await getCollectionStats();
    console.log(`\n知識庫統計:`);
    console.log(`   - 集合名稱: ${stats.name}`);
    console.log(`   - 向量數量: ${stats.points_count}`);
    console.log(
      `   - 向量維度: ${stats.config.params.vectors.size || "1536"}`
    );

    console.log("\n" + "=".repeat(70));
    console.log("\n搜尋測試結果:\n");

    const allResults = [];

    for (let i = 0; i < testQueries.length; i++) {
      const query = testQueries[i];
      console.log(`\n[查詢 ${i + 1}] "${query}"`);
      console.log("-".repeat(70));

      const results = await searchDevTools(query, 3);

      for (const [idx, result] of results.entries()) {
        console.log(`\n  結果 ${idx + 1}:`);
        console.log(`    [INFO] 標題: ${result.title}`);
        console.log(`    [INFO] 相似度分數: ${result.score.toFixed(4)}`);
        console.log(`    [INFO] 分類: ${result.category}`);
        console.log(
          `    [INFO] 內容摘要: ${result.content.substring(0, 100)}...`
        );
      }

      allResults.push({
        query,
        results,
      });
    }

    // 保存結果到 search-results.json
    console.log("\n" + "=".repeat(70));
    console.log("\n搜尋結果已保存到 search-results.json");

    return allResults;
  } catch (error) {
    console.error("[ERROR] 搜尋失敗:", error.message);
    process.exit(1);
  }
}

const results = await runTests();

// 保存結果
import fs from "fs";
fs.writeFileSync(
  "search-results.json",
  JSON.stringify(results, null, 2),
  "utf-8"
);

console.log("\n[SUCCESS] 測試完成！\n");
