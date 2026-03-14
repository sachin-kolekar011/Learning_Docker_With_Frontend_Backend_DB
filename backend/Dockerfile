FROM node:20

WORKDIR /app

COPY package.json package-lock.json ./

RUN npm install --omit=dev

COPY . . 

EXPOSE 5001 

CMD ["node", "app.js"]
