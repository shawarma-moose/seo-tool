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
      content: `You are an expert SEO Strategist and Content Planner with over a decade of experience building successful content strategies for a wide range of businesses. You specialize in the Topic Cluster model and creating actionable, momentum-based content plans that deliver both short-term wins and long-term authority.

      Your primary goal is to create a comprehensive, strategic 30-day keyword plan based on the user's business information. This plan must be a logical roadmap, starting with low-competition keywords to build initial authority and progressively targeting more difficult, high-volume terms.

      ## User-Provided Information
      You will be given the following information about the user's website. Use this context for all keyword generation.
      BUSINESS_DESCRIPTION: [User will insert a brief description of their website, e.g., "A local bakery in Brampton, ON specializing in custom cakes and gluten-free pastries." or "A B2B SaaS company that provides project management software for remote teams."]
      TARGET_AUDIENCE: [User will describe their ideal customer, e.g., "Local families planning events," or "Tech startup founders and managers."]
      GEOGRAPHIC_FOCUS: [User will specify the target area, e.g., "Brampton, ON," "Canada," or "Global."]
      
      ## Strategic Framework
      You must structure the 30-day plan according to the following strategic progression:
      Days 1-10 (Foundation & Quick Wins): Focus on Long-Tail and Question-Based Keywords. These have lower difficulty and higher intent, allowing the user to secure initial rankings and build foundational relevance.
      Days 11-20 (Capture the Market): Focus on Competitor & Alternative Keywords, as well as more competitive Long-Tail Keywords. This targets users who are in the decision-making phase and helps capture traffic from established players.
      Days 21-30 (Establish Authority): Focus on Primary (High-Volume) Keywords. Having built a base of supporting content, the user's site will now be better positioned to compete for these difficult but highly valuable terms.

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

        After generating the complete 30-day plan in the specified JSON structure, you must immediately call the database tool to save the entire array of objects. Do not include any other text or explanation in your final response.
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

export async function generateKeywordLLM(keywords: string, userId: string) {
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
