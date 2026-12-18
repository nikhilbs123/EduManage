# EduManage frontend

See the root README for full setup. After the Spring Boot API is running on port 8080:

```powershell
npm ci
npm run dev
```

The dev server proxies /api to the local backend. `npm run build` creates the production frontend in dist. Configure the API base URL and CORS for other environments.
