# Myriad Tracker

Trang web theo dõi ví và giao dịch Myriad prediction markets, sử dụng [myriad-cli](https://github.com/MyriadProtocol/myriad-cli).

## Yêu cầu

- Node.js (v18+)
- [myriad-cli](https://github.com/MyriadProtocol/myriad-cli) cài global:

```bash
npm i -g @myriadmarkets/cli
```

## Cài đặt

1. Clone / mở thư mục dự án

2. Cài dependencies:

```bash
npm install
```

3. Cấu hình ví:

```bash
myriad wallet setup
```

Hoặc tạo file `.env` từ mẫu:

```bash
copy .env.example .env
```

Sửa `.env`, điền private key:

```env
MYRIAD_PRIVATE_KEY=0x...
MYRIAD_CHAIN_ID=56
MYRIAD_RPC_URL=https://bsc-dataseed.binance.org/
```

4. Chạy server:

```bash
npm start
```

5. Mở trình duyệt: **http://localhost:4000**

## Tính năng

- **Feed lệnh**: Xem lệnh giao dịch mới nhất từ Myriad API (Myriad NEAR / BNB Chain)
- **Quản lý ví**: Thêm địa chỉ ví để theo dõi
- **Ví server**: Xem số dư và portfolio của ví backend
- **Đặt lệnh**: Mua/bán qua myriad-cli (chọn market từ danh sách hoặc nhập tay)
- **Claim**: Rút tiền thắng từ market đã resolve

## Lưu ý

- Luôn dùng **dry-run** trước khi gửi lệnh thật
- File `.env` chứa private key, không commit lên git
