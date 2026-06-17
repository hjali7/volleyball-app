import { apiClient } from "./api";

// --- اینترفیس‌ها (تایپ‌های تایپ‌اسکریپت برای تطابق با اسکیماهای بک‌اند) ---
export interface PlayerCreate {
  name: string;
  nickname?: string;
  position?: string;
}

export interface Player {
  id: number;
  name: string;
  nickname?: string;
  position?: string;
}

// --- توابع ارتباط با بک‌اند ---

// ۱. ثبت بازیکن جدید
export const createPlayer = async (data: PlayerCreate): Promise<Player> => {
  const response = await apiClient.post<Player>("/players/", data);
  return response.data;
};

// ۲. ساخت تیم جدید
export const createTeam = async (name: string, captainId: number) => {
  const response = await apiClient.post("/teams/", {
    name,
    captain_id: captainId,
  });
  return response.data;
};

// ۳. پیوستن به تیم با کد دعوت
export const joinTeam = async (playerId: number, inviteCode: string) => {
  const response = await apiClient.post("/teams/join", {
    player_id: playerId,
    invite_code: inviteCode,
  });
  return response.data;
};


// --- اینترفیس‌های بازی و RSVP ---
export interface EventCreate {
  team_id: number;
  title: string;
  location?: string;
  event_date: string; // فرمت ISO string
}

export interface EventResponse {
  id: number;
  team_id: number;
  title: string;
  location?: string;
  event_date: string;
}

export interface RSVPUpdate {
  player_id: number;
  status: 'going' | 'not_going' | 'pending';
}

// --- توابع ارتباط با بک‌اند ---

// ۴. ایجاد بازی یا رویداد جدید
export const createEvent = async (data: EventCreate): Promise<EventResponse> => {
  const response = await apiClient.post<EventResponse>("/events/", data);
  return response.data;
};

// ۵. آپدیت وضعیت حضور و غیاب بازیکن در یک بازی
export const updateRSVP = async (eventId: number, data: RSVPUpdate) => {
  const response = await apiClient.put(`/events/${eventId}/rsvp`, data);
  return response.data;
};

// ۶. دریافت آمار حضور و غیاب یک بازی خاص
export const getEventRSVPs = async (eventId: number) => {
  const response = await apiClient.get(`/events/${eventId}/rsvps`);
  return response.data;
};

export interface PositionUpdate {
  player_id: number;
  x: number;
  y: number;
}

// ۷. دریافت لیست بازیکنان یک تیم خاص
export const getTeamPlayers = async (teamId: number): Promise<Player[]> => {
  const response = await apiClient.get<Player[]>(`/teams/${teamId}/players`);
  return response.data;
};

// ۸. ذخیره گروهی مختصات بازیکنان روی زمین
export const updateTacticBoard = async (eventId: number, positions: PositionUpdate[]) => {
  const response = await apiClient.put(`/tactics/${eventId}/board`, { positions });
  return response.data;
};

// ۹. دریافت چیدمان ذخیره شده زمین برای یک بازی
export const getTacticBoard = async (eventId: number): Promise<PositionUpdate[]> => {
  const response = await apiClient.get<PositionUpdate[]>(`/tactics/${eventId}/board`);
  return response.data;
};

// ۱۰. محاسبه و تقسیم هزینه سالن
export const calculateDongs = async (eventId: number, totalCost: number) => {
  const response = await apiClient.post(`/finance/${eventId}/calculate`, { total_cost: totalCost });
  return response.data;
};

// ۱۱. دریافت وضعیت دُنگ‌های یک بازی
export const getFinanceStatus = async (eventId: number) => {
  const response = await apiClient.get(`/finance/${eventId}/status`);
  return response.data;
};

// ۱۲. تغییر وضعیت پرداخت بازیکن
export const togglePaymentStatus = async (eventId: number, playerId: number, isPaid: boolean) => {
  const response = await apiClient.put(`/finance/${eventId}/toggle-paid`, {
    player_id: playerId,
    is_paid: isPaid,
  });
  return response.data;
};