import { useEffect, useRef, useState } from "react";
import { useChatHistory, useSendMessage } from "@/hooks/use-chat";
import { MessageBubble } from "@/components/MessageBubble";
import { TypingIndicator } from "@/components/TypingIndicator";
import { SendHorizontal, Sparkles } from "lucide-react";
import TextareaAutosize from "react-textarea-autosize";
import { motion, AnimatePresence } from "framer-motion";

export default function ChatPage() {
  const { data: messages, isLoading, isError } = useChatHistory();
  const { mutate: sendMessage, isPending: isSending } = useSendMessage();
  const [inputValue, setInputValue] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    if (messages) {
      scrollToBottom();
    }
  }, [messages]);

  const handleSend = () => {
    if (!inputValue.trim() || isSending) return;
    sendMessage(inputValue, {
      onSuccess: () => {
        setInputValue("");
      },
    });
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  if (isError) {
    return (
      <div className="flex h-screen items-center justify-center bg-background p-4">
        <div className="text-center max-w-md">
          <h2 className="text-xl font-bold text-destructive mb-2">Something went wrong</h2>
          <p className="text-muted-foreground">We couldn't load your chat history. Please try refreshing.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen bg-background relative overflow-hidden">
      {/* Abstract Background Shapes */}
      <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-purple-200/20 blur-[100px] rounded-full pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-5%] w-[40%] h-[40%] bg-indigo-200/20 blur-[80px] rounded-full pointer-events-none" />

      {/* Header */}
      <header className="flex-none px-6 py-4 bg-background/80 backdrop-blur-xl border-b border-border/40 sticky top-0 z-10">
        <div className="max-w-4xl mx-auto flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-primary to-purple-400 flex items-center justify-center text-white shadow-lg shadow-primary/20">
            <Sparkles size={20} />
          </div>
          <div>
            <h1 className="font-display font-bold text-lg leading-tight text-foreground">AI Assistant</h1>
            <p className="text-xs font-medium text-muted-foreground">Always here to help</p>
          </div>
        </div>
      </header>

      {/* Messages Area */}
      <main className="flex-1 overflow-y-auto custom-scrollbar p-4 md:p-6 scroll-smooth">
        <div className="max-w-3xl mx-auto min-h-full flex flex-col justify-end">
          {isLoading ? (
            <div className="space-y-4 p-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className={`flex gap-3 ${i % 2 === 0 ? "justify-end" : "justify-start"}`}>
                  <div className={`h-16 w-2/3 rounded-2xl animate-pulse ${i % 2 === 0 ? "bg-primary/10" : "bg-muted"}`} />
                </div>
              ))}
            </div>
          ) : messages?.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-[50vh] text-center p-8 opacity-0 animate-in fade-in slide-in-from-bottom-4 duration-700">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-50 to-purple-50 flex items-center justify-center mb-6 border border-indigo-100">
                <Sparkles className="text-primary w-8 h-8" />
              </div>
              <h2 className="font-display text-2xl font-bold text-foreground mb-2">Welcome to AI Chat</h2>
              <p className="text-muted-foreground max-w-sm">
                Start a conversation by typing your message below. I can help with questions, ideas, or just chat!
              </p>
            </div>
          ) : (
            <>
              <AnimatePresence initial={false}>
                {messages?.map((msg) => (
                  <MessageBubble key={msg.id} message={msg} />
                ))}
              </AnimatePresence>
              {isSending && <TypingIndicator />}
            </>
          )}
          <div ref={messagesEndRef} />
        </div>
      </main>

      {/* Input Area */}
      <div className="flex-none p-4 md:p-6 bg-gradient-to-t from-background via-background to-transparent z-20">
        <div className="max-w-3xl mx-auto">
          <motion.div 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="relative bg-white dark:bg-card rounded-2xl shadow-xl shadow-black/5 border border-border/60 focus-within:border-primary/50 focus-within:ring-4 focus-within:ring-primary/10 transition-all duration-300"
          >
            <TextareaAutosize
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Type your message..."
              className="w-full bg-transparent px-4 py-4 pr-14 text-base resize-none focus:outline-none max-h-48 min-h-[60px]"
              minRows={1}
            />
            <button
              onClick={handleSend}
              disabled={!inputValue.trim() || isSending}
              className="absolute right-2 bottom-2 p-2.5 rounded-xl bg-primary text-primary-foreground disabled:opacity-50 disabled:cursor-not-allowed hover:bg-primary/90 transition-colors shadow-lg shadow-primary/20 hover:shadow-primary/30 active:scale-95"
            >
              <SendHorizontal size={20} />
            </button>
          </motion.div>
          <p className="text-center text-[10px] text-muted-foreground mt-3 font-medium opacity-60">
            AI can make mistakes. Consider checking important information.
          </p>
        </div>
      </div>
    </div>
  );
}
