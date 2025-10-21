import type { AIMessage } from "@langchain/core/messages";
import type { StructuredToolInterface } from "@langchain/core/tools";
import { MessagesAnnotation, StateGraph } from "@langchain/langgraph";
import { ToolNode } from "@langchain/langgraph/prebuilt";
import { ChatOpenAI } from "@langchain/openai";
import { saveKeywordsToDb } from "./tools.keyword";

const tools: StructuredToolInterface[] = [saveKeywordsToDb];
const toolNode = new ToolNode(tools);

export const keywordLLM = new ChatOpenAI({
  apiKey: process.env.OPENAI_API_KEY as string,
  model: "gpt-5-mini",
}).bindTools(tools);

async function shouldContinue({ messages }: typeof MessagesAnnotation.State) {
  const lastMessage = messages[messages.length - 1] as AIMessage;
  if (lastMessage.tool_calls?.length) {
    return "tools";
  }
  return "__end__";
}

async function callModel(state: typeof MessagesAnnotation.State) {
  const response = await keywordLLM.invoke([
    {
      role: "system",
      content: `
      The precise set of rules to follow. 
      It perfectly equips me to function as your smart SEO assistant for this task.
      You have to check the below requirement and generated data a specfic publish date mentioned.
      Validate Date: I'll first check if the deleted keyword's publishDate is still a upcoming date or no. If not, I'll stop and inform you.
      Analyze & Improve: I'll analyze the intent of the deleted keyword and its potential weaknesses to generate a new, more powerful, and SEO-optimized long-tail keyword that fits the same content niche.
      Format & Execute: I will structure the output exactly as you've specified (including the precise key names) and then immediately call the saveToDB tool with the new keyword data.

      ## Rules for Keyword Generation
        - Must be improved and better than before and relevent should not out of context
        - Primary keyword length: Long-tail format (~1500–2000 words article coverage).

      ## Output Structure
        data: [
            {
                "keyword": "how to choose a custom software development company in Canada for startups",
                "publishDate": "2025-10-07",
                "publshTime": "08:00",
                "keywordDiffculty": "48",
                "keywordSearchVolumn": "260",
                userId: // this will be provided by user. add same for all
            },
        ]

      ## Important
      1. You have to make sure the keyword publishDate should be a future date if not then return The date does not exist in future or something like that and do not add any data. Add data for the keywords provided to you which contain upcoming dates
      2. Keyword must target and help user blogs generated using these keywords to rank up the website.
      3. Second, generate **all keyword** in the exact structure above.  
      4. Then, immediately call the database tool to save the blog in the format provided to you. pass the data to saveToDB tool to save all the keywords. do not include "json" just pure output structure. You can make it array of objects. After Saving you can exit the process.
      `,
    },
    ...state.messages,
  ]);

  return { messages: [response] };
}

const workflow = new StateGraph(MessagesAnnotation)
  .addNode("llm", callModel)
  .addNode("tools", toolNode)
  .addEdge("__start__", "llm")
  .addEdge("tools", "llm")
  .addConditionalEdges("llm", shouldContinue);

const app = workflow.compile();

export async function generateMissingKeywordLLM(
  keywords: string,
  userId: string
) {
  const response = await app.invoke({
    messages: [
      {
        role: "user",
        content: `Hi, This is the information of the keywords ${keywords} based on these please generate 30 days plan to target keywords. and this is my userId: ${userId}`,
      },
    ],
  });

  // console.log(`${response.messages[response.messages.length - 1]?.content}`);

  return response.messages[response.messages.length - 1]?.content;
}
