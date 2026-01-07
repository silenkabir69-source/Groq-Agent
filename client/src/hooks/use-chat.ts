import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, type Message } from "@shared/routes";
import { useToast } from "@/hooks/use-toast";

export function useChatHistory() {
  return useQuery({
    queryKey: [api.chat.history.path],
    queryFn: async () => {
      const res = await fetch(api.chat.history.path);
      if (!res.ok) throw new Error("Failed to fetch chat history");
      return api.chat.history.responses[200].parse(await res.json());
    },
  });
}

export function useSendMessage() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (content: string) => {
      // Validate input before sending using the schema implicitly
      // The schema expects { message: string }
      const res = await fetch(api.chat.send.path, {
        method: api.chat.send.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: content }),
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.message || "Failed to send message");
      }

      return api.chat.send.responses[200].parse(await res.json());
    },
    onSuccess: (data) => {
      // Optimistically update or invalidate. 
      // Since the API returns the new message, we could manually update the cache
      // but invalidation is safer to ensure sync.
      queryClient.invalidateQueries({ queryKey: [api.chat.history.path] });
    },
    onError: (error) => {
      toast({
        title: "Error sending message",
        description: error.message,
        variant: "destructive",
      });
    },
  });
}
