"use client";

import {
  CopyIcon,
  FileIcon,
  GlobeIcon,
  Headphones,
  ImageIcon,
  RefreshCcwIcon,
} from "lucide-react";
import { useState } from "react";
import {
  AudioPlayerButton,
  AudioPlayerDuration,
  AudioPlayerProgress,
  AudioPlayerProvider,
  AudioPlayerTime,
} from "@/components/ui/audio-player";
import {
  Conversation,
  ConversationContent,
  ConversationScrollButton,
} from "@/components/ai-elements/conversation";
import {
  Message,
  MessageAction,
  MessageActions,
  MessageContent,
  MessageResponse,
} from "@/components/ai-elements/message";
import {
  PromptInput,
  PromptInputActionAddAttachments,
  PromptInputActionMenu,
  PromptInputActionMenuContent,
  PromptInputActionMenuTrigger,
  PromptInputAttachment,
  PromptInputAttachments,
  PromptInputBody,
  PromptInputButton,
  PromptInputHeader,
  PromptInputSelect,
  PromptInputSelectContent,
  PromptInputSelectItem,
  PromptInputSelectTrigger,
  PromptInputSelectValue,
  PromptInputSubmit,
  PromptInputTextarea,
  PromptInputFooter,
  PromptInputTools,
  type PromptInputMessage,
} from "@/components/ai-elements/prompt-input";
import { Shimmer } from "@/components/ai-elements/shimmer";
import {
  Source,
  Sources,
  SourcesContent,
  SourcesTrigger,
} from "@/components/ai-elements/sources";
import { useChat } from "@ai-sdk/react";
import { AppSidebar } from "@/components/app-sidebar";
import { Header } from "@/components/header";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import {
  Reasoning,
  ReasoningContent,
  ReasoningTrigger,
} from "@/components/ai-elements/reasoning";
import PromptInputActionSpeech from "@/components/prompt-input-action-speech";
import type { FileUIPart } from "ai";
import Image from "next/image";

const models = [
  {
    name: "Nemotron nano 12b v2 VL",
    value: "nvidia/nemotron-nano-12b-v2-vl:free",
  },
  {
    name: "Qwen 2.5 VL 7b Instruct",
    value: "qwen/qwen-2.5-vl-7b-instruct:free",
  },
];

