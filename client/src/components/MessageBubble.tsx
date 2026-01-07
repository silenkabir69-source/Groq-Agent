import { type Message } from "@shared/routes";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { Bot, User } from "lucide-react";
import { motion } from "framer-motion";

interface MessageBubbleProps {
  message: Message;
}

export function MessageBubble({ message }: MessageBubbleProps) {
  const isUser = message.role === "user";
  const isSystem = message.role === "system";

  if (isSystem) {
    return (
      <div className="flex justify-center my-4 opacity-70">
        <span className="text-xs bg-muted px-3 py-1 rounded-full text-muted-foreground font-medium">
          {message.content}
        </span>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
      className={cn(
        "flex w-full gap-3 mb-6",
        isUser ? "justify-end" : "justify-start"
      )}
    >
      {!isUser && (
        <div className="flex-shrink-0 w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white shadow-md mt-1">
          <Bot size={16} />
        </div>
      )}

      <div
        className={cn(
          "max-w-[80%] md:max-w-[70%] rounded-2xl px-5 py-3 shadow-sm",
          isUser
            ? "bg-primary text-primary-foreground rounded-br-sm"
            : "bg-white border border-border/50 text-foreground rounded-bl-sm shadow-black/5"
        )}
      >
        <div className="text-sm md:text-base leading-relaxed whitespace-pre-wrap font-sans">
          {message.content}
        </div>
        <div
          className={cn(
            "text-[10px] mt-1.5 font-medium opacity-70",
            isUser ? "text-primary-foreground/80 text-right" : "text-muted-foreground"
          )}
        >
          {message.createdAt && format(new Date(message.createdAt), "h:mm a")}
        </div>
      </div>

      {isUser && (
        <div className="flex-shrink-0 w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center text-slate-600 mt-1">
          <User size={16} />
        </div>
      )}
    </motion.div>
  );
}
