# RELATE Production Deployment & Release Guide

This guide details the steps required to take the **RELATE** web application from your local machine to live cloud hosting platforms.

---

## 🏛️ Architecture Overview

```
React Frontend (Vercel)
         │
         │ (HTTP REST / Secure WebSockets WSS)
         ▼
Spring Boot API (Render / Railway)
         │
         ▼
Managed MySQL Database (Render / Aiven / AWS)
```

---

## 🗄️ Step 1: Provision Managed MySQL Database

You can provision a managed MySQL instance on **Render**, **Aiven**, or **Railway**.

1. Create a MySQL database instance (v8.x or v9.x).
2. Note down the Connection Parameters:
   * **Host**: `your-db-host.com`
   * **Database Name**: `relate_db`
   * **Username**: `your-username`
   * **Password**: `your-secure-password`
   * **Port**: `3306`
3. The connection URL will follow this structure:
   `jdbc:mysql://<host>:<port>/<database_name>?useSSL=true&requireSSL=true`

---

## ☕ Step 2: Deploy Spring Boot Backend (Render/Railway)

Deploy the API server using Docker or direct Java runtimes on Render or Railway.

### 1. Build Command
Compile and package the JAR locally or in the CI/CD pipeline:
```bash
./mvnw clean package -DskipTests
```
This generates the jar file in: `backend/target/backend-0.0.1-SNAPSHOT.jar`

### 2. Environment Variables
Add the following key-value pairs in the host's settings panel:

| Environment Variable | Value | Description |
| :--- | :--- | :--- |
| `SPRING_DATASOURCE_URL` | `jdbc:mysql://<host>:3306/relate_db` | Your MySQL URL. |
| `SPRING_DATASOURCE_USERNAME` | `your-db-username` | Your MySQL username. |
| `SPRING_DATASOURCE_PASSWORD` | `your-db-password` | Your MySQL password. |
| `JWT_SECRET` | `your-extremely-long-secure-random-key` | Secret key for JWT signing. |
| `CORS_ALLOWED_ORIGINS` | `https://your-frontend.vercel.app` | The deployed Vercel domain. |
| `SPRING_JPA_DATABASE_PLATFORM` | `org.hibernate.dialect.MySQLDialect` | MySQL Hibernate Dialect. |
| `SPRING_JPA_HIBERNATE_DDL_AUTO` | `update` | Automatically updates SQL tables. |

---

## 💻 Step 3: Deploy React Frontend (Vercel)

Deploy the single-page React client to Vercel.

### 1. Configure Production URL Settings
Create `.env.production` in `frontend/` containing:
```env
VITE_API_URL=https://your-backend.onrender.com/api
VITE_WS_URL=https://your-backend.onrender.com/ws
```

### 2. Vercel Configuration (`vercel.json`)
The [vercel.json](file:///Users/yoshita/Desktop/projects/relate/frontend/vercel.json) file redirects all route requests to `index.html` to avoid 404 page-load crashes when using React SPA routing:
```json
{
  "rewrites": [
    {
      "source": "/(.*)",
      "destination": "/index.html"
    }
  ]
}
```

### 3. Vercel Deploy Command
1. Install Vercel CLI globally: `npm install -g vercel`
2. Run deployment command in the `frontend` folder:
   ```bash
   vercel
   ```
3. Set the build parameters in Vercel Dashboard:
   * **Framework Preset**: `Vite`
   * **Build Command**: `npm run build`
   * **Output Directory**: `dist`
4. Set Environment Variables:
   * `VITE_API_URL` = `https://your-backend.onrender.com/api`
   * `VITE_WS_URL` = `https://your-backend.onrender.com/ws`

---

## 🔒 Step 4: Secure WebSockets (WSS) and HTTPS

* **HTTPS Enforcement**: Managed providers like Render and Vercel automatically attach Let's Encrypt SSL certificates, securing all HTTP calls.
* **WebSocket Protocols**: On production, the WebSocket client will automatically resolve to `wss://` (WebSocket Secure) protocol when reading `VITE_WS_URL` prefixing `https://`.
