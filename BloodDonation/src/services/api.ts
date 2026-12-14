import AsyncStorage from '@react-native-async-storage/async-storage';

// ============================================================
// 🌐 BACKEND SERVER CONFIGURATION
// Default Production Live VPS URL (can be updated here or in-app)
// ============================================================
export const PRODUCTION_BACKEND_URL = 'https://bloodinfo.in';
export const LOCAL_BACKEND_URL = 'http://localhost:5000';

// Current active base URL (always use live production backend)
export let BASE_URL = PRODUCTION_BACKEND_URL;

export const setBaseUrl = async (url: string) => {
  BASE_URL = url.trim().replace(/\/+$/, '');
  try {
    await AsyncStorage.setItem('custom_backend_url', BASE_URL);
  } catch (e) {}
};

export const loadStoredBaseUrl = async (): Promise<string> => {
  try {
    const saved = await AsyncStorage.getItem('custom_backend_url');
    if (saved) {
      BASE_URL = saved;
      return saved;
    }
  } catch (e) {}
  return BASE_URL;
};

// ── Generic Helpers ──────────────────────────────────────
const headers = (token?: string | null) => ({
  'Content-Type': 'application/json',
  ...(token ? { Authorization: `Bearer ${token}` } : {}),
});

const handleResponse = async (res: Response) => {
  const contentType = res.headers.get('content-type') || '';
  if (!contentType.includes('application/json')) {
    const text = await res.text();
    const cleanSnippet = text.replace(/<[^>]*>?/gm, ' ').replace(/\s+/g, ' ').trim().slice(0, 120);
    throw new Error(
      !res.ok
        ? `Server error (${res.status}): ${cleanSnippet || res.statusText || 'Route not found or server error'}`
        : 'Invalid server response format (expected JSON).'
    );
  }
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || `HTTP ${res.status}`);
  return data;
};

const DEV_URLS = [
  'http://localhost:5000',
  'http://192.168.1.35:5000',
  'http://10.0.2.2:5000',
];

export const apiFetch = async (endpoint: string, options?: RequestInit) => {
  const cleanPath = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;

  const attempt = async (baseUrl: string) => {
    const cleanBase = baseUrl.replace(/\/+$/, '');
    const res = await fetch(`${cleanBase}${cleanPath}`, options);
    return await handleResponse(res);
  };

  try {
    return await attempt(BASE_URL);
  } catch (err: any) {
    const isNetworkError =
      err.message?.includes('Network request failed') ||
      err.name === 'AbortError' ||
      err.message?.includes('Failed to fetch');

    const isLocalBase =
      BASE_URL.includes('localhost') ||
      BASE_URL.includes('10.0.2.2') ||
      BASE_URL.includes('192.168.');

    if (!__DEV__ || !isNetworkError || !isLocalBase) {
      throw err;
    }

    // In DEV, try alternative candidate endpoints (e.g. adb reverse localhost vs Wi-Fi IP vs emulator)
    const candidates = DEV_URLS.filter(u => u !== BASE_URL.replace(/\/+$/, ''));
    for (const alt of candidates) {
      try {
        console.log(`[API] Retrying ${cleanPath} with fallback: ${alt}`);
        const data = await attempt(alt);
        setBaseUrl(alt);
        return data;
      } catch (fallbackErr) {
        // Try next
      }
    }

    throw new Error(
      `Cannot connect to local backend (${BASE_URL}). If using USB, run 'adb reverse tcp:5000 tcp:5000'.`
    );
  }
};

