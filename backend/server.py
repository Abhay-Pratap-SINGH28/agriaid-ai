from fastapi import FastAPI, APIRouter, UploadFile, File, HTTPException, Form
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from typing import List
import uuid
from datetime import datetime, timezone
import base64
import json
import tempfile
from PIL import Image
import io
from emergentintegrations.llm.chat import LlmChat, UserMessage, FileContentWithMimeType

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

app = FastAPI()
api_router = APIRouter(prefix="/api")

logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

GEMINI_PROMPT = """You are an expert agricultural scientist. Analyze this plant leaf image carefully.

Return ONLY a valid JSON object with EXACTLY these fields (no markdown, no code blocks, no extra text):
{
  "crop_name": "specific crop or plant name",
  "disease_name": "name of the disease, or 'Healthy Plant' if no disease detected",
  "confidence_score": <integer between 0 and 100>,
  "severity": "<low or medium or high>",
  "description": "2-3 sentence description of the plant condition",
  "chemical_treatments": ["chemical treatment 1", "chemical treatment 2", "chemical treatment 3"],
  "organic_remedies": ["organic remedy 1", "organic remedy 2", "organic remedy 3"],
  "preventive_measures": ["preventive measure 1", "preventive measure 2", "preventive measure 3"],
  "environmental_conditions": "weather, soil, and environmental conditions that cause or worsen this condition",
  "urgency": "<immediate or within_week or monitor>"
}

Rules:
- severity must be exactly: low, medium, or high
- urgency must be exactly: immediate, within_week, or monitor
- confidence_score must be an integer 0-100
- All list fields must have at least 2 items
- If the image is not a plant, set crop_name to "Unknown Plant" and disease_name to "Unable to Diagnose - Not a Plant"
"""


def extract_json_from_response(text: str) -> dict:
    text = text.strip()
    if '```json' in text:
        text = text.split('```json')[1].split('```')[0].strip()
    elif '```' in text:
        parts = text.split('```')
        for part in parts:
            stripped = part.strip()
            if stripped.startswith('{'):
                text = stripped
                break
    start = text.find('{')
    if start == -1:
        raise ValueError("No JSON object found in response")
    count = 0
    end = start
    for i, c in enumerate(text[start:], start):
        if c == '{':
            count += 1
        elif c == '}':
            count -= 1
        if count == 0:
            end = i
            break
    return json.loads(text[start:end + 1])


@api_router.post("/diagnose")
async def diagnose(
    image: UploadFile = File(...),
    session_id: str = Form(default="")
):
    contents = await image.read()
    if not contents:
        raise HTTPException(status_code=400, detail="Empty image file")

    try:
        img = Image.open(io.BytesIO(contents)).convert("RGB")
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Invalid image file: {str(e)}")

    thumb = img.copy()
    thumb.thumbnail((400, 400), Image.LANCZOS)
    thumb_buf = io.BytesIO()
    thumb.save(thumb_buf, format="JPEG", quality=70)
    thumbnail_b64 = base64.b64encode(thumb_buf.getvalue()).decode()

    full = img.copy()
    full.thumbnail((1024, 1024), Image.LANCZOS)

    tmp_path = None
    try:
        with tempfile.NamedTemporaryFile(delete=False, suffix=".jpg") as tmp:
            full.save(tmp, format="JPEG", quality=90)
            tmp_path = tmp.name

        api_key = os.environ.get('EMERGENT_LLM_KEY', '')
        if not api_key:
            raise HTTPException(status_code=500, detail="AI service not configured")

        chat = LlmChat(
            api_key=api_key,
            session_id=str(uuid.uuid4()),
            system_message="You are an expert agricultural scientist specializing in plant disease diagnosis. Always respond with valid JSON only."
        ).with_model("gemini", "gemini-2.5-flash")

        image_file = FileContentWithMimeType(file_path=tmp_path, mime_type="image/jpeg")
        response = await chat.send_message(UserMessage(text=GEMINI_PROMPT, file_contents=[image_file]))

        diagnosis_data = extract_json_from_response(response)

        diagnosis_id = str(uuid.uuid4())
        doc = {
            "id": diagnosis_id,
            "session_id": session_id,
            "image_thumbnail": thumbnail_b64,
            "created_at": datetime.now(timezone.utc).isoformat(),
            "crop_name": diagnosis_data.get("crop_name", "Unknown"),
            "disease_name": diagnosis_data.get("disease_name", "Unknown"),
            "confidence_score": int(diagnosis_data.get("confidence_score", 0)),
            "severity": diagnosis_data.get("severity", "medium"),
            "description": diagnosis_data.get("description", ""),
            "chemical_treatments": diagnosis_data.get("chemical_treatments", []),
            "organic_remedies": diagnosis_data.get("organic_remedies", []),
            "preventive_measures": diagnosis_data.get("preventive_measures", []),
            "environmental_conditions": diagnosis_data.get("environmental_conditions", ""),
            "urgency": diagnosis_data.get("urgency", "monitor"),
        }

        await db.diagnoses.insert_one(doc)
        doc.pop("_id", None)
        return doc

    except HTTPException:
        raise
    except json.JSONDecodeError as e:
        logger.error(f"JSON parse error: {e}, response: {response[:500] if 'response' in dir() else 'N/A'}")
        raise HTTPException(status_code=500, detail="Failed to parse AI response. Please try again.")
    except Exception as e:
        logger.error(f"Diagnosis error: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        if tmp_path and os.path.exists(tmp_path):
            os.unlink(tmp_path)


@api_router.get("/history")
async def get_history(session_id: str = ""):
    query = {}
    if session_id:
        query["session_id"] = session_id
    docs = await db.diagnoses.find(query, {"_id": 0}).sort("created_at", -1).to_list(100)
    return docs


@api_router.get("/diagnosis/{diagnosis_id}")
async def get_diagnosis(diagnosis_id: str):
    doc = await db.diagnoses.find_one({"id": diagnosis_id}, {"_id": 0})
    if not doc:
        raise HTTPException(status_code=404, detail="Diagnosis not found")
    return doc


@api_router.delete("/history/{diagnosis_id}")
async def delete_diagnosis(diagnosis_id: str):
    result = await db.diagnoses.delete_one({"id": diagnosis_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Diagnosis not found")
    return {"message": "Deleted successfully"}


@api_router.get("/")
async def root():
    return {"message": "AgriAid API is running", "version": "1.0.0"}


app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
