# 🤖 Raumania Discord Bot

Discord bot nội bộ cho server Minecraft Raumania.

## 📋 Tính năng

- ⚡ Slash commands hỗ trợ nạp tiền và liên kết tài khoản
- 💾 Lưu trữ dữ liệu bằng JSON files (không cần database)
- 🔧 Dễ dàng cấu hình và tùy chỉnh
- 📊 Logger chi tiết với timestamps

## 🚀 Quick Start

### 1. Cài đặt

```bash
npm install
```

### 2. Cấu hình

Tạo file `.env` từ `.env.example` và điền thông tin Discord bot:

```env
DISCORD_BOT_TOKEN=your_bot_token_here
DISCORD_CLIENT_ID=your_client_id_here
DISCORD_GUILD_ID=your_guild_id_here
```

### 3. Chạy bot

```bash
npm start
```

## 📖 Documentation

Xem hướng dẫn chi tiết trong [src/README.md](src/README.md)

## ⚠️ Lưu ý

- **Dự án nội bộ** - Không dành cho public use
- Không chỉnh sửa file JSON khi bot đang chạy
- Backup định kỳ thư mục `src/storage/`

## 🔧 Tech Stack

- Node.js 20+
- discord.js v14
- File-based storage (JSON)
- YAML config

---

**Raumania Minecraft Server** © 2024
