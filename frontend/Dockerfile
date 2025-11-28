# --- Giai đoạn 1: Build (Dùng Node để tạo ra file tĩnh) ---
FROM node:18-alpine as builder

WORKDIR /app

# Copy và cài đặt thư viện
COPY package*.json ./
RUN npm install

# Copy code và chạy lệnh build
COPY . .
RUN npm run build

# --- Giai đoạn 2: Run (Dùng Nginx để chạy web) ---
FROM nginx:alpine

# Copy file cấu hình Nginx tùy chỉnh vào
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Copy kết quả từ giai đoạn 1 (thư mục build) sang thư mục phục vụ của Nginx
COPY --from=builder /app/build /usr/share/nginx/html

# Mở cổng 80 (Cổng web mặc định)
EXPOSE 80

# Chạy Nginx
CMD ["nginx", "-g", "daemon off;"]
