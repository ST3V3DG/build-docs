import { convertToModelMessages, streamText, type UIMessage } from "ai";
import { openRouter } from "@/providers/openrouter";

// Allow streaming responses up to 30 seconds
export const maxDuration = 30;
export async function POST(request: Request) {
  try {
    const {
      messages,
      model,
      webSearch,
    }: {
      messages: UIMessage[];
      model: string;
      webSearch: boolean;
    } = await request.json();

    const result = streamText({
      model: webSearch ? 'perplexity/sonar' : openRouter.chat(model),
      messages: await convertToModelMessages(messages),
      system:
        "You are a helpful assistant that can answer questions and help with tasks",
    });

    // send sources and reasoning back to the client
    return result.toUIMessageStreamResponse({
      sendSources: true,
      sendReasoning: true,
    });
  } catch (error: unknown) {
    console.error("Error streaming chat completion: ", error);
    return new Response("Error streaming chat completion.", {
      status: 500,
    });
  }
}
