# 🤖 Raumania Discord Bot

Bot Discord nội bộ cho server Minecraft Raumania, hỗ trợ quản lý nạp tiền và liên kết tài khoản.

## ✨ Tính năng

### 📌 Commands

| Command | Mô tả | Ví dụ |
|---------|-------|-------|
| `/nap <amount>` | Tạo giao dịch nạp tiền | `/nap 50000` |
| `/status <tx_id>` | Kiểm tra trạng thái giao dịch | `/status TX1706889234567ABC` |
| `/link <minecraft_username>` | Liên kết Discord với Minecraft | `/link Steve123` |

### 💾 Lưu trữ dữ liệu

Bot sử dụng **file-based storage** (JSON) thay vì database:

- ✅ Đơn giản, không cần cài đặt database
- ✅ Dễ backup (chỉ cần copy file)
- ✅ Dễ debug và inspect dữ liệu
- ✅ Phù hợp cho server nhỏ/vừa

#### Cấu trúc dữ liệu

**`src/storage/users.json`** - Mapping Discord ↔ Minecraft
```json
{
  "123456789012345678": {
    "mc_username": "Steve",
    "created_at": "2024-02-02T10:30:00.000Z",
    "updated_at": "2024-02-02T10:30:00.000Z"
  }
}
```

**`src/storage/transactions.json`** - Lịch sử giao dịch
```json
{
  "TX1706889234567ABC": {
    "discord_id": "123456789012345678",
    "amount": 50000,
    "status": "PENDING",
    "created_at": "2024-02-02T10:30:00.000Z",
    "updated_at": "2024-02-02T10:35:00.000Z"
  }
}
```

#### ⚠️ LƯU Ý QUAN TRỌNG

**KHÔNG chỉnh sửa file JSON khi bot đang chạy!**

- Bot sử dụng atomic write để tránh mất dữ liệu
- Chỉnh sửa thủ công khi bot chạy có thể gây mất dữ liệu
- Nếu cần sửa: Tắt bot → Sửa file → Khởi động lại

## 🚀 Cài đặt và Chạy

### Yêu cầu hệ thống

