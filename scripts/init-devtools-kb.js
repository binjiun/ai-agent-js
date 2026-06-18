import {
  initializeDevToolsCollection,
  addKnowledge,
} from "../lib/devtools-qdrant.js";

const knowledgeBase = [
  {
    id: 1,
    title: "VS Code 介紹",
    category: "IDE",
    content:
      "Visual Studio Code（VS Code）是由微軟開發的輕量級但功能強大的源代碼編輯器。它支持多種編程語言，擁有豐富的擴展生態系統。VS Code 提供 IntelliSense 代碼完成、調試、版本控制集成等功能。它跨平台運行，支持 Windows、macOS 和 Linux。VS Code 具有命令調色板、任務自動化、內置終端等特性，使其成為現代開發者的首選編輯器。",
  },
  {
    id: 2,
    title: "Git 版本控制",
    category: "VCS",
    content:
      "Git 是分布式版本控制系統，由 Linus Torvalds 創建。Git 允許開發者追蹤代碼更改，協作開發，並管理項目歷史。主要命令包括 git init、git clone、git commit、git push、git pull 等。Git 支持分支管理，允許並行開發不同功能。它是開源項目和企業開發的標準工具，與 GitHub、GitLab 等平台緊密集成。",
  },
  {
    id: 3,
    title: "Docker 容器化",
    category: "DevOps",
    content:
      "Docker 是容器化技術的領導者，允許開發者將應用程序和依賴關係打包成輕量級容器。Docker 使用鏡像和容器，確保開發、測試和生產環境的一致性。Dockerfile 定義如何構建鏡像，Docker Compose 用於編排多個容器。Docker 提高了開發效率，簡化了部署流程，減少了環境問題。它已成為微服務架構和雲計算的標準工具。",
  },
  {
    id: 4,
    title: "Postman API 測試",
    category: "Testing",
    content:
      "Postman 是功能強大的 API 開發和測試工具。它提供用戶友好的界面來創建、測試和記錄 API 請求。Postman 支持多種 HTTP 方法、認證方式、頭部和請求體配置。開發者可以組織請求成集合，編寫自動化測試腳本，監視 API 性能。Postman 支持環境變量，允許在不同環境間切換。它還提供 API 文檔生成和團隊協作功能。",
  },
  {
    id: 5,
    title: "npm 包管理器",
    category: "PackageManager",
    content:
      "npm（Node Package Manager）是 JavaScript 的官方包管理器。npm 允許開發者從龐大的 npm Registry 中下載和安裝包。npm 管理項目依賴關係，通過 package.json 文件定義項目信息和依賴。常用命令包括 npm install、npm update、npm publish 等。npm scripts 允許定義自定義命令。npm 簡化了開發流程，提高了代碼重用性，是 Node.js 生態的核心組件。",
  },
  {
    id: 6,
    title: "開發工具整合工作流",
    category: "Workflow",
    content:
      "現代開發工作流通常結合多個工具：使用 VS Code 編寫代碼，使用 Git 進行版本控制，使用 Docker 打包應用，使用 Postman 測試 API，使用 npm 管理依賴。這些工具協同工作提高開發效率。開發者通常在 VS Code 中集成 Git 擴展和 Docker 擴展，實現無縫協作。良好的工具選擇和集成是高效軟件開發的基礎。",
  },
];

async function initializeKB() {
  try {
    console.log("開始初始化開發工具知識庫...\n");

    // 初始化集合
    await initializeDevToolsCollection();

    // 添加知識項
    console.log("\n正在添加知識內容...\n");
    for (const item of knowledgeBase) {
      const result = await addKnowledge(
        item.id,
        item.title,
        item.content,
        item.category
      );
      console.log(`[OK] 已添加: ${result.title}`);
    }

    console.log(`\n[SUCCESS] 知識庫初始化完成！共添加 ${knowledgeBase.length} 條知識。`);
  } catch (error) {
    console.error("[ERROR] 初始化失敗:", error.message);
    process.exit(1);
  }
}

initializeKB();
