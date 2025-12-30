# Photo Share (Docker + Kubernetes + Azure Functions)

This repo contains everything you need to deploy an Instagram-like photo sharing app using:
- **Frontend:** Static HTML/JS served by **Nginx** (Docker)
- **Backend:** **Azure Functions (Node.js)** running in a **Docker container** on Kubernetes
- **Database:** Azure Cosmos DB (NoSQL)
- **Media:** Azure Blob Storage (images)
- **Kubernetes:** AKS with **LoadBalancer Services** (separate external IPs for web and api)

> You requested: (1) Yes to AKS for both, (2) Azure Functions backend, (3) LoadBalancer services ✅

---

## Repo structure

- `web/` → HTML/CSS/JS frontend + Dockerfile (nginx)
- `api/` → Azure Functions (TypeScript) + Dockerfile (Azure Functions runtime)
- `k8s/` → Kubernetes manifests (namespace, deployments, services, secrets template)

---

## 1) Create Azure resources (GUI)

### A) Azure Container Registry (ACR)
Azure Portal → Create resource → **Container Registry**
- SKU: Basic is fine

You will need the **Login server** from ACR Overview, e.g.:
`myregistry.azurecr.io`

### B) AKS (Kubernetes)
Azure Portal → Create resource → **Kubernetes service (AKS)**
- Node count: 1–2 is fine for coursework
- After creation: attach ACR
  - AKS → **Integrations** (or similar) → attach your ACR
  - (Alternative: ACR → Access control (IAM) → grant AKS managed identity **AcrPull**)

### C) Azure Storage Account + Container
Azure Portal → Create resource → **Storage account**
Then:
Storage account → **Containers** → Create container:
- name: `photos`
- public access: **Blob** (demo-friendly; easiest)

### D) Azure Cosmos DB (NoSQL)
Azure Portal → Create resource → **Azure Cosmos DB for NoSQL**
Then:
Cosmos → **Data Explorer**
- database: `photosdb`
- containers:
  - `photos` partition `/id`
  - `comments` partition `/photoId`
  - `ratings` partition `/photoId`

---

## 2) Build & push Docker images (Windows)

You will need **Docker Desktop** installed and running.

### A) Build images
In a terminal (PowerShell is fine):

```powershell
# From the repo root
docker build -t photo-web:1.0 .\web
docker build -t photo-api:1.0 .\api
```

### B) Tag images for ACR
Replace `<ACR_LOGIN_SERVER>` with your ACR login server (e.g., `myregistry.azurecr.io`):

```powershell
docker tag photo-web:1.0 <ACR_LOGIN_SERVER>/photo-web:1.0
docker tag photo-api:1.0 <ACR_LOGIN_SERVER>/photo-api:1.0
```

### C) Push to ACR
You can enable **Admin user** in ACR (Portal → ACR → Access keys) for quick coursework demo,
then login with Docker:

```powershell
docker login <ACR_LOGIN_SERVER>
docker push <ACR_LOGIN_SERVER>/photo-web:1.0
docker push <ACR_LOGIN_SERVER>/photo-api:1.0
```

---

## 3) Deploy to AKS (VS Code UI recommended)

### Option A (recommended): VS Code Kubernetes extension (GUI-ish)
1. Install VS Code extension: **Kubernetes**
2. Connect to AKS cluster (extension guides you)
3. Open YAML files in `k8s/` and use **Apply** from VS Code

### Option B: kubectl (quick)
If you already have kubectl configured:

1) Create namespace:
```powershell
kubectl apply -f .\k8s\namespace.yaml
```

2) Create secrets:
- Copy `k8s/secrets.template.yaml` → `k8s/secrets.yaml`
- Fill in real values (Cosmos + Storage keys)
- Apply:
```powershell
kubectl apply -f .\k8s\secrets.yaml
```

3) Edit image registry
- Open:
  - `k8s/api.yaml`
  - `k8s/web.yaml`
- Replace `<ACR_LOGIN_SERVER>` with your actual ACR login server
- Apply both:
```powershell
kubectl apply -f .\k8s\api.yaml
kubectl apply -f .\k8s\web.yaml
```

---

## 4) Get external URLs (LoadBalancers)

After a minute or two:

```powershell
kubectl get svc -n photos
```

You will see:
- `photo-web-lb` → EXTERNAL-IP (your website URL)
- `photo-api-lb` → EXTERNAL-IP (your API base URL)

---

## 5) Connect frontend to API (important for LoadBalancer setup)

Because web and api are on different external IPs, the frontend needs the API base.

1) Open your website (web LB external IP)
2) Go to **Set API URL** page: `/set-api.html`
3) Paste the API base URL:
- Example: `http://<API_EXTERNAL_IP>`
4) Save, go back to feed and refresh

---

## 6) Test checklist

- Upload a photo from `/upload.html`
- Verify blob appears in Storage container
- Verify metadata appears in Cosmos container `photos`
- Open photo and add comments + ratings

---

## Notes / Coursework points

- Azure Functions in a container: you still get the Functions programming model but run it in AKS for container/K8s requirements.
- For production: you would normally use **Ingress** (single domain) or configure CORS + DNS + TLS properly.
- For demo simplicity, this repo uses LoadBalancer services and a small UI page to set API base URL.

Good luck — once deployed, you’ll have plenty of screenshots for your slides (AKS services, pods, ACR images, Cosmos data, Blob objects).
