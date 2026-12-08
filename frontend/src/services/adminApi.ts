import { api } from './api';

export interface OverviewMetrics {
  totals: {
    totalUsers: number;
    totalOrganizers: number;
    totalAttendees: number;
    totalWebsites: number;
    publishedWebsites: number;
    draftWebsites: number;
    suspendedWebsites: number;
    totalRegistrations: number;
    confirmedRegistrations: number;
    checkedInRegistrations: number;
    totalSpeakers: number;
    totalSessions: number;
  };
  growthTrend: Array<{
    month: string;
    organizers: number;
    registrations: number;
  }>;
  breakdowns: {
    eventTypeBreakdown: Array<{ eventType: string; _count: { id: number } }>;
    ticketTypeBreakdown: Array<{ ticketType: string; _count: { id: number } }>;
  };
  recent: {
    organizers: any[];
    websites: any[];
    auditLogs: any[];
  };
  system: {
    nodeVersion: string;
    uptimeSeconds: number;
    memoryUsedMB: number;
    memoryTotalMB: number;
    platform: string;
    database: string;
    environment: string;
  };
}

export interface Pagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export const adminApi = {
  // 1. Overview
  getOverview: async (): Promise<OverviewMetrics> => {
    const res = await api.get('/admin/overview');
    return res.data.data;
  },

  // 2. Organizers
  getOrganizers: async (params?: {
    search?: string;
    status?: string;
    dateFrom?: string;
    dateTo?: string;
    page?: number;
    limit?: number;
    sortBy?: string;
    sortOrder?: string;
  }) => {
    const res = await api.get('/admin/organizers', { params });
    return res.data.data;
  },

  getOrganizerDetails: async (organizerId: string) => {
    const res = await api.get(`/admin/organizers/${organizerId}`);
    return res.data.data;
  },

  updateOrganizerStatus: async (organizerId: string, status: 'ACTIVE' | 'SUSPENDED' | 'PENDING', reason?: string) => {
    const res = await api.patch(`/admin/organizers/${organizerId}/status`, { status, reason });
    return res.data.data;
  },

  // 3. Websites
  getWebsites: async (params?: {
    search?: string;
    status?: string;
    eventType?: string;
    page?: number;
    limit?: number;
    sortBy?: string;
    sortOrder?: string;
  }) => {
    const res = await api.get('/admin/websites', { params });
    return res.data.data;
  },

  getWebsiteDetails: async (tenantId: string) => {
    const res = await api.get(`/admin/websites/${tenantId}`);
    return res.data.data;
  },

  updateWebsiteStatus: async (tenantId: string, status: 'PUBLISHED' | 'DRAFT' | 'SUSPENDED' | 'ARCHIVED', reason?: string) => {
    const res = await api.patch(`/admin/websites/${tenantId}/status`, { status, reason });
    return res.data.data;
  },

  // 4. Templates
  getTemplates: async (params?: { category?: string; isActive?: boolean }) => {
    const res = await api.get('/admin/templates', { params });
    return res.data.data;
  },

  createTemplate: async (data: {
    key: string;
    name: string;
    category?: string;
    description?: string;
    thumbnailUrl?: string;
    previewUrl?: string;
    features?: string[] | string;
    config?: any;
    isActive?: boolean;
  }) => {
    const res = await api.post('/admin/templates', data);
    return res.data.data;
  },

  updateTemplate: async (templateId: string, data: any) => {
    const res = await api.put(`/admin/templates/${templateId}`, data);
    return res.data.data;
  },

  deleteTemplate: async (templateId: string) => {
    const res = await api.delete(`/admin/templates/${templateId}`);
    return res.data.data;
  },

  // 5. Settings
  getSettings: async () => {
    const res = await api.get('/admin/settings');
    return res.data.data;
  },

  updateSetting: async (key: string, data: any) => {
    const res = await api.put(`/admin/settings/${key}`, data);
    return res.data.data;
  },

  // 6. Reports & Analytics
  getReports: async (range: string = '30d') => {
    const res = await api.get('/admin/reports', { params: { range } });
    return res.data.data;
  },

  getExportUrl: (type: 'organizers' | 'websites' | 'registrations') => {
    return `/api/admin/reports/export?type=${type}`;
  },

  // 7. Notifications
  getNotifications: async (params?: { page?: number; limit?: number; unreadOnly?: boolean }) => {
    const res = await api.get('/admin/notifications', { params });
    return res.data.data;
  },

  markNotificationRead: async (notificationId: string) => {
    const res = await api.patch(`/admin/notifications/${notificationId}/read`);
    return res.data.data;
  },

  // 8. Audit Logs
  getAuditLogs: async (params?: {
    page?: number;
    limit?: number;
    action?: string;
    search?: string;
    dateFrom?: string;
    dateTo?: string;
  }) => {
    const res = await api.get('/admin/audit-logs', { params });
    return res.data.data;
  },
};

export default adminApi;
