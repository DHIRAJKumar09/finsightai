
from fastapi import FastAPI

app = FastAPI(
    title="FinSight AI Service",
    description="AI and financial analytics backend for FinSight AI",
    version="0.1.0",
)


@app.get("/", tags=["System"])
def root():
    return {
        "application": "FinSight AI",
        "service": "AI and Analytics",
        "version": "0.1.0",
        "status": "running",
    }


@app.get("/api/v1/health", tags=["Health"])
def health_check():
    return {
        "service": "finsight-ai-service",
        "status": "UP",
        "version": "0.1.0",
    }
