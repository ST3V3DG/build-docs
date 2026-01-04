import {  experimental_transcribe as transcribe } from "ai";
import { elevenlabs } from "@/providers/elevenlabs";

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const audioFile = formData.get("audio") as File;

    if (!audioFile) {
      return new Response("No audio file provided", { status: 400 });
    }

    const arrayBuffer = await audioFile.arrayBuffer();
    const uint8Array = new Uint8Array(arrayBuffer);

    const transcription = await transcribe({
      model: elevenlabs.transcription("scribe_v1"),
      audio: uint8Array,
    });

    return Response.json(transcription);
  } catch (error: unknown) {
    console.error(error);
    return new Response("Something went wrong", { status: 500 });
  }
}
