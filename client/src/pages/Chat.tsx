import { useState, useRef, useEffect } from "react";
import { useConversations, useCreateConversation } from "@/hooks/use-chat";
import { motion, AnimatePresence } from "framer-motion";
import { Send, Bot, User, ArrowLeft, Loader2 } from "lucide-react";
import { Link, useRoute } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import ReactMarkdown from "react-markdown";

// Separate hook for the event source stream
function useChatStream(conversationId: number | null) {
  const [messages, setMessages] = useState<any[]>([]);
  const [isStreaming, setIsStreaming] = useState(false);

  // Fetch initial history
  useEffect(() => {
    if (!conversationId) return;
    fetch(`/api/conversations/${conversationId}`)
      .then(res => res.json())
      .then(data => setMessages(data.messages || []));
  }, [conversationId]);

  const sendMessage = async (content: string) => {
    if (!conversationId) return;

    // Add optimistic user message
    const userMsg = { role: "user", content, createdAt: new Date().toISOString() };
    setMessages(prev => [...prev, userMsg]);
    setIsStreaming(true);

    try {
      const res = await fetch(`/api/conversations/${conversationId}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content }),
      });

      if (!res.ok) throw new Error("Failed to send");

      // Handle SSE
      const reader = res.body?.getReader();
      const decoder = new TextDecoder();
      let assistantMsg = { role: "assistant", content: "", createdAt: new Date().toISOString() };
      
      setMessages(prev => [...prev, assistantMsg]);

      while (reader) {
        const { value, done } = await reader.read();
        if (done) break;
        
        const chunk = decoder.decode(value);
        const lines = chunk.split("\n\n");
        
        for (const line of lines) {
          if (line.startsWith("data: ")) {
            const data = JSON.parse(line.slice(6));
            if (data.done) {
              setIsStreaming(false);
              break;
            }
            if (data.content) {
              assistantMsg.content += data.content;
              setMessages(prev => {
                const newMsgs = [...prev];
                newMsgs[newMsgs.length - 1] = { ...assistantMsg };
                return newMsgs;
              });
            }
          }
        }
      }
    } catch (err) {
      console.error(err);
      setIsStreaming(false);
    }
  };

  return { messages, sendMessage, isStreaming };
}

export default function Chat() {
  const [match, params] = useRoute("/chat/:id");
  const { data: conversations, isLoading: loadingChats } = useConversations();
  const { mutate: createChat } = useCreateConversation();
  const [input, setInput] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);

  // If no ID is present, we might want to create one or select the first one
  // Ideally this component handles "No chat selected" state too
  const activeId = params?.id ? parseInt(params.id) : null;
  const { messages, sendMessage, isStreaming } = useChatStream(activeId);

  // Auto-scroll
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isStreaming) return;
    sendMessage(input);
    setInput("");
  };

  return (
    <div className="flex flex-col h-[calc(100vh-80px)] md:h-screen md:max-w-4xl md:mx-auto md:border-x md:border-white/5">
      {/* Header */}
      <div className="flex items-center gap-4 p-4 border-b border-white/5 bg-background/50 backdrop-blur-md sticky top-0 z-10">
        <Link href="/">
          <Button size="icon" variant="ghost" className="rounded-full">
            <ArrowLeft className="w-5 h-5" />
          </Button>
        </Link>
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="w-10 h-10 bg-primary/20 rounded-full flex items-center justify-center border border-primary/50">
              <Bot className="w-6 h-6 text-primary" />
            </div>
            <div className="absolute -bottom-1 -right-1 w-3 h-3 bg-green-500 rounded-full border-2 border-background" />
          </div>
          <div>
            <h1 className="font-bold text-white">Bogdan AI</h1>
            <p className="text-xs text-muted-foreground">Always online • Kyiv</p>
          </div>
        </div>
      </div>

      {/* Chat Area */}
      <ScrollArea className="flex-1 p-4">
        <div className="space-y-6 pb-4">
          {/* Initial Greeting */}
          <div className="flex gap-4 max-w-[85%]">
            <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center shrink-0 mt-1">
              <Bot className="w-5 h-5 text-primary" />
            </div>
            <div className="space-y-1">
              <div className="text-xs text-muted-foreground ml-1">Bogdan</div>
              <div className="bg-card border-l-2 border-primary p-4 rounded-r-2xl rounded-bl-2xl text-sm leading-relaxed shadow-sm">
                Здоров! Що там твоя тачка? Знову щось стукає чи просто скучив? 
                <br /><br />
                Канал наш не забувай: <span className="text-primary cursor-pointer hover:underline">@АвтоПідбір_Україна</span>
              </div>
            </div>
          </div>

          {messages.map((msg, i) => {
            const isUser = msg.role === "user";
            return (
              <motion.div 
                key={i} 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={cn(
                  "flex gap-4 max-w-[85%]",
                  isUser ? "ml-auto flex-row-reverse" : ""
                )}
              >
                <div className={cn(
                  "w-8 h-8 rounded-full flex items-center justify-center shrink-0 mt-1",
                  isUser ? "bg-blue-500/20" : "bg-primary/20"
                )}>
                  {isUser ? <User className="w-5 h-5 text-blue-500" /> : <Bot className="w-5 h-5 text-primary" />}
                </div>
                <div className="space-y-1">
                  <div className={cn("text-xs text-muted-foreground", isUser && "text-right mr-1")}>
                    {isUser ? "You" : "Bogdan"}
                  </div>
                  <div className={cn(
                    "p-4 text-sm leading-relaxed shadow-sm",
                    isUser 
                      ? "bg-blue-600 text-white rounded-l-2xl rounded-br-2xl" 
                      : "bg-card border-l-2 border-primary rounded-r-2xl rounded-bl-2xl text-foreground"
                  )}>
                    <ReactMarkdown>{msg.content}</ReactMarkdown>
                  </div>
                </div>
              </motion.div>
            );
          })}
          
          {isStreaming && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex gap-4">
              <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center shrink-0">
                <Bot className="w-5 h-5 text-primary" />
              </div>
              <div className="flex items-center gap-1 h-10">
                <span className="w-2 h-2 bg-primary/50 rounded-full animate-bounce [animation-delay:-0.3s]" />
                <span className="w-2 h-2 bg-primary/50 rounded-full animate-bounce [animation-delay:-0.15s]" />
                <span className="w-2 h-2 bg-primary/50 rounded-full animate-bounce" />
              </div>
            </motion.div>
          )}
          <div ref={scrollRef} />
        </div>
      </ScrollArea>

      {/* Input Area */}
      <div className="p-4 bg-background/50 backdrop-blur-md border-t border-white/5">
        <form onSubmit={handleSubmit} className="flex gap-2">
          <Input 
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about oil change, noise..."
            className="flex-1 bg-card border-white/10 focus-visible:ring-primary"
            disabled={isStreaming}
          />
          <Button 
            type="submit" 
            size="icon" 
            disabled={!input.trim() || isStreaming}
            className="bg-primary text-primary-foreground hover:bg-primary/90 shrink-0"
          >
            {isStreaming ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
          </Button>
        </form>
      </div>
    </div>
  );
}
