import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "../lib/api";
import type { Business, Customer, Job, Message, TeamUser, WebsiteContent } from "../types";

export function useJobs(status?: string) {
  return useQuery<Job[]>({
    queryKey: ["jobs", status],
    queryFn: async () => {
      const params = status && status !== "all" ? { status } : {};
      const res = await api.get("/jobs/", { params });
      return res.data;
    },
  });
}

export function useJob(id: string) {
  return useQuery<Job>({
    queryKey: ["job", id],
    queryFn: async () => (await api.get(`/jobs/${id}`)).data,
    enabled: !!id,
  });
}

export function useUpdateJob() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<Job> }) =>
      api.patch(`/jobs/${id}`, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["jobs"] }),
  });
}

export function useCreateJob() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: Partial<Job>) => api.post("/jobs/", data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["jobs"] }),
  });
}

export function useCustomers(search?: string) {
  return useQuery<Customer[]>({
    queryKey: ["customers", search],
    queryFn: async () => {
      const params = search ? { search } : {};
      const res = await api.get("/customers/", { params });
      return res.data;
    },
  });
}

export function useCreateCustomer() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: Partial<Customer>) => api.post("/customers/", data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["customers"] }),
  });
}

export function useMessages() {
  return useQuery<Message[]>({
    queryKey: ["messages"],
    queryFn: async () => (await api.get("/messages/")).data,
  });
}

export function useTeam() {
  return useQuery<TeamUser[]>({
    queryKey: ["team"],
    queryFn: async () => (await api.get("/users/")).data,
  });
}

export function useInviteUser() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (email: string) => api.post("/users/invite", { email }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["team"] }),
  });
}

export function useBusiness() {
  return useQuery<Business>({
    queryKey: ["business"],
    queryFn: async () => {
      const res = await api.get("/businesses/me");
      return res.data;
    },
  });
}

export function useUpdateBusiness() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: Partial<Business>) => api.patch("/businesses/me", data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["business"] }),
  });
}

export function useWebsiteContent() {
  return useQuery<WebsiteContent>({
    queryKey: ["website-content"],
    queryFn: async () => (await api.get("/businesses/me/website")).data,
  });
}

export function useUpdateWebsiteContent() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: Partial<WebsiteContent>) =>
      api.patch("/businesses/me/website", data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["website-content"] }),
  });
}

// ── Admin: all clients ──────────────────────────────────────────────────────

export function useClients() {
  return useQuery<Business[]>({
    queryKey: ["clients"],
    queryFn: async () => (await api.get("/businesses/")).data,
  });
}

export function useClient(id: string) {
  return useQuery<Business>({
    queryKey: ["client", id],
    queryFn: async () => (await api.get(`/businesses/${id}`)).data,
    enabled: !!id,
  });
}

export function useCreateClient() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: { name: string; trade_type: string; slug: string }) =>
      api.post("/businesses/", data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["clients"] }),
  });
}

export function useUpdateClient(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: Partial<Business>) => api.patch(`/businesses/${id}`, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["clients"] });
      qc.invalidateQueries({ queryKey: ["client", id] });
    },
  });
}

export function useClientWebsite(id: string) {
  return useQuery<WebsiteContent | null>({
    queryKey: ["client-website", id],
    queryFn: async () => {
      const res = await api.get(`/businesses/${id}/website`);
      return res.data;
    },
    enabled: !!id,
  });
}

export function useUpdateClientWebsite(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: Partial<WebsiteContent>) =>
      api.patch(`/businesses/${id}/website`, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["client-website", id] }),
  });
}

export function useToggleGoLive(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => api.post(`/businesses/${id}/go-live`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["clients"] });
      qc.invalidateQueries({ queryKey: ["client", id] });
    },
  });
}
