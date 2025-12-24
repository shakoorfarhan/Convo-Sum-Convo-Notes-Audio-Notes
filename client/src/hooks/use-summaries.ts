import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { useToast } from "@/hooks/use-toast";
import { z } from "zod";

export function useSummaries() {
  return useQuery({
    queryKey: [api.summaries.list.path],
    queryFn: async () => {
      const res = await fetch(api.summaries.list.path);
      if (!res.ok) throw new Error("Failed to fetch summaries");
      return api.summaries.list.responses[200].parse(await res.json());
    },
  });
}

export function useSummary(id: number) {
  return useQuery({
    queryKey: [api.summaries.get.path, id],
    queryFn: async () => {
      const url = buildUrl(api.summaries.get.path, { id });
      const res = await fetch(url);
      if (res.status === 404) return null;
      if (!res.ok) throw new Error("Failed to fetch summary");
      return api.summaries.get.responses[200].parse(await res.json());
    },
    enabled: !!id,
  });
}

export function useCreateSummary() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (data: { text?: string; audioBase64?: string }) => {
      // Validate input before sending using schema from routes if possible, 
      // but here we construct the request manually to ensure types match
      const res = await fetch(api.summaries.create.path, {
        method: api.summaries.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (!res.ok) {
        if (res.status === 400) {
          const error = api.summaries.create.responses[400].parse(await res.json());
          throw new Error(error.message);
        }
        throw new Error("Failed to create summary");
      }

      return api.summaries.create.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.summaries.list.path] });
      toast({
        title: "Summary created",
        description: "Your content has been successfully summarized.",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });
}
