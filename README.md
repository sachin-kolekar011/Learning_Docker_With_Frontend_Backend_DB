# 🐳 Fullstack Docker Demo — Node.js + MongoDB + Nginx

> A complete fullstack application containerized with Docker.  
> Built and maintained by **Sachin Kolekar** | [@sachinkolekar011](https://hub.docker.com/u/sachinkolekar011)

---

## 📦 Tech Stack

| Layer       | Technology            |
|-------------|----------------------|
| Frontend    | HTML, CSS, Vanilla JS (served via Nginx) |
| Backend     | Node.js + Express.js |
| Database    | MongoDB              |
| DB Admin UI | Mongo Express        |
| Container   | Docker + Docker Compose |

---

## 🏗️ Project Architecture

```
root/
├── backend/
│   ├── app.js
│   ├── package.json
│   └── Dockerfile
├── frontend/
│   ├── index.html
│   ├── package.json
│   └── Dockerfile
└── compose.yaml
```

### How Services Talk to Each Other

```
Browser (You)
     │
     ▼
┌─────────────┐         ┌──────────────┐         ┌──────────────┐
│  Frontend   │────────▶│   Backend    │────────▶│   MongoDB    │
│ (Nginx :80) │  fetch  │ (Express     │  query  │  (:27017)    │
│ Port: 5173  │         │  Port:5001)  │         │              │
└─────────────┘         └──────────────┘         └──────────────┘
                                                         │
                                                  ┌──────▼──────┐
                                                  │Mongo Express│
                                                  │ Port: 8081  │
                                                  └─────────────┘
```

> All services communicate inside Docker's internal network. MongoDB is not exposed to the internet — only accessible by the backend service internally.

---

## 🐋 Docker Hub Images

These images are publicly available on Docker Hub:

| Service  | Docker Hub Image                                        | Pull Command |
|----------|---------------------------------------------------------|--------------|
| Backend  | `sachinkolekar011/fullstack-backend:latest`            | `docker pull sachinkolekar011/fullstack-backend:latest` |
| Frontend | `sachinkolekar011/fullstack-frontend:latest`           | `docker pull sachinkolekar011/fullstack-frontend:latest` |

---

## 🚀 Quick Start — Run Locally (No Build Needed!)

### Prerequisites
- [Docker Desktop](https://www.docker.com/products/docker-desktop/) installed
- That's it! Nothing else needed.

### Step 1 — Clone the Repository

```bash
git clone https://github.com/sachin-kolekar011/Learning_Docker_With_Frontend_Backend_DB.git
cd Learning_Docker_With_Frontend_Backend_DB
```

### Step 2 — Start All Services

```bash
docker compose up -d
```

Docker will **automatically pull** the images from Docker Hub and start everything.

### Step 3 — Access the App

| Service       | URL                          | Credentials          |
|---------------|------------------------------|----------------------|
| 🌐 Frontend   | http://localhost:5173        | —                    |
| ⚙️ Backend API | http://localhost:5001        | —                    |
| 🍃 Mongo Express | http://localhost:8081     | sachin / 1234        |

### Step 4 — Stop Everything

```bash
docker compose down
```

To also remove volumes (deletes stored data):
```bash
docker compose down -v
```

---

## 🔌 API Endpoints

| Method | Endpoint    | Description              | Body                          |
|--------|-------------|--------------------------|-------------------------------|
| GET    | `/health`   | Check if backend is live | —                             |
| GET    | `/getData`  | Fetch all users          | —                             |
| POST   | `/addData`  | Insert a new user        | `{ "name": "", "number": "" }` |

### Example — Test with curl

```bash
# Health check
curl http://localhost:5001/health

# Get all users
curl http://localhost:5001/getData

# Add a user
curl -X POST http://localhost:5001/addData \
  -H "Content-Type: application/json" \
  -d '{"name": "Sachin", "number": "9876543210"}'
```

---

## 🛠️ Build & Push Your Own Images (For Developers)

If you fork this project and want to push your own images to Docker Hub:

### Step 1 — Login to Docker Hub
```bash
docker login
# Enter your Docker Hub username and password
```

### Step 2 — Build the Backend Image
```bash
cd backend
docker build -t YOUR_DOCKERHUB_USERNAME/fullstack-backend:latest .
```

### Step 3 — Push Backend to Docker Hub
```bash
docker push YOUR_DOCKERHUB_USERNAME/fullstack-backend:latest
```

### Step 4 — Build the Frontend Image
```bash
cd ../frontend
docker build -t YOUR_DOCKERHUB_USERNAME/fullstack-frontend:latest .
```

### Step 5 — Push Frontend to Docker Hub
```bash
docker push YOUR_DOCKERHUB_USERNAME/fullstack-frontend:latest
```

### Step 6 — Update compose.yaml

Replace the `build:` lines with `image:` lines:

```yaml
backend:
  image: YOUR_DOCKERHUB_USERNAME/fullstack-backend:latest

frontend:
  image: YOUR_DOCKERHUB_USERNAME/fullstack-frontend:latest
```

### Step 7 — Verify on Docker Hub

Go to https://hub.docker.com/u/YOUR_DOCKERHUB_USERNAME and confirm your images appear there.

---

## 🧠 Core Docker Concepts Explained

### 1. 🖼️ Docker Image vs Container

| Term      | What it is                              | Analogy                         |
|-----------|-----------------------------------------|---------------------------------|
| **Image** | A blueprint / snapshot of your app      | A recipe (static)               |
| **Container** | A running instance of that image   | The cooked dish (running)       |

```bash
# An image becomes a container when you run it
docker run sachinkolekar011/fullstack-backend:latest
```

### 2. 📄 Dockerfile — How Images Are Built

**Backend Dockerfile explained:**
```dockerfile
FROM node:20                        # Start from official Node 20 image

WORKDIR /app                        # Set working directory inside container

COPY package.json package-lock.json ./   # Copy only package files first

RUN npm install --omit=dev          # Install dependencies (no devDependencies)

COPY . .                            # Copy rest of the source code

EXPOSE 5001                         # Tell Docker this container uses port 5001

CMD ["node", "app.js"]              # Command to run when container starts
```

**Frontend Dockerfile explained (Multi-stage build!):**
```dockerfile
# STAGE 1 — Build the app
FROM node:20-alpine AS build        # Lightweight Node image for building
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm install
COPY . .
RUN npm run build                   # Build the production files (creates /dist)

# STAGE 2 — Serve the built files
FROM nginx:alpine                   # Tiny Nginx image (no Node needed!)
COPY --from=build /app/dist /usr/share/nginx/html  # Copy only the built files
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

> **Multi-stage build** = final image contains only Nginx + built HTML/CSS/JS.  
> No Node.js, no source code, no node_modules = much smaller and safer image!

### 3. 🗂️ compose.yaml — Orchestrate Multiple Containers

Instead of running each container manually, Docker Compose starts all of them together.

```yaml
services:
  mongo:          # Service name (other containers use this as hostname)
    image: mongo  # Use official MongoDB image from Docker Hub
    ...

  backend:
    image: sachinkolekar011/fullstack-backend:latest
    depends_on:
      - mongo     # Start mongo BEFORE backend
    ...

  frontend:
    image: sachinkolekar011/fullstack-frontend:latest
    depends_on:
      - backend   # Start backend BEFORE frontend
    ...
```

### 4. 🌐 Docker Networking

All services in a `compose.yaml` share an **internal network automatically**.

- Frontend talks to backend via: `http://backend:5001` (inside Docker)
- Backend talks to MongoDB via: `mongodb://admin:pass2026@mongo:27017/`
- `mongo` and `backend` are the **service names**, which act as hostnames inside Docker

### 5. 🗺️ Port Mapping

```
HOST (Your PC) : CONTAINER
    5173       :    80       ← Frontend (Nginx runs on 80 inside, you access 5173)
    5001       :   5001      ← Backend
   27017       :  27017      ← MongoDB
    8081       :   8081      ← Mongo Express
```

Format: `"HOST_PORT:CONTAINER_PORT"`

---

## 🔍 Useful Docker Commands

```bash
# See running containers
docker ps

# See all containers (including stopped)
docker ps -a

# See logs of a specific container
docker logs <container_name_or_id>

# Live logs (follow mode)
docker logs -f <container_name>

# Open a shell inside a running container
docker exec -it <container_name> sh

# See all local images
docker images

# Remove an image
docker rmi <image_name>

# Remove all stopped containers
docker container prune

# Pull a specific image
docker pull sachinkolekar011/fullstack-backend:latest

# Check image details
docker inspect sachinkolekar011/fullstack-backend:latest
```

---

## 📁 Full compose.yaml Reference

```yaml
services:
  mongo:
    image: mongo
    ports:
      - 27017:27017
    environment:
      MONGO_INITDB_ROOT_USERNAME: admin
      MONGO_INITDB_ROOT_PASSWORD: pass2026

  mongo-express:
    image: mongo-express
    ports:
      - 8081:8081
    environment:
      ME_CONFIG_MONGODB_URL: mongodb://admin:pass2026@mongo:27017/
      ME_CONFIG_BASICAUTH_USERNAME: sachin
      ME_CONFIG_BASICAUTH_PASSWORD: 1234

  backend:
    image: sachinkolekar011/fullstack-backend:latest
    ports:
      - "5001:5001"
    depends_on:
      - mongo

  frontend:
    image: sachinkolekar011/fullstack-frontend:latest
    ports:
      - "5173:80"
    depends_on:
      - backend
```

---

## 🙋 Author

**Sachin Kolekar**  
🐳 Docker Hub: [sachinkolekar011](https://hub.docker.com/u/sachinkolekar011)  
💻 GitHub: [sachin-kolekar011](https://github.com/sachin-kolekar011)

---

## ⭐ If this helped you learn Docker, drop a star on the repo!
