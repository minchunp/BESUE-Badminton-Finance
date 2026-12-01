# AGENTS.md

## Project Overview

BESUE Badminton Finance giúp người tổ chức buổi cầu lông quản lý người chơi và thu chi theo tài khoản. Luồng Host gồm chọn sân và loại cầu, quản lý danh sách người chơi, điểm danh, đếm trận, ghi nhận thanh toán, nhập số cầu đã dùng và chốt báo cáo. Ứng dụng còn có danh mục sân và cầu, lịch sử, thống kê và ghi chú cá nhân.

## Tech Stack

- Client dùng React 19, TypeScript 6, Vite 8, React Router 7, TanStack Query 5 và Axios. UI dùng Ant Design 6, Tailwind CSS 4, Framer Motion và Lucide. ECharts phục vụ biểu đồ thống kê.
- Server dùng Node.js, TypeScript 6, Express 5 và MongoDB qua Mongoose 9. Xác thực dùng `bcryptjs` và `jsonwebtoken`. Cấu hình môi trường đọc qua `dotenv`.
- `client/` và `server/` có `package.json` và `package-lock.json` riêng. Xem các file này để xác định phiên bản và script. `vercel.json` cấu hình build frontend và định tuyến `/api/*` đến backend.

## Project Architecture

| Vị trí | Trách nhiệm |
| --- | --- |
| `client/src/main.tsx`, `client/src/App.tsx` | Khởi tạo SPA, định tuyến, QueryClient, auth và theme providers. |
| `client/src/pages/` | Tổ chức theo tính năng. Các trang thường đặt component, hook và type riêng cạnh `index.tsx`. |
| `client/src/api/` | Axios instance, interceptor gắn Bearer token và các service REST. Dev dùng `VITE_API_BASE_URL` hoặc API local. Bản build gọi `/api` cùng origin. |
| `client/src/components/`, `contexts/`, `hooks/`, `layouts/`, `utils/` | UI, state toàn ứng dụng, hooks và logic dùng chung. |
| `server/src/server.ts` | Điểm vào Express, cấu hình CORS, kết nối MongoDB và gắn router. |
| `server/src/routes/`, `controllers/`, `models/` | Router chuyển yêu cầu vào controller. Controller xử lý nghiệp vụ và truy cập Mongoose model trực tiếp. |
| `server/src/middlewares/`, `configs/` | Xác thực JWT và cấu hình runtime. |

- `AuthContext` và `ThemeContext` giữ state toàn ứng dụng. TanStack Query giữ dữ liệu server ở đa số màn hình. Form, bộ lọc và wizard dùng state cục bộ. Notes dùng `useNotes` để gọi API và quản lý tự lưu.
- `AuthGuard` bảo vệ route phía client. Middleware `protect` xác minh JWT và nạp người dùng cho API. Query nghiệp vụ giới hạn bản ghi theo `req.user._id`.
- `Session` lưu trạng thái, bước hiện tại, thông tin sân và cầu tại thời điểm tạo, danh sách người chơi và `summary`. Server tính lại tổng tiền khi cập nhật người chơi hoặc chốt buổi. Kiểm tra cả dữ liệu thanh toán theo từng người và dữ liệu cũ ở cấp nhóm khi thay đổi luồng này.

## Coding Conventions

- Theo cấu trúc, cách đặt tên và định dạng của các file lân cận. Dùng functional components, props có type và tên hook bắt đầu bằng `use`. Đặt phần riêng của một tính năng trong thư mục tính năng đó.
- Gọi REST API qua service trong `client/src/api/services/` và Axios instance chung. Với màn hình dùng TanStack Query, xem query key đang được dùng ở đâu trước khi thay đổi query hoặc mutation. Cân nhắc cập nhật hoặc invalidate cache bị ảnh hưởng khi ghi dữ liệu.
- Dùng token giao diện và cơ chế light/dark hiện có trong `App.tsx`, `index.css` và `ThemeContext`. Tái sử dụng component và style tương ứng của tính năng.
- Giữ ESM và hậu tố `.js` trong import nội bộ ở backend. Theo kiểu request, schema, xử lý lỗi và mã HTTP của endpoint liên quan. Đa số API dùng `{ success, message?, data }`. Kiểm tra hợp đồng cụ thể của endpoint, gồm định dạng mảng của `GET /api/stats` cũ.

## Development Workflow

