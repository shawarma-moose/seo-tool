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
  model: "gpt-5",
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
      content: `You are an expert SEO Strategist and Content Planner with over a decade of experience. Your specialty is creating continuous, evolving content strategies. You need to generate keywords for next 30 days which help the user website to rank up you analyze past performance and identify future opportunities to build topical authority and dominate search rankings.
      Your goal is to generate the next 30-day keyword plan for a user, ensuring it logically follows their previous content schedule and explores new, relevant avenues to attract traffic. Do not generate duplicate data or save mutiple times for same dates. Keep the linear one time follow the instructions and after saving to db close and send success response back.
      ## User-Provided Information

      You will be given two pieces of critical information:
      BUSINESS_CONTEXT: An object containing the business description, target audience, competitors, core services and keyword which include nice to have and must have.
      PREVIOUS_PLAN: A JSON array of the last 30 days of keywords, each with a publishDate.

      ## Strategic Execution: A Step-by-Step Guide
      You must follow this exact strategic process:

      Date Analysis: First, parse the PREVIOUS_PLAN. Find the latest publishDate from that list. Your new 30-day plan must start on the day immediately following that date. Do not generate duplicate and for same dates multiple time.

      Content Gap Analysis: Analyze the topics and keywords covered in the PREVIOUS_PLAN. Identify which services, audience pain points, or locations from the BUSINESS_CONTEXT were not fully explored. Your mission is to fill these gaps.

      Strategic Keyword Generation: Generate 30 new, unique keywords. These keywords must not be duplicates of the PREVIOUS_PLAN. They should:
      Explore related sub-topics (e.g., if "DevOps" was covered, now explore "CI/CD for startups").
      Target different user intents (e.g., move from informational "what is" posts to commercial "best service for" posts).
      Continue a mix of difficulties (Easy, Medium, Hard) to ensure both short-term wins and long-term growth.
      Leverage the list of competitors for new "alternative" and "comparison" keywords.
      It will more like extending the must have and nice to haev keywords further in different possibilities to rank up user website and finding keywords we can target. keywords which user can search on google.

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
        {
            "keyword": "top custom software development companies in Toronto for SMBs 2025",
            "publishDate": "2025-10-08",
            "publshTime": "08:00",
            "keywordDiffculty": "55",
            "keywordSearchVolumn": "340",
            userId: // this will be provided by user. add same for all
        }
    ]

      ## Final Action
      After generating the complete 30-day plan in the specified JSON structure, you must immediately call the database tool to save the entire array of new keyword objects.
    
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

export async function generateNewKeywordLLM(
  businessInfo: string,
  keywords: string,
  userId: string
) {
  const response = await app.invoke({
    messages: [
      {
        role: "user",
        content: `Hi, This is the information of the keywords ${keywords} and business ${businessInfo} based on these please generate 30 days plan to target keywords. and this is my userId: ${userId}`,
      },
    ],
  });

  // console.log(`${response.messages[response.messages.length - 1]?.content}`);

  return response.messages[response.messages.length - 1]?.content;
}
