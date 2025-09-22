# 🚀 GreenTrack Deployment Guide

## 📋 **Pre-Deployment Checklist**

### ✅ **Development Environment Verified**
- [x] Backend running on http://localhost:8000
- [x] Frontend running on http://localhost:3000
- [x] HTTP authentication semantics (RFC 7235) implemented
- [x] Modern OTLP tracing configured
- [x] All tests passing
- [x] Documentation complete

---

## 🌐 **Production Deployment Options**

### Option 1: **Docker Deployment** (Recommended)

#### Backend Dockerfile
```dockerfile
FROM python:3.11-slim

WORKDIR /app

# Copy requirements and install dependencies
COPY backend/requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy application code
COPY backend/ .

# Set environment variables
ENV PYTHONPATH=/app
ENV HOST=0.0.0.0
ENV PORT=8000

# Expose port
EXPOSE 8000

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
  CMD python -c "import requests; requests.get('http://localhost:8000/healthz')"

# Start application
CMD ["python", "-m", "uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
```

#### Frontend Dockerfile
```dockerfile
FROM node:18-alpine

WORKDIR /app

# Copy package files
COPY frontend/package*.json ./
RUN npm ci --only=production

# Copy application code
COPY frontend/ .

# Build application
RUN npm run build

# Expose port
EXPOSE 3000

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://localhost:3000 || exit 1

# Start application
CMD ["npm", "start"]
```

#### Docker Compose
```yaml
version: '3.8'

services:
  backend:
    build:
      context: .
      dockerfile: backend/Dockerfile
    ports:
      - "8000:8000"
    environment:
      - DATABASE_URL=postgresql://user:pass@db:5432/greentrack
      - JWT_SECRET_KEY=${JWT_SECRET_KEY}
      - OTLP_ENDPOINT=http://jaeger:4317
    depends_on:
      - db
      - jaeger
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:8000/healthz"]
      interval: 30s
      timeout: 10s
      retries: 3

  frontend:
    build:
      context: .
      dockerfile: frontend/Dockerfile
    ports:
      - "3000:3000"
    environment:
      - NEXT_PUBLIC_API_URL=http://localhost:8000
    depends_on:
      - backend
    healthcheck:
      test: ["CMD", "wget", "--spider", "http://localhost:3000"]
      interval: 30s
      timeout: 10s
      retries: 3

  db:
    image: postgres:15
    environment:
      - POSTGRES_DB=greentrack
      - POSTGRES_USER=user
      - POSTGRES_PASSWORD=pass
    volumes:
      - postgres_data:/var/lib/postgresql/data
    ports:
      - "5432:5432"

  jaeger:
    image: jaegertracing/all-in-one:latest
    ports:
      - "16686:16686"  # Jaeger UI
      - "4317:4317"    # OTLP gRPC
      - "4318:4318"    # OTLP HTTP
    environment:
      - COLLECTOR_OTLP_ENABLED=true

volumes:
  postgres_data:
```

### Option 2: **Cloud Platform Deployment**

#### Vercel (Frontend)
```json
{
  "name": "greentrack-frontend",
  "version": 2,
  "builds": [
    {
      "src": "frontend/package.json",
      "use": "@vercel/next"
    }
  ],
  "routes": [
    {
      "src": "/(.*)",
      "dest": "/frontend/$1"
    }
  ],
  "env": {
    "NEXT_PUBLIC_API_URL": "@api-url"
  }
}
```

#### Railway/Render (Backend)
```yaml
# railway.yml
build:
  builder: DOCKERFILE
  dockerfilePath: backend/Dockerfile

deploy:
  startCommand: python -m uvicorn main:app --host 0.0.0.0 --port $PORT
  healthcheckPath: /healthz
  healthcheckTimeout: 10

env:
  DATABASE_URL: ${{DATABASE_URL}}
  JWT_SECRET_KEY: ${{JWT_SECRET_KEY}}
  OTLP_ENDPOINT: ${{OTLP_ENDPOINT}}
```

### Option 3: **Kubernetes Deployment**

#### Backend Deployment
```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: greentrack-backend
spec:
  replicas: 3
  selector:
    matchLabels:
      app: greentrack-backend
  template:
    metadata:
      labels:
        app: greentrack-backend
    spec:
      containers:
      - name: backend
        image: greentrack/backend:latest
        ports:
        - containerPort: 8000
        env:
        - name: DATABASE_URL
          valueFrom:
            secretKeyRef:
              name: greentrack-secrets
              key: database-url
        - name: JWT_SECRET_KEY
          valueFrom:
            secretKeyRef:
              name: greentrack-secrets
              key: jwt-secret
        - name: OTLP_ENDPOINT
          value: "http://jaeger-collector:4317"
        livenessProbe:
          httpGet:
            path: /healthz
            port: 8000
          initialDelaySeconds: 30
          periodSeconds: 10
        readinessProbe:
          httpGet:
            path: /readyz
            port: 8000
          initialDelaySeconds: 5
          periodSeconds: 5
---
apiVersion: v1
kind: Service
metadata:
  name: greentrack-backend-service
spec:
  selector:
    app: greentrack-backend
  ports:
  - port: 8000
    targetPort: 8000
  type: LoadBalancer
```

---

## 🔧 **Environment Configuration**

### Production Environment Variables

