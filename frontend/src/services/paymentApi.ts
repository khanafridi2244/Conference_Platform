// Payment API helpers — add these to the existing api.ts service
// These call the Confera backend payment endpoints.

import { api } from './api';

export interface TicketTier {
  id: string;
  name: string;
  description?: string;
  price: number;
  currency: string;
  capacity?: number;
  sold: number;
  isFree: boolean;
  salesStart?: string;
  salesEnd?: string;
}

export interface PaymentInitResult {
  type: 'paid' | 'free';
  paymentId?: string;
  gatewayRef?: string;
  authorizationUrl?: string;
  accessCode?: string;
  amount?: number;
  currency?: string;
  registration?: any;
}

export interface PaymentVerifyResult {
  status: 'SUCCESS' | 'FAILED' | 'CANCELLED' | 'PENDING';
  payment?: any;
  registration?: any;
}

// ─── Public: Get ticket tiers for a site slug ────────────────────────────────
export const getPublicTicketTiers = async (slug: string): Promise<TicketTier[]> => {
  const res = await api.get(`/sites/${slug}/ticket-tiers`);
  return res.data.data || [];
};

// ─── Public: Initiate payment or free registration ───────────────────────────
export const initiatePayment = async (
  slug: string,
  payload: {
    attendeeName: string;
    attendeeEmail: string;
    attendeePhone?: string;
    attendeeOrg?: string;
    ticketTierId?: string;
    ticketType?: string;
    quantity?: number;
  }
): Promise<PaymentInitResult> => {
  const res = await api.post(`/sites/${slug}/pay/initiate`, payload);
  return res.data.data;
};

// ─── Public: Verify payment after Paystack redirect ─────────────────────────
export const verifyPayment = async (
  slug: string,
  reference: string
): Promise<PaymentVerifyResult> => {
  const res = await api.post(`/sites/${slug}/pay/verify`, { reference });
  return res.data.data;
};

// ─── Organizer: Get payments for a tenant ────────────────────────────────────
export const getTenantPayments = async (
  tenantId: string,
  params?: { status?: string; dateFrom?: string; dateTo?: string; search?: string; page?: number; limit?: number }
) => {
  const res = await api.get(`/tenants/${tenantId}/payments`, { params });
  return res.data.data;
};

// ─── Organizer: Get payment stats / revenue ──────────────────────────────────
export const getTenantPaymentStats = async (tenantId: string) => {
  const res = await api.get(`/tenants/${tenantId}/payments/stats`);
  return res.data.data;
};

// ─── Organizer: Get single payment detail ────────────────────────────────────
export const getTenantPaymentById = async (tenantId: string, paymentId: string) => {
  const res = await api.get(`/tenants/${tenantId}/payments/${paymentId}`);
  return res.data.data;
};

// ─── Organizer: Ticket tier CRUD ─────────────────────────────────────────────
export const getTicketTiers = async (tenantId: string): Promise<TicketTier[]> => {
  const res = await api.get(`/tenants/${tenantId}/payments/ticket-tiers`);
  return res.data.data || [];
};

export const createTicketTier = async (tenantId: string, data: Partial<TicketTier>) => {
  const res = await api.post(`/tenants/${tenantId}/payments/ticket-tiers`, data);
  return res.data.data;
};

export const updateTicketTier = async (tenantId: string, tierId: string, data: Partial<TicketTier>) => {
  const res = await api.put(`/tenants/${tenantId}/payments/ticket-tiers/${tierId}`, data);
  return res.data.data;
};

export const deleteTicketTier = async (tenantId: string, tierId: string) => {
  await api.delete(`/tenants/${tenantId}/payments/ticket-tiers/${tierId}`);
};

// ─── Admin: Platform-wide payment overview ────────────────────────────────────
export const getAdminPayments = async (params?: {
  status?: string; dateFrom?: string; dateTo?: string; search?: string; tenantId?: string; page?: number; limit?: number;
}) => {
  const res = await api.get('/admin/payments', { params });
  return res.data.data;
};

export const getAdminPaymentStats = async () => {
  const res = await api.get('/admin/payments/stats');
  return res.data.data;
};