- Node.js **20.0.0 trở lên**
- npm hoặc yarn
- Discord Bot Token (từ [Discord Developer Portal](https://discord.com/developers/applications))

### Bước 1: Clone và cài đặt dependencies

```bash
# Clone repository
cd raumania-discord-bot

# Cài đặt packages
npm install
```

### Bước 2: Tạo Discord Bot

1. Vào [Discord Developer Portal](https://discord.com/developers/applications)
2. Tạo New Application
3. Vào tab **Bot**:
   - Bật **MESSAGE CONTENT INTENT** (nếu cần)
   - Copy **Bot Token**
4. Vào tab **OAuth2 → URL Generator**:
   - Chọn scope: `bot`, `applications.commands`
   - Bot permissions: `Send Messages`, `Use Slash Commands`, `Read Messages`
   - Copy URL và mời bot vào server

### Bước 3: Cấu hình

#### 3.1. Tạo file `.env`

```bash
# Copy từ example
cp .env.example .env
```

Điền thông tin vào `.env`:

```env
DISCORD_BOT_TOKEN=your_bot_token_here
DISCORD_CLIENT_ID=your_client_id_here
DISCORD_GUILD_ID=your_guild_id_here
```

**Cách lấy IDs:**
- **Client ID**: Discord Developer Portal → Your App → General Information → Application ID
- **Guild ID**: Discord → Server Settings → Widget → Server ID (bật Developer Mode trong User Settings)

#### 3.2. Cấu hình bot

```bash
cd src/config
cp config.example.yml config.yml
```

Chỉnh sửa `config.yml` nếu muốn đổi tên commands:

```yaml
commands:
  nap: "naptien"      # Đổi tên command
  status: "trangthai"
  link: "lienket"
```

### Bước 4: Chạy bot

```bash
# Development mode (auto-restart khi có thay đổi)
npm run dev

# Production mode
npm start
```

Nếu thành công, bạn sẽ thấy:

```
[2024-02-02T10:30:00.000Z] [INFO] Đã load config thành công
[2024-02-02T10:30:00.000Z] [INFO] Loaded command: nap
[2024-02-02T10:30:00.000Z] [INFO] Loaded command: status
[2024-02-02T10:30:00.000Z] [INFO] Loaded command: link
[2024-02-02T10:30:01.000Z] [INFO] Đã deploy thành công 3 slash commands!
[2024-02-02T10:30:02.000Z] [INFO] ✅ Bot đã đăng nhập: YourBotName#1234
```

## 📖 Hướng dẫn sử dụng

### Workflow nạp tiền

1. **User liên kết tài khoản** (chỉ cần 1 lần)
   ```
   /link minecraft_username:Steve123
   ```

2. **Tạo giao dịch nạp tiền**
   ```
   /nap amount:50000
   ```
   Bot sẽ trả về mã giao dịch (VD: `TX1706889234567ABC`)

3. **Chuyển khoản** theo hướng dẫn với nội dung = mã giao dịch

4. **Admin xác nhận** trong Minecraft hoặc thủ công update JSON

5. **Kiểm tra trạng thái**
   ```
   /status tx_id:TX1706889234567ABC
   ```

### Admin: Cập nhật trạng thái giao dịch

**Cách 1: Thủ công (khi bot tắt)**

1. Tắt bot
2. Mở `src/storage/transactions.json`
3. Tìm transaction và đổi status:
   ```json
   {
     "TX1706889234567ABC": {
       "status": "COMPLETED",  // PENDING → COMPLETED
       "updated_at": "2024-02-02T10:45:00.000Z"
     }
   }
   ```
4. Lưu file và khởi động lại bot

**Cách 2: Tích hợp với Minecraft plugin** (khuyến nghị)

Tạo Minecraft plugin gọi API/webhook để update status tự động.

## 🗂️ Cấu trúc project

```
src/
├── index.js                    # Entry point, khởi động bot
├── config/
│   ├── config.yml             # Config thực tế (git ignored)
│   └── config.example.yml     # Config mẫu
├── commands/
│   ├── nap.js                 # Command tạo giao dịch
│   ├── status.js              # Command kiểm tra trạng thái
│   └── link.js                # Command liên kết account
├── storage/
│   ├── users.json             # Data: Discord ↔ Minecraft (git ignored)
│   ├── transactions.json      # Data: Giao dịch (git ignored)
│   └── storageService.js      # Service quản lý file storage
└── utils/
    ├── logger.js              # Logger với timestamps
    └── idGenerator.js         # Tạo transaction ID
```

## 🔧 Troubleshooting

### Bot không phản hồi slash commands

- Kiểm tra bot đã được mời với quyền `applications.commands`
- Commands có thể mất **1 giờ** để sync (guild commands sync ngay lập tức)
- Thử kick và mời lại bot với URL mới từ OAuth2 URL Generator

### Lỗi "Missing Access"

- Kiểm tra bot có quyền **Send Messages** trong channel
- Kiểm tra role của bot có đủ permissions

### File JSON bị lỗi format

- Tắt bot
- Backup file lỗi
- Sửa JSON (hoặc xóa và để bot tạo lại với `{}`)
- Khởi động lại

### Commands bị trùng tên

- Mở `src/config/config.yml`
- Đổi tên commands để tránh conflict

## 🔒 Bảo mật

- ✅ File `.env` không được commit (trong `.gitignore`)
- ✅ Không hardcode token trong code
- ✅ Commands chỉ hiển thị cho user (ephemeral messages)
- ✅ User chỉ xem được transaction của chính mình
- ⚠️ Lưu ý: Bot này chỉ dành cho internal use

## 📝 License

**Dự án nội bộ (Proprietary)** - Không có license mã nguồn mở.

Chỉ dành cho sử dụng nội bộ của Raumania Minecraft Server.

## 🤝 Hỗ trợ

Nếu gặp vấn đề, liên hệ Admin của server Raumania.

---

**Made with ❤️ for Raumania Minecraft Server**
