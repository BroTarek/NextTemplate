import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
    fetchFields,
    fetchFieldById,
    createField,
    updateField,
    deleteField,
} from './api';
import { fieldKeys } from "./keys";
import { safeArray, safeString, safeNumber, safeObject } from "../../utils/utilities";
import { toResult, Result } from '../../utils/result';
import { ErrorWithAction } from '../../utils/getUserFriendlyError';

export type Field = {
    id: number;
    name: string;
    company: string[];
};

function normaliseField(raw: unknown): Field {
    const obj = safeObject<Record<string, unknown>>(raw);
    return {
        id: safeNumber(obj.id),
        name: safeString(obj.name),
        company: safeArray<string>(obj.company),
    };
}

// 1. Hook for fetching all Topics (Fields)
export const useFields = (filters = {}) => {
    return useQuery({
        queryKey: fieldKeys.list(filters),
        // FIXED: the list endpoint returns { data: Field[], pagination }, so the old
        // `select: normaliseField` turned the whole response into ONE empty Field.
        select: (res) => ({ ...res, data: safeArray<unknown>(res.data).map(normaliseField) }),
        queryFn: ({ signal }: { signal?: AbortSignal }) => fetchFields(filters, signal),
        // FIXED: a custom `retry` here re-introduced the "double retry" problem
        // (axios already retries transient errors 3x → up to 12 requests).
        // Query-level retry stays off (queryClient default); axios owns retries.
        retry: false,
    });
};

// 2. Hook for fetching a single Topic
export const useField = (id: string) => {
    return useQuery({
        queryKey: fieldKeys.detail(id),
        queryFn: ({ signal }: { signal?: AbortSignal }) => fetchFieldById(id, signal),
        select: normaliseField,
        enabled: !!id,
    });
};

// 3. Standard Hook for creating a Field (React Query Throwing Pattern)
export const useCreateField = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: createField,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: fieldKeys.lists() });
        },
    });
};

// 4. Kyle's Result Pattern Hook for inline Form submission (10/10 Type Safe)
export const useCreateFieldResult = () => {
    const queryClient = useQueryClient();

    return useMutation<Result<Field, ErrorWithAction>, unknown, Partial<Field>>({
        mutationFn: (newField) => toResult(createField(newField)),
        onSuccess: (result) => {
            if (result.success) {
                queryClient.invalidateQueries({ queryKey: fieldKeys.lists() });
            }
        },
    });
};

// 5. Hook for updating a Field
export const useUpdateField = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({ id, ...updates }: { id: string } & Partial<any>) => updateField(id, updates),
        onSuccess: (_data: unknown, variables: { id: string }) => {
            queryClient.invalidateQueries({ queryKey: fieldKeys.detail(variables.id) });
            queryClient.invalidateQueries({ queryKey: fieldKeys.lists() });
        },
    });
};

// 6. Hook for deleting a Field
export const useDeleteField = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: deleteField,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: fieldKeys.lists() });
        },
    });
};
