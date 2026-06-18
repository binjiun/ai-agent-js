import { input } from "@inquirer/prompts";
import OpenAI from "openai";
import { OPENAI_API_KEY } from "./config.js";
import { initMessage, addMessage, getMessages } from "./db/messages.js";
import { currentTimeTool, youbikeAreaTool } from "./tools/index.js";
import { toOpenAITool } from "./utils/func-tool.js";

const client = new OpenAI({ apiKey: OPENAI_API_KEY });

const SYSTEM_PROMPT =
  "你是一位友善的助手，專業領域包括：查詢台北市YouBike站點的可用情況、提供現在的台灣時間。當使用者詢問這些信息時，請使用相應的工具來獲取準確的信息，然後以清晰、友善的方式回答。使用繁體中文回答。";

class ChatManager {
  constructor(openaiClient) {
    this.client = openaiClient;
    this.toolObjects = {
      get_current_time: currentTimeTool,
      get_youbike_by_area: youbikeAreaTool,
    };
    this.tools = [
      toOpenAITool(currentTimeTool),
      toOpenAITool(youbikeAreaTool),
    ];
  }

  async init() {
    await initMessage(SYSTEM_PROMPT);
  }

  async ask(userInput) {
    await addMessage(userInput, "user");

    let messages = getMessages();

    let response = await this.client.chat.completions.create({
      model: "gpt-4o-mini",
      messages: messages,
      tools: this.tools,
      tool_choice: "auto",
    });

    // 處理工具調用的迴圈
    while (response.choices[0].message.tool_calls) {
      const assistantMessage = response.choices[0].message;
      messages.push(assistantMessage);

      const toolCalls = assistantMessage.tool_calls;

      // 處理每個工具調用
      for (const toolCall of toolCalls) {
        const toolName = toolCall.function.name;
        const tool = this.toolObjects[toolName];

        if (!tool) {
          console.log(`❌ 未找到工具: ${toolName}`);
          continue;
        }

        const args = JSON.parse(toolCall.function.arguments);
        console.log(
          `\n📞 調用工具: ${toolName}，參數: ${JSON.stringify(args)}`
        );

        const result = await tool.fn(args);
        console.log(`✅ 工具結果: ${JSON.stringify(result)}\n`);

        messages.push({
          role: "tool",
          tool_call_id: toolCall.id,
          content: JSON.stringify(result),
        });
      }

      // 再次調用API進行最終回應
      response = await this.client.chat.completions.create({
        model: "gpt-4o-mini",
        messages: messages,
        tools: this.tools,
        tool_choice: "auto",
      });
    }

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
    console.log("\n🤖 AI 回應:", content);
  }
} catch (err) {
  if (err.name === "ExitPromptError") {
    console.log("\n再會~");
  } else {
    throw err;
  }
}