// ── AUTH ─────────────────────────────────────────────────
export const authApi = {
  register: (payload: {
    mobile: string;
    name?: string;
    bloodGroup?: string;
    city?: string;
    role?: string;
    isLogin?: boolean;
  }) =>
    apiFetch('/api/auth/register', {
      method: 'POST',
      headers: headers(),
      body: JSON.stringify({ role: 'donor', ...payload }),
    }),

  getMe: (token: string) =>
    apiFetch('/api/auth/me', {
      headers: headers(token),
    }),

  updateProfile: (token: string, payload: any) =>
    apiFetch('/api/auth/me', {
      method: 'PUT',
      headers: headers(token),
      body: JSON.stringify(payload),
    }),

  convertToDonor: (token: string, payload: any) =>
    apiFetch('/api/auth/convert-to-donor', {
      method: 'PATCH',
      headers: headers(token),
      body: JSON.stringify(payload),
    }),

  uploadAvatar: (token: string, formData: FormData) =>
    apiFetch('/api/auth/upload-avatar', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        // Do NOT set Content-Type to application/json, fetch handles multipart boundaries automatically
      },
      body: formData,
    }),

  // ── OTP ─────────────────────────────────────────────────
  sendOtp: (mobile: string) =>
    apiFetch('/api/auth/send-otp', {
      method: 'POST',
      headers: headers(),
      body: JSON.stringify({ mobile }),
    }),

  verifyOtp: (mobile: string, otp: string) =>
    apiFetch('/api/auth/verify-otp', {
      method: 'POST',
      headers: headers(),
      body: JSON.stringify({ mobile, otp }),
    }),
};

// ── PUBLIC ───────────────────────────────────────────────
export const publicApi = {
  getCamps: () => apiFetch('/api/camps'),

  getSuccessStories: () => apiFetch('/api/success-stories'),

  getNews: () => apiFetch('/api/news'),

  getGallery: () => apiFetch('/api/impact-gallery'),

  registerForCamp: (campId: string, payload: {
    name: string;
    mobile: string;
    bloodGroup: string;
    age: number;
    timeSlot: string;
  }) =>
    apiFetch(`/api/public/camp/${campId}/register`, {
      method: 'POST',
      headers: headers(),
      body: JSON.stringify(payload),
    }),

  submitOrganizerEnquiry: (payload: {
    organizerName: string;
    email: string;
    phone: string;
    campName: string;
    campLocation: string;
    campDate: string;
    hospitalName?: string;
    message?: string;
  }) =>
    apiFetch('/api/organizer-enquiry/submit', {
      method: 'POST',
      headers: headers(),
      body: JSON.stringify({
        ...payload,
        organizationName: payload.campName,
        preferredDate: payload.campDate,
        area: payload.campLocation,
      }),
    }),
};

// ── DONORS (Auth required) ───────────────────────────────
export const donorApi = {
  getAll: (token: string) =>
    apiFetch('/api/donors', {
      headers: headers(token),
    }),
};

// ── HEALTH & AI ──────────────────────────────────────────
export const healthApi = {
  getHealthDetails: (token: string) =>
    apiFetch('/api/donor/health', {
      headers: headers(token),
    }),

  getAiSuggestion: (token: string, payload: any) =>
    apiFetch('/api/health/ai-suggestion', {
      method: 'POST',
      headers: headers(token),
      body: JSON.stringify(payload),
    }),

  saveHealthDetails: (token: string, payload: any) => {
    const isFormData = typeof FormData !== 'undefined' && payload instanceof FormData;
    return apiFetch('/api/donor/health', {
      method: 'PUT',
      headers: isFormData
        ? { Authorization: `Bearer ${token}` }
        : headers(token),
      body: isFormData ? payload : JSON.stringify(payload),
    });
  },
};

// ── BLOOD REQUESTS (Auth required) ──────────────────────
export const requestApi = {
  create: (token: string, payload: {
    patientName: string;
    bloodGroup: string;
    bloodComponent?: string;
    units: number;
    hospital: string;
    city: string;
    state?: string;
    urgency: string;
    requestFor?: 'self' | 'other';
    neededBy?: string;
    additionalInfo?: string;
  }) =>
    apiFetch('/api/request/create', {
      method: 'POST',
      headers: headers(token),
      body: JSON.stringify(payload),
    }),

  getMyRequests: (token: string) =>
    apiFetch('/api/request/my-requests', {
      headers: headers(token),
    }),

  getMyDonations: (token: string) =>
    apiFetch('/api/request/my-donations', {
      headers: headers(token),
    }),

  getAllActive: (token: string, queryParams: Record<string, string> = {}) => {
    const params = new URLSearchParams();
    Object.entries(queryParams).forEach(([key, val]) => {
      if (val !== undefined && val !== null) {
        params.append(key, val);
      }
    });
    const queryString = params.toString();
    const endpoint = `/api/request/all-live${queryString ? `?${queryString}` : ''}`;
    return apiFetch(endpoint, {
      headers: headers(token),
    });
  },

  acceptRequest: (token: string, requestId: string) =>
    apiFetch(`/api/request/${requestId}/accept`, {
      method: 'PATCH',
      headers: headers(token),
    }),
};

