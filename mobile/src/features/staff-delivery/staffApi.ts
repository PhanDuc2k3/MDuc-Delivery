export type Role = 'COURIER' | 'DROP_CENTER_STAFF' | 'MANAGER';
export type ShipmentStatus = 'WAITING_PICKUP' | 'IN_TRANSIT' | 'DELIVERED' | 'PREPARATION_RESUMED';
export type ShipmentFilter = Exclude<ShipmentStatus, 'PREPARATION_RESUMED'> | '';
export type ShipmentAction = 'pickup' | 'deliver' | 'delivery-failures';
type HandoverMethod = 'SHOP_PICKUP' | 'DROP_CENTER';

export type Session = {
  accessToken: string;
  staff: { email: string; role: Role; areaCode: string };
};

type ShipmentIdentity = { id: number; shipmentRef: string; shopOrderId: string; status: ShipmentStatus };

export type ShipmentPage = {
  items: (ShipmentIdentity & { pickupAddress: string | null; deliveryAddress: string | null })[];
  hasNext: boolean;
};

export type Contact = { address: string | null; contactName: string | null; contactPhone: string | null };

export type ShipmentDetail = {
  shipment: ShipmentIdentity & {
    handoverMethod: HandoverMethod | null;
    readyOrderVersion: number | null;
    pickup: Contact;
    delivery: Contact;
  };
  needsMoreInformation: boolean;
  history: { action: string; staffAccountId: number | null; occurredAt: string; reason: string | null }[];
  sync: { status: 'NOT_REQUIRED' | 'PENDING' | 'SYNCED' | 'FAILED'; label: string | null; lastError: string | null };
};

export class StaffApiError extends Error {
  constructor(readonly status: number) {
    super(`HTTP ${status}`);
  }
}

export function staffErrorMessage(error: unknown, signingIn = false) {
  if (!(error instanceof StaffApiError)) return 'Không kết nối được với máy chủ. Vui lòng thử lại.';
  switch (error.status) {
    case 400: return signingIn ? 'Kiểm tra email và mật khẩu.' : 'Dữ liệu chưa hợp lệ hoặc vận đơn còn thiếu thông tin.';
    case 401: return signingIn ? 'Email hoặc mật khẩu không đúng.' : 'Phiên đã hết hạn. Vui lòng đăng nhập lại.';
    case 403: return 'Bạn không có quyền thực hiện thao tác này.';
    case 404: return 'Không tìm thấy vận đơn.';
    case 409: return 'Vận đơn đã thay đổi. Kiểm tra thông tin mới trước khi xác nhận lại.';
    default: return 'Máy chủ chưa xử lý được yêu cầu. Vui lòng thử lại.';
  }
}

export function createStaffApi(baseUrl: string) {
  const root = baseUrl.replace(/\/+$/, '');

  async function request(path: string, token?: string, post?: { body?: object }) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 12000);
    const headers = new Headers({ Accept: 'application/json' });
    if (token) headers.set('Authorization', `Bearer ${token}`);
    if (post?.body) headers.set('Content-Type', 'application/json');
    try {
      const response = await fetch(root + path, {
        method: post ? 'POST' : 'GET',
        headers,
        body: post?.body ? JSON.stringify(post.body) : undefined,
        signal: controller.signal,
      });
      if (!response.ok) throw new StaffApiError(response.status);
      return response;
    } finally {
      clearTimeout(timeout);
    }
  }

  return {
    async login(email: string, password: string): Promise<Session> {
      return (await request('/auth/login', undefined, { body: { email, password } })).json();
    },
    async list(token: string, filter: ShipmentFilter, page: number): Promise<ShipmentPage> {
      const status = filter ? `&status=${filter}` : '';
      return (await request(`/shipments?page=${page}&size=20${status}`, token)).json();
    },
    async detail(token: string, id: number): Promise<ShipmentDetail> {
      return (await request(`/shipments/${id}`, token)).json();
    },
    async act(token: string, id: number, action: ShipmentAction, body?: object) {
      await request(`/shipments/${id}/${action}`, token, { body });
    },
  };
}

export type StaffApi = ReturnType<typeof createStaffApi>;
