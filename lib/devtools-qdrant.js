import { qdrant } from "./qdrant.js";
import { client } from "./openai.js";

export const DEVTOOLS_COLLECTION = "dev-tools";
export const EMBEDDING_DIM = 1536;
export const EMBEDDING_MODEL = "text-embedding-3-small";

export async function embed(text) {
  const res = await client.embeddings.create({
    model: EMBEDDING_MODEL,
    input: text,
  });
  return res.data[0].embedding;
}

export async function initializeDevToolsCollection() {
  try {
    const collections = await qdrant.getCollections();
    const exists = collections.collections.some(
      (c) => c.name === DEVTOOLS_COLLECTION
    );

    if (!exists) {
      await qdrant.createCollection(DEVTOOLS_COLLECTION, {
        vectors: {
          size: EMBEDDING_DIM,
          distance: "Cosine",
        },
      });
      console.log(`[OK] 集合 "${DEVTOOLS_COLLECTION}" 已建立`);
    } else {
      console.log(`[OK] 集合 "${DEVTOOLS_COLLECTION}" 已存在`);
    }
  } catch (error) {
    console.error("初始化集合失敗:", error.message);
    throw error;
  }
}

export async function addKnowledge(id, title, content, category) {
  try {
    const vector = await embed(content);
    const payload = {
      id,
      title,
      content,
      category,
    };

    await qdrant.upsert(DEVTOOLS_COLLECTION, {
      points: [
        {
          id,
          vector,
          payload,
        },
      ],
    });

    return { success: true, id, title };
  } catch (error) {
    console.error(`添加知識失敗 (${title}):`, error.message);
    throw error;
  }
}

export async function searchDevTools(query, limit = 5) {
  try {
    const vector = await embed(query);

    const results = await qdrant.search(DEVTOOLS_COLLECTION, {
      vector,
      limit,
      with_payload: true,
    });

    return results.map((r) => ({
      score: r.score,
      id: r.payload.id,
      title: r.payload.title,
      content: r.payload.content,
      category: r.payload.category,
    }));
  } catch (error) {
    console.error("搜尋失敗:", error.message);
    throw error;
  }
}

export async function getCollectionStats() {
  try {
    const collection = await qdrant.getCollection(DEVTOOLS_COLLECTION);
    return collection;
  } catch (error) {
    console.error("獲取集合統計失敗:", error.message);
    throw error;
  }
}