// ── ADMIN ────────────────────────────────────────────────
export const adminApi = {
  login: (email: string, password: string) =>
    fetch(`${BASE_URL}/api/admin/login`, {
      method: 'POST',
      headers: headers(),
      body: JSON.stringify({ email, password }),
    }).then(handleResponse),

  getBloodRequests: (token: string) =>
    fetch(`${BASE_URL}/api/admin/blood-requests`, {
      headers: headers(token),
    }).then(handleResponse),

  updateRequestStatus: (token: string, requestId: string, status: string) =>
    fetch(`${BASE_URL}/api/admin/blood-requests/${requestId}/status`, {
      method: 'PATCH',
      headers: headers(token),
      body: JSON.stringify({ status }),
    }).then(handleResponse),

  getEnquiries: (token: string) =>
    fetch(`${BASE_URL}/api/admin/enquiries`, {
      headers: headers(token),
    }).then(handleResponse),

  approveEnquiry: (token: string, id: string, password?: string) =>
    fetch(`${BASE_URL}/api/admin/enquiries/${id}/approve`, {
      method: 'PUT',
      headers: headers(token),
      body: JSON.stringify({ password: password || 'Org@12345' }),
    }).then(handleResponse),

  rejectEnquiry: (token: string, id: string, reason?: string) =>
    fetch(`${BASE_URL}/api/admin/enquiries/${id}/reject`, {
      method: 'PUT',
      headers: headers(token),
      body: JSON.stringify({ reason: reason || 'Rejected by admin' }),
    }).then(handleResponse),

  getOrganizers: (token: string) =>
    fetch(`${BASE_URL}/api/admin/organizers`, {
      headers: headers(token),
    }).then(handleResponse),

  getUserCount: (token: string) =>
    fetch(`${BASE_URL}/api/admin/users/count`, {
      headers: headers(token),
    }).then(handleResponse),
};

// ── BLOOD BANKS ──────────────────────────────────────────
export const bloodBankApi = {
  fetchNearbyBloodBanks: (lat: number, lng: number, radiusKm: number) =>
    apiFetch(`/api/blood-banks/nearby?lat=${lat}&lng=${lng}&radius=${radiusKm}`),
  fetchApprovedBloodBanks: (search = '') => {
    const params = new URLSearchParams();
    if (search.trim()) params.set('city', search.trim());
    return apiFetch(`/api/blood-banks/search?${params.toString()}`);
  },
};

// ── EMERGENCY ACCIDENT SOS ───────────────────────────────
export const emergencyApi = {
  getAlerts: () => apiFetch('/api/emergency-alerts'),

  getMyAlerts: (params: { userId?: string; mobile?: string; alertIds?: string[] }) => {
    const qs = new URLSearchParams();
    if (params.userId) qs.set('userId', params.userId);
    if (params.mobile) qs.set('mobile', params.mobile);
    if (params.alertIds && params.alertIds.length > 0) {
      qs.set('alertIds', params.alertIds.join(','));
    }
    const q = qs.toString();
    return apiFetch(`/api/emergency-alerts/my-alerts${q ? `?${q}` : ''}`);
  },

  uploadPhoto: (formData: FormData) =>
    apiFetch('/api/emergency-alerts/upload-photo', {
      method: 'POST',
      body: formData,
    }),

  submitAlert: (payload: {
    location: string;
    latitude?: number;
    longitude?: number;
    address?: string;
    photo?: string;
    photoName?: string;
    bloodGroup?: string;
    description?: string;
    reportedBy?: string;
    contact?: string;
    reporterUserId?: string;
    source?: string;
  }) =>
    apiFetch('/api/emergency-alerts', {
      method: 'POST',
      headers: headers(),
      body: JSON.stringify({ source: 'mobile', ...payload }),
    }),

  getNearbyHospitals: (lat: number, lng: number, radiusKm = 5) =>
    apiFetch(`/api/hospital/nearby?lat=${lat}&lng=${lng}&radius=${radiusKm}`),

  detectLocation: (latitude: number, longitude: number) =>
    apiFetch('/api/location/detect', {
      method: 'POST',
      headers: headers(),
      body: JSON.stringify({ latitude, longitude }),
    }),
};
