import axios from "axios";

// تنظیم آدرس بک‌اند FastAPI
// در زمان استقرار روی سرور واقعی، این آدرس از طریق فایل‌های env. خوانده می‌شود
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// این بخش (Interceptor) در آینده برای ارسال خودکار توکن‌های امنیتی کاربرد دارد
apiClient.interceptors.request.use((config) => {
  // اگر در آینده توکنی در localStorage ذخیره کردیم، اینجا به هدرها اضافه می‌شود
  // const token = localStorage.getItem("token");
  // if (token) {
  //   config.headers.Authorization = `Bearer ${token}`;
  // }
  return config;
});

export default apiClient;