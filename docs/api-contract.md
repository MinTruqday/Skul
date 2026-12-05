# Thoả thuận API giữa frontend và backend

Backend chạy cục bộ, mặc định `http://localhost:8080`. Không cần internet.

## POST /v1/chat/completions
Chuẩn OpenAI, có streaming (`"stream": true`, trả về SSE).

Request:
```json
{
  "messages": [
    {"role": "system", "content": "Bạn là gia sư..."},
    {"role": "user", "content": "Giải thích định lý Pytago"}
  ],
  "stream": true,
  "temperature": 0.7,
  "max_tokens": 512
}
```

## GET /health
Trả về `{"status": "ok"}` khi model sẵn sàng. Frontend dùng để hiện trạng thái.

## (Tuỳ chọn, khi có RAG) nguồn trích dẫn
Response có thêm trường `sources`: danh sách `{ "title": "...", "page": 12, "snippet": "..." }`.

## Ghi chú
- Frontend không phụ thuộc cách lượng tử hoá, chỉ cần đúng API này.
- Nếu đổi sang chạy model trong trình duyệt (wllama), chỉ thay lớp `frontend/src/api/`.
