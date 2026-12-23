"use client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/axios";

export function useGet(key, url, params = {}, options = {}) {
  return useQuery({
    queryKey: Array.isArray(key) ? [...key, params] : [key, params],
    queryFn: async () => {
      if (!url) return null;
      const { data } = await api.get(url, { params });
      return data;
    },
    enabled: !!url,
    ...options,
  });
}

export function usePost(url, invalidateKeys = []) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (body) => {
      const { data } = await api.post(url, body);
      return data;
    },
    onSuccess: () => {
      invalidateKeys.forEach((k) =>
        queryClient.invalidateQueries({ queryKey: [k] }),
      );
    },
  });
}

export function usePatch(invalidateKeys = []) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ url, body }) => {
      const { data } = await api.patch(url, body);
      return data;
    },
    onSuccess: () => {
      invalidateKeys.forEach((k) =>
        queryClient.invalidateQueries({ queryKey: [k] }),
      );
    },
  });
}

export function useDelete(invalidateKeys = []) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (url) => {
      const { data } = await api.delete(url);
      return data;
    },
    onSuccess: () => {
      invalidateKeys.forEach((k) =>
        queryClient.invalidateQueries({ queryKey: [k] }),
      );
    },
  });
}

export function usePut(invalidateKeys = []) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ url, body }) => {
      const { data } = await api.put(url, body);
      return data;
    },
    onSuccess: () => {
      invalidateKeys.forEach((k) =>
        queryClient.invalidateQueries({ queryKey: [k] }),
      );
    },
  });
}
