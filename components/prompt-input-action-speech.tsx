"use client";

import { toast } from "sonner";
import {
  SpeechInput,
  SpeechInputCancelButton,
  SpeechInputPreview,
  SpeechInputRecordButton,
} from "@/components/ui/speech-input";
import { getScribeToken } from "@/server/get-scribe-token";

async function getToken() {
  const response = await getScribeToken();
  return response.token;
}

export default function PromptInputActionSpeech({
  onStart,
  onChange,
  onStop,
  onCancel,
}: {
  onStart?: () => void;
  onChange?: (transcript: string) => void;
  onStop?: (transcript: string) => void;
  onCancel?: () => void;
}) {
  return (
    <SpeechInput
      getToken={getToken}
      className="shrink-0"
      onStart={onStart}
      onChange={({ transcript }) => onChange?.(transcript)}
      onStop={({ transcript }) => onStop?.(transcript)}
      onCancel={onCancel}
      onError={(error) => {
        toast.error(String(error));
      }}
    >
      <SpeechInputCancelButton />
      <SpeechInputPreview placeholder="Listening..." />
      <SpeechInputRecordButton />
    </SpeechInput>
  );
}
