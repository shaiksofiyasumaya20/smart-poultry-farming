import os
from typing import Optional
from fastapi import FastAPI, UploadFile, File, Form, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, JSONResponse
from pydantic import BaseModel

from backend.services.sensor_service import sensor_service
from backend.services.ai_service import ai_service
from backend.services.test_bench_service import test_bench_service
from backend.services.project_service import project_service

app = FastAPI(
    title="Smart Poultry Monitoring System API",
    description="Backend services for IoT sensor telemetry, PyTorch poultry health classification, and isolated emergency test bench.",
    version="1.0.0"
)

# CORS configuration for modern frontend development
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ----------------- Healthcheck -----------------
@app.get("/api/health")
def health_check():
    return {
        "status": "healthy",
        "service": "Smart Poultry Monitoring System Backend",
        "sensor_records_loaded": len(sensor_service.records),
        "ai_model_loaded": ai_service.weights_loaded,
        "mode": "Simulated Hardware & Diagnostic Demo"
    }

# ----------------- Sensor Endpoints -----------------
@app.get("/api/sensors/summary")
def get_sensor_summary():
    return sensor_service.get_summary()

@app.get("/api/sensors/records")
def get_sensor_records(
    offset: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=1008),
    status_filter: Optional[str] = Query(None)
):
    return sensor_service.get_records(offset=offset, limit=limit, status_filter=status_filter)

@app.get("/api/sensors/record/{index}")
def get_sensor_record_by_index(index: int):
    record = sensor_service.get_record_by_index(index)
    if record is None:
        raise HTTPException(status_code=404, detail=f"Sensor record at index {index} not found (valid range 0..{len(sensor_service.records)-1}).")
    return record

@app.get("/api/sensors/timeseries")
def get_sensor_timeseries(step: int = Query(1, ge=1, le=20)):
    return sensor_service.get_timeseries(step=step)

# ----------------- AI Classifier Endpoints -----------------
@app.get("/api/ai/metrics")
def get_ai_metrics():
    metrics = ai_service.get_metrics()
    if not metrics:
        raise HTTPException(status_code=503, detail="Model evaluation metrics are not yet available.")
    return metrics

@app.get("/api/ai/test-gallery")
def get_test_gallery(
    offset: int = Query(0, ge=0),
    limit: int = Query(24, ge=1, le=100),
    label: Optional[str] = Query(None),
    correct: Optional[bool] = Query(None)
):
    return ai_service.get_test_gallery(offset=offset, limit=limit, filter_label=label, filter_correct=correct)

@app.get("/api/ai/image/{filename}")
def get_dataset_image(filename: str):
    path = ai_service.get_image_path(filename)
    if not path or not os.path.exists(path):
        raise HTTPException(status_code=404, detail="Image not found in cache.")
    return FileResponse(path, media_type="image/jpeg")

@app.post("/api/ai/classify")
async def classify_poultry_image(file: UploadFile = File(...)):
    if not file.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="Uploaded file must be a valid image (JPEG/PNG).")
    
    contents = await file.read()
    try:
        result = ai_service.classify_image(contents)
        result["filename"] = file.filename
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Inference error: {str(e)}")

class ClassifyBase64Request(BaseModel):
    image_base64: str

@app.post("/api/ai/classify-base64")
def classify_poultry_image_base64(req: ClassifyBase64Request):
    try:
        raw_b64 = req.image_base64
        if "," in raw_b64:
            raw_b64 = raw_b64.split(",", 1)[1]
        img_bytes = base64.b64decode(raw_b64)
        result = ai_service.classify_image(img_bytes)
        return result
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Failed to process image: {str(e)}")

# ----------------- Test Bench Simulation -----------------
class TestBenchSimulationRequest(BaseModel):
    temperature_c: float
    gas_index: float
    previous_fan_state: Optional[str] = "OFF"
    previous_buzzer_state: Optional[str] = "OFF"

@app.post("/api/test-bench/simulate")
def simulate_hardware_conditions(req: TestBenchSimulationRequest):
    return test_bench_service.evaluate_state(
        temperature_c=req.temperature_c,
        gas_index=req.gas_index,
        previous_fan_state=req.previous_fan_state,
        previous_buzzer_state=req.previous_buzzer_state
    )

# ----------------- Project Metadata -----------------
@app.get("/api/project/metadata")
def get_project_metadata():
    return project_service.get_project_metadata()

# ----------------- Serve Frontend Static Assets -----------------
from fastapi.staticfiles import StaticFiles

WORKSPACE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
frontend_dist = os.path.join(WORKSPACE, "frontend", "dist")
if os.path.exists(frontend_dist):
    app.mount("/", StaticFiles(directory=frontend_dist, html=True), name="frontend")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("backend.main:app", host="127.0.0.1", port=8000, reload=False)