export default function ChatBot() {
  const [input, setInput] = useState<string>("");
  const [webSearch, setWebSearch] = useState(false);
  const [model, setModel] = useState<string>(models[0].value);
  const { messages, sendMessage, status, regenerate } = useChat();
  const [initialInput, setInitialInput] = useState("");

  const transcribeAudioFiles = async (audioFiles: FileUIPart[]) => {
    const formData = new FormData();

    const filesToUpload = await Promise.all(
      audioFiles.map(async (file) => {
        const response = await fetch(file.url);
        const blob = await response.blob();
        return new File([blob], file.filename || "audio", {
          type: file.mediaType,
        });
      }),
    );

    filesToUpload.forEach((file) => {
      formData.append("audio", file);
    });

    try {
      const response = await fetch("/api/audio", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error("Transcription request failed:", errorText);
        // TODO: show a toast to the user
        return [];
      }

      const transcriptions = await response.json();
      return transcriptions;
    } catch (error) {
      console.error("Error during transcription fetch:", error);
      return [];
    }
  };

  async function handleSubmit(message: PromptInputMessage) {
    const hasText = Boolean(message.text);
    const hasAttachments = Boolean(message.files?.length);
    if (!(hasText || hasAttachments)) {
      return;
    }

    let submissionText = message.text || "";
    const otherAttachments: FileUIPart[] = [];
    const audioAttachments: FileUIPart[] = [];

    if (message.files?.length) {
      for (const file of message.files) {
        if (file.mediaType?.startsWith("audio/")) {
          audioAttachments.push(file);
        } else {
          otherAttachments.push(file);
        }
      }
    }

    if (audioAttachments.length > 0) {
      const transcriptions = await transcribeAudioFiles(audioAttachments);

      const transcriptionText = transcriptions
        .map((transcription: { text: string }) => transcription.text)
        .join("\n\n");

      if (transcriptionText) {
        submissionText =
          (submissionText ? `${submissionText} \n\n` : "") + transcriptionText;
      }
    }

    if (!submissionText.trim() && otherAttachments.length === 0) {
      return;
    }

    sendMessage(
      {
        text: submissionText || "Sent with attachments",
        files: otherAttachments,
      },
      {
        body: {
          model: model,
          webSearch: webSearch,
        },
      },
    );
    setInput("");
  }

  const handleSpeechStart = () => {
    setInitialInput(input);
  };

  // const handleSpeechChange = (transcript: string) => {
  //   setInput(initialInput + transcript);
  // };

  const handleSpeechStop = (transcript: string) => {
    setInput(initialInput + transcript);
  };

  const handleSpeechCancel = () => {
    setInput(initialInput);
  };

  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <Header />
        <div className="max-w-6xl mx-auto p-6 relative w-full h-[calc(100%-64px)]">
          <div className="flex flex-col justify-end h-full px-6 relative">
            <Conversation className="h-full">
              <ConversationContent>
                {messages.map((message) => (
                  <div key={message.id}>
                    {message.role === "assistant" &&
                      message.parts.filter((part) => part.type === "source-url")
                        .length > 0 && (
                        <Sources>
                          <SourcesTrigger
                            count={
                              message.parts.filter(
                                (part) => part.type === "source-url",
                              ).length
                            }
                          />
                          {message.parts
                            .filter((part) => part.type === "source-url")
                            .map((part, index) => (
                              <SourcesContent key={`${message.id}-${index}`}>
                                <Source
                                  key={`${message.id}-${index}`}
                                  href={part.url}
                                  title={part.url}
                                />
                              </SourcesContent>
                            ))}
                        </Sources>
                      )}
                    {message.parts.map((part, index) => {
                      switch (part.type) {
                        case "file":
                          if (part.mediaType?.startsWith("image/")) {
                            return (
                              <div
                                key={`${message.id}-${index}`}
                                className="flex max-h-96 w-60 items-center justify-center overflow-hidden rounded-md border ml-auto mb-2"
                              >
                                <Image
                                  alt={part.filename || "attachment preview"}
                                  className="max-h-full max-w-full object-contain"
                                  height={384}
                                  src={part.url}
                                  width={448}
                                />
                              </div>
                            );
                          } else if (part.mediaType?.startsWith("audio/")) {
                            return (
                              <div
                                className="w-full max-w-80 ml-auto"
                                key={`${message.id}-${index}`}
                              >
                                <AudioPlayerProvider>
                                  <div className="flex items-center gap-4">
                                    <AudioPlayerButton
                                      item={{
                                        id: index,
                                        src: part.url,
                                        data: { title: part.filename },
                                      }}
                                    />
                                    <span className="text-sm">
                                      {part.filename}
                                    </span>
                                  </div>
                                  <AudioPlayerProgress className="w-full" />
                                  <div className="flex gap-2 text-sm">
                                    <AudioPlayerTime />
                                    <span>/</span>
                                    <AudioPlayerDuration />
                                  </div>
                                </AudioPlayerProvider>
                              </div>
                            );
                          } else {
                            return (
                              <div className="ml-auto mb-4 border rounded-md max-w-80 space-y-1 p-4">
                                <h4 className="truncate font-semibold text-sm leading-none">
                                  {part.filename}
                                </h4>
                                {part.mediaType && (
                                  <p className="truncate font-mono text-muted-foreground text-xs">
                                    {part.mediaType}
                                  </p>
                                )}
                              </div>
                            );
                          }
                        case "text":
                          return (
                            <Message
                              key={`${message.id}-${index}`}
                              from={message.role}
                            >
                              <MessageContent>
                                <MessageResponse>{part.text}</MessageResponse>
                              </MessageContent>
                              {message.role === "assistant" &&
                                index === messages.length - 1 && (
                                  <MessageActions>
                                    <MessageAction
                                      onClick={() => regenerate()}
                                      label="Retry"
                                    >
                                      <RefreshCcwIcon className="size-3" />
                                    </MessageAction>
                                    <MessageAction
                                      onClick={() =>
                                        navigator.clipboard.writeText(part.text)
                                      }
                                      label="Copy"
                                    >
                                      <CopyIcon className="size-3" />
                                    </MessageAction>
                                  </MessageActions>
                                )}
                            </Message>
                          );
                        case "reasoning":
                          return (
                            <Reasoning
                              key={`${message.id}-${index}`}
                              className="w-full"
                              isStreaming={
                                status === "streaming" &&
                                index === message.parts.length - 1 &&
                                message.id === messages.at(-1)?.id
                              }
                            >
                              <ReasoningTrigger />
                              <ReasoningContent>{part.text}</ReasoningContent>
                            </Reasoning>
                          );
                        default:
                          return null;
                      }
                    })}
                  </div>
                ))}
                {status === "submitted" && (
                  <Shimmer duration={3} spread={3}>
                    Loading...
                  </Shimmer>
                )}
              </ConversationContent>
              <ConversationScrollButton />
            </Conversation>
            <PromptInput
              onSubmit={handleSubmit}
              className="mt-4"
              globalDrop
              multiple
            >
              <PromptInputHeader>
                <PromptInputAttachments>
                  {(attachment) => <PromptInputAttachment data={attachment} />}
                </PromptInputAttachments>
              </PromptInputHeader>
              <PromptInputBody>
                <PromptInputTextarea
                  onChange={(event) => setInput(event.target.value)}
                  value={input}
                />
              </PromptInputBody>
              <PromptInputFooter>
                <PromptInputTools>
                  <PromptInputActionMenu>
                    <PromptInputActionMenuTrigger />
                    <PromptInputActionMenuContent>
                      <PromptInputActionAddAttachments
                        name="documents"
                        accept=".pdf,.doc,.docx,.txt,.csv,.ppt,.pptx,.xls,.xlsx,.pdf,.odt,.ods,.odp,.rtf,.html,.htm,.txt,.md,.json,.xml,.yml,.yaml,.csv,.tsv,.log,.sql,.toml,.env,.properties,.java,.class,.js,.ts,.jsx,.tsx,.py,.sh,.bat,.cmd,.ps1,.bash,.zsh,.fish,.zshrc,.vimrc,.gitconfig,.gitattributes,.gitignore,.dockerignore,.editorconfig,.c,.cpp,.h,.hpp,.cc,.cxx,.m,.mm,.go,.php,.php4,.php5,.php7,.php8,.pl,.pm,.t,.tt,.tm,.twig,.rb,.erb,.scala,.rs,.swift,.r,.lua,.perl,.pm6,.pl6,.pod,.pp,.ps,.v,.vh,.sv"
                        icon={<FileIcon className="size-4 ml-2" />}
                        label="Documents"
                      />
                      <PromptInputActionAddAttachments
                        name="images"
                        accept="image/*"
                        icon={<ImageIcon className="size-4 ml-2" />}
                        label="Images"
                      />
                      <PromptInputActionAddAttachments
                        name="audios"
                        accept="audio/*"
                        icon={<Headphones className="size-4 ml-2" />}
                        label="Audios"
                      />
                    </PromptInputActionMenuContent>
                  </PromptInputActionMenu>
                  <PromptInputActionMenu>
                    <PromptInputActionSpeech
                      onStart={handleSpeechStart}
                      onStop={handleSpeechStop}
                      onCancel={handleSpeechCancel}
                    />
                  </PromptInputActionMenu>
                  <PromptInputButton
                    variant={webSearch ? "default" : "ghost"}
                    onClick={() => setWebSearch(!webSearch)}
                  >
                    <GlobeIcon className="size-4" />
                  </PromptInputButton>
                  <PromptInputSelect
                    onValueChange={(value) => {
                      setModel(value);
                    }}
                    value={model}
                  >
                    <PromptInputSelectTrigger>
                      <PromptInputSelectValue />
                    </PromptInputSelectTrigger>
                    <PromptInputSelectContent>
                      {models.map((model) => (
                        <PromptInputSelectItem
                          key={model.value}
                          value={model.value}
                        >
                          {model.name}
                        </PromptInputSelectItem>
                      ))}
                    </PromptInputSelectContent>
                  </PromptInputSelect>
                </PromptInputTools>
                <PromptInputSubmit
                  disabled={!input && !status}
                  status={status}
                />
              </PromptInputFooter>
            </PromptInput>
          </div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
