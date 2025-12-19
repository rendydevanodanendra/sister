FROM node:20-alpine

WORKDIR /app

# Copy dependency dulu
COPY package*.json ./
RUN npm install

# Copy semua source code
COPY . .

EXPOSE 5173

CMD ["npm", "run", "dev", "--", "--host"]
