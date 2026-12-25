# Project Rules (React + Vite + TypeScript)

Rules trong file này được ưu tiên hơn ponytail khi xung đột.

## Stack & lệnh
- React 19, Tailwind 4, lucide-react. Gọi API bằng axios, cache và poll bằng TanStack Query, validate bằng zod.
- Không có router (tab là state trong `App.tsx`), UI lib hay form lib.
- Xong việc phải chạy pass: `npm run lint`, `npm run typecheck`, `npm test`

## Cấu trúc
- `src/App.tsx`: khung trang, state điều hướng và chọn page.
- `src/pages/`: trang, chỉ ghép các feature lại.
- `src/features/<name>/`: code của 1 tính năng. Chỉ tạo `components/`, `hooks/`, `api/` khi cần.
- `src/components/`, `src/hooks/`: UI và hook dùng chung, không chứa business logic.
- `src/lib/`: helper và config client dùng chung. Không tạo `utils/`.
- Feature khác chỉ được import qua `index.ts`, không import vòng. Chỉ tạo `index.ts` khi có feature khác cần dùng. Trong cùng feature, và từ `App.tsx`/`pages/`, thì import thẳng file.
- File mà test chạy tới phải import kèm đuôi `.ts` (Node chạy thẳng TypeScript, không qua Vite).
- Tìm component/hook có sẵn trước khi tạo mới.

## Code
- Tách custom hook khi logic phức tạp hoặc dùng lại. Vài `useState` đơn giản thì để trong component.
- Tách component khi nó làm nhiều việc không liên quan, không tách chỉ vì dài.
- Không dùng `useEffect` cho derived state, event của user hay fetch data (fetch thì dùng `useQuery`/`useMutation`).
- Gọi API qua `api/` của feature, luôn xử lý loading và error.
- Cấm `any`, `@ts-ignore`, và `as` để lách lỗi type. Data chưa rõ type (API, localStorage) thì dùng `unknown` rồi validate bằng zod.
- Ưu tiên early return, không lồng ternary.
