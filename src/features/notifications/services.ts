import api from '@/lib/api';
import { HofetiNotification } from './types';

export const notificationsService = {
  async list(limit = 50): Promise<HofetiNotification[]> {
    const response = await api.get<HofetiNotification[]>('/notifications', { params: { limit } });
    return response.data;
  },

  async unreadCount(): Promise<number> {
    const response = await api.get<{ count: number }>('/notifications/unread-count');
    return response.data.count;
  },

  async markRead(notificationId: string): Promise<void> {
    const match = /^stored-(\d+)$/.exec(notificationId);
    if (!match) throw new Error('Cette alerte calculée ne peut pas être marquée comme lue.');
    await api.patch(`/notifications/${match[1]}/read`);
  },

  async markAllRead(): Promise<void> {
    await api.patch('/notifications/read-all');
  },
};