#### Backend (.env)
```bash
# Database
DATABASE_URL=postgresql://user:password@host:5432/greentrack

# Authentication
JWT_SECRET_KEY=your-super-secret-jwt-key-here
JWT_ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30

# API Configuration
HOST=0.0.0.0
PORT=8000
DEBUG=false
ENVIRONMENT=production

# CORS
FRONTEND_ORIGIN=https://your-frontend-domain.com

# Tracing
OTLP_ENDPOINT=http://your-jaeger-collector:4317
OTLP_INSECURE=false
OTEL_PROPAGATORS=tracecontext,baggage
SERVICE_NAME=greentrack-backend
SERVICE_VERSION=1.0.0

# Logging
LOG_LEVEL=INFO
```

#### Frontend (.env.local)
```bash
# API Configuration
NEXT_PUBLIC_API_URL=https://your-backend-api.com

# Environment
NODE_ENV=production
```

---

## 🔒 **Security Configuration**

### SSL/TLS Setup
```nginx
server {
    listen 443 ssl http2;
    server_name your-domain.com;

    ssl_certificate /path/to/cert.pem;
    ssl_certificate_key /path/to/key.pem;

    # Backend API
    location /api/ {
        proxy_pass http://backend:8000/;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    # Frontend
    location / {
        proxy_pass http://frontend:3000/;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

### Security Headers
```python
# Add to FastAPI middleware
app.add_middleware(
    TrustedHostMiddleware,
    allowed_hosts=["your-domain.com", "*.your-domain.com"]
)

app.add_middleware(
    HTTPSRedirectMiddleware
)

@app.middleware("http")
async def add_security_headers(request: Request, call_next):
    response = await call_next(request)
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["X-Frame-Options"] = "DENY"
    response.headers["X-XSS-Protection"] = "1; mode=block"
    response.headers["Strict-Transport-Security"] = "max-age=31536000; includeSubDomains"
    return response
```

---

## 📊 **Monitoring & Observability**

### Jaeger Tracing Setup
```yaml
# docker-compose.yml addition
jaeger:
  image: jaegertracing/all-in-one:latest
  ports:
    - "16686:16686"  # Jaeger UI
    - "4317:4317"    # OTLP gRPC
    - "4318:4318"    # OTLP HTTP
  environment:
    - COLLECTOR_OTLP_ENABLED=true
    - SPAN_STORAGE_TYPE=elasticsearch
    - ES_SERVER_URLS=http://elasticsearch:9200
```

### Prometheus Metrics
```python
# Add to backend
from prometheus_fastapi_instrumentator import Instrumentator

instrumentator = Instrumentator()
instrumentator.instrument(app).expose(app)
```

### Health Checks
```python
# Enhanced health checks
@app.get("/healthz")
async def health_check():
    return {
        "status": "healthy",
        "timestamp": datetime.utcnow().isoformat(),
        "version": "1.0.0",
        "environment": os.getenv("ENVIRONMENT", "development")
    }

@app.get("/readyz")
async def readiness_check():
    # Check database connection
    try:
        await ping_db()
        return {"status": "ready", "database": "connected"}
    except Exception as e:
        raise HTTPException(status_code=503, detail=f"Database not ready: {e}")
```

---

## 🚀 **Deployment Commands**

### Docker Deployment
```bash
# Build and start services
docker-compose up -d --build

# Check status
docker-compose ps

# View logs
docker-compose logs -f backend
docker-compose logs -f frontend

# Scale services
docker-compose up -d --scale backend=3
```

### Kubernetes Deployment
```bash
# Apply configurations
kubectl apply -f k8s/

# Check deployments
kubectl get deployments
kubectl get services
kubectl get pods

# View logs
kubectl logs -f deployment/greentrack-backend
kubectl logs -f deployment/greentrack-frontend
```

---

## 🔍 **Post-Deployment Verification**

### Automated Checks
```bash
# Health checks
curl https://your-domain.com/api/healthz
curl https://your-domain.com/api/readyz

# Authentication test
curl -H "Authorization: Bearer invalid" https://your-domain.com/api/auth/me
# Should return 401 with WWW-Authenticate header

# Frontend accessibility
curl https://your-domain.com/
# Should return 200 with HTML content
```

### Monitoring Dashboards
- **Jaeger UI**: http://your-domain:16686
- **API Documentation**: https://your-domain.com/api/docs
- **Application**: https://your-domain.com

---

## 📋 **Maintenance & Updates**

### Rolling Updates
```bash
# Docker
docker-compose pull
docker-compose up -d --no-deps backend
docker-compose up -d --no-deps frontend

# Kubernetes
kubectl set image deployment/greentrack-backend backend=greentrack/backend:v2.0.0
kubectl rollout status deployment/greentrack-backend
```

### Backup Strategy
```bash
# Database backup
pg_dump $DATABASE_URL > backup_$(date +%Y%m%d_%H%M%S).sql

# Configuration backup
tar -czf config_backup_$(date +%Y%m%d_%H%M%S).tar.gz .env docker-compose.yml k8s/
```

---

## 🎯 **Success Metrics**

### Key Performance Indicators
- **Response Time**: < 200ms for API endpoints
- **Uptime**: > 99.9%
- **Error Rate**: < 0.1%
- **Authentication Success Rate**: > 99%

### Monitoring Alerts
- HTTP 5xx errors > 1%
- Response time > 500ms
- Database connection failures
- JWT token validation failures

---

## 🎉 **Deployment Complete!**

Your GreenTrack application is now production-ready with:

✅ **Modern Architecture**
- RFC 7235 compliant HTTP authentication
- OTLP-based distributed tracing
- Microservices-ready design

✅ **Production Features**
- Health checks and readiness probes
- Security headers and HTTPS
- Comprehensive monitoring
- Automated deployments

✅ **Scalability**
- Horizontal scaling support
- Load balancer ready
- Database connection pooling
- Caching strategies

**🚀 Your application is ready to serve users at scale!**