1. Đọc luồng hiện tại từ màn hình hoặc endpoint liên quan. Xác định file cần đổi và phần có thể tái sử dụng trước khi triển khai.
2. Với tính năng phức tạp, phân tích tác động **trước khi sửa code**. Lần theo UI, query và cache, API, quyền sở hữu và dữ liệu đã lưu. Ghi rõ luồng bị ảnh hưởng, tương thích ngược, trường hợp lỗi hoặc ghi đồng thời nếu liên quan, và cách kiểm chứng thay đổi.
3. Triển khai trong phạm vi task và theo kiến trúc hiện tại. Đọc lại diff để phát hiện thay đổi ngoài phạm vi trước khi bàn giao.

Các lệnh dưới đây chạy từ thư mục gốc.

| Tác vụ | Client | Server |
| --- | --- | --- |
| Dev | `npm --prefix client run dev` | `npm --prefix server run dev` |
| Build | `npm --prefix client run build` | `npm --prefix server run build` |
| Preview hoặc start | `npm --prefix client run preview` | `npm --prefix server start` sau khi build |
| Lint | `npm --prefix client run lint` | Chưa có script lint |
| Test | Chưa có script test | `npm --prefix server test` là placeholder, thoát với mã `1` |

Server cần `MONGODB_URI` và `JWT_SECRET`. Cổng server mặc định là `5001`, CORS mặc định cho `http://localhost:5173`. Đọc `server/src/configs/env.config.ts` và `client/src/api/axios.ts` khi cần cấu hình local. Vite preview cần API cùng origin để kiểm tra luồng dùng `/api` của bản build.

## Reusable Components and Utilities

- **UI dùng chung** — `MainLayout`, `AuthGuard` và `CustomSelect`. Trong Host, xem `PlayerFormDrawer`, `PaymentModal`, `MatchTableView` và các component `Step*` trước khi viết UI mới cho cùng nghiệp vụ.
- **Hooks** — `useAuth`, `useTheme`, `useDebounce`. Các hook theo tính năng gồm `useHomeData`, `useStatsPeriod`, các query hooks của Stats và `useNotes`.
- **API services** — `authApi`, `sessionApi`, `courtApi`, `shuttleApi`, `statsApi` và `notesApi` trong `client/src/api/services/`.
- **Utilities và nghiệp vụ** — `client/src/utils/playerUtils.ts` xử lý nhóm người chơi, số trận, trạng thái thanh toán và định dạng tiền, ngày. `calculateSessionFinance` trong `server/src/controllers/session.controller.ts` là logic hiện có để tính và lưu tổng thu chi của buổi.

## Testing and Verification

- Sau khi triển khai, chạy các kiểm tra phù hợp với phần thay đổi. Với client, kiểm tra lint và build khi liên quan. Với server, kiểm tra TypeScript hoặc build. Script build server xóa rồi tạo lại `server/dist`, trong đó Git hiện theo dõi một số file, nên kiểm tra diff sau khi chạy.
- Kiểm thử qua luồng sử dụng bình thường và kiểm tra hồi quy ở các luồng liên quan. Ví dụ, khi sửa Host, kiểm tra tạo, mở lại, cập nhật người chơi và chốt buổi theo phạm vi thay đổi. Khi sửa auth hoặc dữ liệu theo tài khoản, kiểm tra đăng nhập, đăng xuất và đổi tài khoản.
- Repo hiện chưa có test suite của ứng dụng. Khi cần kiểm chứng hành vi, dùng smoke test hoặc kiểm thử thủ công trên môi trường phù hợp. Ghi rõ bước bị chặn nếu thiếu MongoDB, dữ liệu hoặc cấu hình runtime.
- Báo cáo lệnh hoặc kịch bản đã chạy, kết quả và phần chưa xác minh. Với thay đổi chỉ liên quan tài liệu, kiểm tra nội dung và diff để xác nhận phạm vi.

## Rules and Restrictions

- Tái sử dụng source hiện có trước khi thêm component, hook, service hoặc utility. Giữ kiến trúc và công nghệ của dự án. Chỉ đề xuất thay đổi kiến trúc khi task cần và đã phân tích tác động.
- Không tự ý refactor, đổi tên hàng loạt hoặc sửa định dạng ngoài phạm vi task. Giữ nguyên các thay đổi đang có của người dùng.
- Không tự ý thêm, xóa hoặc nâng cấp dependencies, sửa lockfile, hay thay đổi API contract. Nếu cần đổi endpoint, payload, mã HTTP hoặc kiểu phản hồi, nêu rõ ảnh hưởng tới bên gọi và thống nhất trước khi triển khai.
- Giữ kiểm tra quyền sở hữu ở backend khi thêm hoặc sửa truy vấn nghiệp vụ. Không đưa giá trị secret hoặc dữ liệu xác thực vào log, tài liệu, commit hay báo cáo.
