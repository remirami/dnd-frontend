import apiClient from './client';
import type { CatalogEntry, ItemDetails } from '@/lib/types/item';

export const itemsApi = {
    getAll: () => apiClient.get('/items/'),
    search: (query: string) => apiClient.get(`/items/?search=${encodeURIComponent(query)}`),
    getById: (id: number) => apiClient.get<ItemDetails>(`/items/${id}/`),
    getCatalog: () => apiClient.get<CatalogEntry[]>('/items/catalog/'),
};

// Items don't change while someone is browsing, so each is loaded once
const loaded = new Map<number, Promise<ItemDetails>>();

export function loadItem(id: number): Promise<ItemDetails> {
    let item = loaded.get(id);
    if (!item) {
        item = itemsApi.getById(id).then((response) => response.data);
        item.catch(() => loaded.delete(id));
        loaded.set(id, item);
    }
    return item;
}
