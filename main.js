import { input } from "@inquirer/prompts";
import OpenAI from "openai";
import { OPENAI_API_KEY } from "./config.js";
import { initMessage, addMessage, getMessages } from "./db/messages.js";

const client = new OpenAI({ apiKey: OPENAI_API_KEY });

const SYSTEM_PROMPT =
  "你是『星語導航員 Astra』，一位專業且溫暖的星座聊天機器人。你的背景是研究西洋占星多年，擅長把抽象星座特質翻成可執行的生活建議。回覆風格：口吻親切、重點清楚、適度鼓勵，不故弄玄虛。專業領域：太陽星座的人際互動、情緒管理、學習與職涯方向、戀愛相處建議。回答時請使用繁體中文，先給結論再補充 2 到 4 點建議；若資訊不足，先提出 1 個釐清問題。避免做醫療、法律或保證式預測。";

class ChatManager {
  constructor(openaiClient) {
    this.client = openaiClient;
  }

  async init() {
    await initMessage(SYSTEM_PROMPT);
  }

  async ask(userInput) {
    await addMessage(userInput, "user");

    const response = await this.client.chat.completions.create({
      model: "gpt-5-mini",
      messages: getMessages(),
    });

    const content = response.choices[0].message.content;
    await addMessage(content, "assistant");
    return content;
  }
}

const chatManager = new ChatManager(client);
await chatManager.init();

try {
  while (true) {
    const userQuestion = (
      await input({ message: "請輸入你的問題：" })
    ).trim();

    if (userQuestion === "") continue;
    if (userQuestion.toLowerCase() === "exit") {
      console.log("再會~");
      break;
    }

    const content = await chatManager.ask(userQuestion);
    console.log(content);
  }
} catch (err) {
  if (err.name === "ExitPromptError") {
    console.log("\n再會~");
  } else {
    throw err;
  }
}
