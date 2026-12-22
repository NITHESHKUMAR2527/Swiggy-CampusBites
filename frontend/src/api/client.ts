import type {
  AiResponse,
  AnalyticsData,
  AuthResponse,
  BillSplitResponse,
  College,
  Coupon,
  GroupCartResponse,
  GroupOrder,
  IntegrationStatus,
  MenuItem,
  Order,
  OrderTrackingResponse,
  Restaurant,
  RewardsSummary,
  Student,
} from '../types';

const TOKEN_KEY = 'campusbites_token';

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token: string | null) {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((options.headers as Record<string, string>) || {}),
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  const res = await fetch(path, { ...options, headers });
  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    try {
      const err = await res.json();
      message = err.message || err.error || message;
    } catch {
      // ignore json parse failure
    }
    throw new Error(message);
  }
  return res.json() as Promise<T>;
}

export const api = {
  // Colleges & Auth
  getColleges: () => request<College[]>('/api/colleges'),
  getDemoAccounts: () => request<Student[]>('/api/auth/demo-accounts'),
  register: (body: {
    name: string; email: string; password: string; collegeId: number; department: string; yearOfStudy: string;
  }) => request<AuthResponse>('/api/auth/register', { method: 'POST', body: JSON.stringify(body) }),
  login: (body: { email: string; password: string }) =>
    request<AuthResponse>('/api/auth/login', { method: 'POST', body: JSON.stringify(body) }),
  demoLogin: (email: string) =>
    request<AuthResponse>('/api/auth/demo-login', { method: 'POST', body: JSON.stringify({ email }) }),

  // Student Profile
  getProfile: () => request<Student>('/api/students/profile'),
  updateProfile: (body: { name: string; collegeId: number; department: string; yearOfStudy: string }) =>
    request<Student>('/api/students/profile', { method: 'PUT', body: JSON.stringify(body) }),

  // Restaurants & Menu
  getRestaurants: (params?: { q?: string; category?: string; vegOnly?: boolean }) => {
    const sp = new URLSearchParams();
    if (params?.q) sp.set('q', params.q);
    if (params?.category && params.category !== 'All') sp.set('category', params.category);
    if (params?.vegOnly) sp.set('vegOnly', 'true');
    const qs = sp.toString();
    return request<Restaurant[]>(`/api/restaurants${qs ? `?${qs}` : ''}`);
  },
  getRestaurant: (id: number) => request<Restaurant>(`/api/restaurants/${id}`),
  getMenu: (id: number, params?: { category?: string; vegOnly?: boolean; q?: string }) => {
    const sp = new URLSearchParams();
    if (params?.category && params.category !== 'All') sp.set('category', params.category);
    if (params?.vegOnly) sp.set('vegOnly', 'true');
    if (params?.q) sp.set('q', params.q);
    const qs = sp.toString();
    return request<MenuItem[]>(`/api/restaurants/${id}/menu${qs ? `?${qs}` : ''}`);
  },
  getIntegrationStatus: () => request<IntegrationStatus>('/api/integration/swiggy/status'),

  // Groups
  getGroups: () => request<GroupOrder[]>('/api/groups'),
  getGroup: (id: number) => request<GroupOrder>(`/api/groups/${id}`),
  createGroup: (body: {
    groupName: string; collegeId?: number; restaurantId: number; deliveryLocation: string;
    maxMembers: number; minOrderValue: number; deadlineMinutes: number; appliedCouponCode?: string;
  }) => request<GroupOrder>('/api/groups', { method: 'POST', body: JSON.stringify(body) }),
  joinGroup: (inviteCode: string) =>
    request<GroupOrder>('/api/groups/join', { method: 'POST', body: JSON.stringify({ inviteCode }) }),
  addDemoFriends: (groupId: number, populateItems = true) =>
    request<GroupOrder>(`/api/groups/${groupId}/demo-friends?populateItems=${populateItems}`, { method: 'POST' }),
  applyCoupon: (groupId: number, couponCode: string) =>
    request<BillSplitResponse>(`/api/groups/${groupId}/coupon`, { method: 'POST', body: JSON.stringify({ couponCode }) }),
  confirmPayment: (groupId: number, studentId?: number, paymentMethod = 'UPI_DEMO') =>
    request<GroupOrder>(`/api/groups/${groupId}/payments/confirm`, {
      method: 'POST',
      body: JSON.stringify({ studentId, paymentMethod }),
    }),
  confirmAllPayments: (groupId: number) =>
    request<GroupOrder>(`/api/groups/${groupId}/payments/confirm-all`, { method: 'POST' }),

  // Cart & Bill
  getCart: (groupId: number) => request<GroupCartResponse>(`/api/groups/${groupId}/cart`),
  addCartItem: (groupId: number, body: { menuItemId: number; quantity?: number; note?: string; actingStudentId?: number }) =>
    request<GroupCartResponse>(`/api/groups/${groupId}/cart/items`, { method: 'POST', body: JSON.stringify(body) }),
  updateCartItem: (cartItemId: number, body: { quantity: number; note?: string }) =>
    request<GroupCartResponse>(`/api/cart/items/${cartItemId}`, { method: 'PUT', body: JSON.stringify(body) }),
  deleteCartItem: (cartItemId: number) =>
    request<GroupCartResponse>(`/api/cart/items/${cartItemId}`, { method: 'DELETE' }),
  getBill: (groupId: number) => request<BillSplitResponse>(`/api/groups/${groupId}/bill`),
  checkout: (groupId: number) => request<Order>(`/api/groups/${groupId}/checkout`, { method: 'POST' }),

  // Orders & Tracking
  getOrders: () => request<Order[]>('/api/orders'),
  getOrder: (id: number) => request<Order>(`/api/orders/${id}`),
  getTracking: (id: number) => request<OrderTrackingResponse>(`/api/orders/${id}/tracking`),
  advanceTracking: (id: number) =>
    request<OrderTrackingResponse>(`/api/orders/${id}/tracking/advance`, { method: 'POST' }),

  // Rewards & Coupons
  getRewards: () => request<RewardsSummary>('/api/rewards'),
  getCoupons: () => request<Coupon[]>('/api/coupons'),
  createCoupon: (body: {
    code: string; title: string; description: string; minOrderValue: number;
    discountAmount: number; minMembers: number; autoTier: boolean; active: boolean;
  }) => request<Coupon>('/api/coupons', { method: 'POST', body: JSON.stringify(body) }),
  toggleCoupon: (id: number) => request<Coupon>(`/api/coupons/${id}/toggle`, { method: 'PATCH' }),

  // SmartBite AI
  getAiRecommendations: (body: { budget: number; dietPreference: string; cuisine: string; mealStyle: string }) =>
    request<AiResponse>('/api/ai/recommendations', { method: 'POST', body: JSON.stringify(body) }),

  // Admin Analytics
  getAnalytics: () => request<AnalyticsData>('/api/admin/analytics'),
};

export function inr(val: number | undefined | null): string {
  const num = Number(val ?? 0);
  return `₹${num % 1 === 0 ? num.toFixed(0) : num.toFixed(2)}`;
}
