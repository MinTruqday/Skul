# Khoá luận: Trợ lý AI giáo dục chạy offline

Web học tập có AI chạy hoàn toàn offline, dùng model tự lượng tử hoá (Gemma 3n E2B, GGUF).

## Phân chia
- `backend/`: lượng tử hoá, chạy model, RAG, API (tự làm)
- `frontend/`: giao diện chat, PWA offline
- `eval/`: bộ câu hỏi và kết quả đánh giá
- `docs/`: báo cáo và thoả thuận API (`docs/api-contract.md`)
- `dist/`: bản đóng gói để chạy offline (USB, máy trường)
