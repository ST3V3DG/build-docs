import { experimental_transcribe as transcribe } from "ai";
import { elevenlabs } from "@/providers/elevenlabs";

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const audioFiles = formData.getAll("audio") as File[];

    if (!audioFiles || audioFiles.length === 0) {
      return new Response("No audio files provided", { status: 400 });
    }

    const transcriptions = await Promise.all(
      audioFiles.map(async (audioFile) => {
        const arrayBuffer = await audioFile.arrayBuffer();
        const uint8Array = new Uint8Array(arrayBuffer);

        const transcription = await transcribe({
          model: elevenlabs.transcription("scribe_v1"),
          audio: uint8Array,
        });

        return transcription;
      }),
    );

    return Response.json(transcriptions);
  } catch (error: unknown) {
    console.error("Error transcribing audio: ", error);

    if (typeof error === "object" && error !== null && "statusCode" in error) {
      const statusCode = (error as { statusCode: number }).statusCode;
      if (statusCode === 401) {
        let message =
          "Unauthorized: Access to the transcription service was denied. Please check your API key and account status.";

        const responseBody = (error as { responseBody?: string }).responseBody;
        if (responseBody) {
          try {
            const body = JSON.parse(responseBody);
            if (body.detail?.message) {
              message = `Transcription service error: ${body.detail.message}`;
            }
          } catch {
            // Ignore parsing errors
          }
        }
        return new Response(message, { status: 401 });
      }
    }

    return new Response("An unexpected error occurred during transcription.", {
      status: 500,
    });
  }
}
