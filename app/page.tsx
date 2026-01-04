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

const models = [
  {
    name: "Nemotron 3.0 Nano 30B A3B",
    value: "nvidia/nemotron-3-nano-30b-a3b:free",
  },
];

type TranscriptionResult = {
  text: string;
  segments?: Array<{
    start: number;
    end: number;
    text: string;
  }>;
  language: string;
  dursoning: number;
};

export default function ChatBot() {
  const [input, setInput] = useState<string>("");
  const [selectedFile, setSelectedFile] = useState<File | null | undefined>(
    null,
  );
  const [transcription, setTranscription] =
    useState<TranscriptionResult | null>(null);
  const [webSearch, setWebSearch] = useState(false);
  const [model, setModel] = useState<string>(models[0].value);
  const { messages, sendMessage, status, regenerate } = useChat();
  const [initialInput, setInitialInput] = useState("");

  const handleSubmit = (message: PromptInputMessage) => {
    const hasText = Boolean(message.text);
    const hasAttachments = Boolean(message.files?.length);
    if (!(hasText || hasAttachments)) {
      return;
    }
    sendMessage(
      {
        text: message.text || "Sent with attachments",
        files: message.files,
      },
      {
        body: {
          model: model,
          webSearch: webSearch,
        },
      },
    );
    setInput("");
  };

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
                            .map((part, i) => (
                              <SourcesContent key={`${message.id}-${i}`}>
                                <Source
                                  key={`${message.id}-${i}`}
                                  href={part.url}
                                  title={part.url}
                                />
                              </SourcesContent>
                            ))}
                        </Sources>
                      )}
                    {message.parts.map((part, i) => {
                      switch (part.type) {
                        case "text":
                          return (
                            <Message
                              key={`${message.id}-${i}`}
                              from={message.role}
                            >
                              <MessageContent>
                                <MessageResponse>{part.text}</MessageResponse>
                              </MessageContent>
                              {message.role === "assistant" &&
                                i === messages.length - 1 && (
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
                              key={`${message.id}-${i}`}
                              className="w-full"
                              isStreaming={
                                status === "streaming" &&
                                i === message.parts.length - 1 &&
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
