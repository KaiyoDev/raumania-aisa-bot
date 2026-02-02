# ⚡ Hướng dẫn Setup nhanh

## Bước 1: Cài đặt Node.js

Đảm bảo đã cài **Node.js 20+**: https://nodejs.org/

Kiểm tra phiên bản:
```bash
node --version  # Phải >= v20.0.0
```

## Bước 2: Tạo Discord Bot

1. Truy cập https://discord.com/developers/applications
2. Click **New Application** → Đặt tên bot
3. Vào tab **Bot**:
   - Click **Reset Token** → Copy token (lưu lại)
   - Bật **MESSAGE CONTENT INTENT** (nếu cần)
4. Vào tab **OAuth2** → Copy **Client ID**
5. Vào **OAuth2 → URL Generator**:
   - Scope: chọn `bot` và `applications.commands`
   - Bot Permissions: chọn `Send Messages`, `Use Slash Commands`
   - Copy URL sinh ra và mở trong browser → Chọn server để mời bot

## Bước 3: Lấy Guild ID

1. Mở Discord → **User Settings** → **Advanced** → Bật **Developer Mode**
2. Quay lại server → Click chuột phải vào tên server → **Copy Server ID**

## Bước 4: Cấu hình Project

```bash
# Cài dependencies
npm install

# Tạo file .env
cp env.example .env
```

Mở file `.env` và điền thông tin:
```env
DISCORD_BOT_TOKEN=MTIzNDU2Nzg5MDEyMzQ1Njc4OQ.GhIjKl.MnOpQrStUvWxYz...
DISCORD_CLIENT_ID=1234567890123456789
DISCORD_GUILD_ID=9876543210987654321
```

## Bước 5: Chạy Bot

```bash
# Chạy development mode
npm run dev

# Hoặc production mode
npm start
```

Nếu thấy thông báo này là thành công:
```
[INFO] ✅ Bot đã đăng nhập: YourBotName#1234
```

## Bước 6: Test Commands

Vào Discord server, thử các lệnh:

1. Liên kết account:
   ```
   /link minecraft_username:YourMinecraftName
   ```

2. Tạo giao dịch nạp tiền:
   ```
   /nap amount:50000
   ```

3. Kiểm tra trạng thái (dùng mã từ bước 2):
   ```
   /status tx_id:TX1706889234567ABC
   ```

## ❓ Troubleshooting

### Commands không hiện

- Đợi 5-10 phút để Discord sync commands
- Kick bot ra khỏi server và mời lại

### Bot không phản hồi

- Kiểm tra bot online trong member list
- Kiểm tra bot có quyền Send Messages trong channel
- Xem logs để debug lỗi

### Lỗi khi chạy

- Kiểm tra Node.js version: `node --version`
- Xóa `node_modules` và chạy lại: `npm install`
- Kiểm tra `.env` đã điền đủ thông tin chưa

## 📚 Chi tiết

Xem hướng dẫn đầy đủ trong [src/README.md](src/README.md)
