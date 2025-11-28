# 1. Chọn môi trường nền (Base Image)
# node:18-alpine là phiên bản Node.js nhẹ (alpine) giúp image nhỏ gọn
FROM node:18-alpine

# 2. Tạo thư mục làm việc trong container
WORKDIR /app

# 3. Copy file định nghĩa thư viện trước
# Tại sao copy riêng? Để tận dụng tính năng cache của Docker. 
# Nếu code thay đổi mà thư viện không đổi, Docker sẽ bỏ qua bước cài lại thư viện => build nhanh hơn.
COPY package*.json ./

# 4. Cài đặt thư viện
RUN npm install

# 5. Copy toàn bộ code còn lại vào container
COPY . .

# 6. Mở cổng (Document port)
# Backend của bạn chạy port 5000
EXPOSE 5000

# 7. Lệnh chạy ứng dụng
CMD ["npm", "start"]
