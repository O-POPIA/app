from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field
from typing import List, Optional
import uuid
from datetime import datetime, timezone
from enum import Enum

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Enums
class DeviceStatus(str, Enum):
    ON = "on"
    OFF = "off"
    AUTO = "auto"

class AlertLevel(str, Enum):
    LOW = "low"
    MEDIUM = "medium"
    HIGH = "high"
    CRITICAL = "critical"

# Models
class User(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    username: str
    email: str
    password: str  # In production, this should be hashed
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class UserLogin(BaseModel):
    username: str
    password: str

class UserCreate(BaseModel):
    username: str
    email: str
    password: str

class AirQualityData(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    pollution_level: float  # Percentage 0-100
    humidity: float
    temperature: float
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class DeviceControl(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    status: DeviceStatus
    power_consumption: float  # kW/h
    running_hours: float
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class DeveloperSettings(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    pollution_level: float = 25.0
    running_hours: float = 8.0
    temperature: float = 23.0
    humidity: float = 45.0
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class Alert(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    message: str
    level: AlertLevel
    is_active: bool = True
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

# Helper functions
def prepare_for_mongo(data):
    if isinstance(data, dict):
        for key, value in data.items():
            if isinstance(value, datetime):
                data[key] = value.isoformat()
    return data

def parse_from_mongo(item):
    if isinstance(item.get('timestamp'), str):
        item['timestamp'] = datetime.fromisoformat(item['timestamp'])
    if isinstance(item.get('created_at'), str):
        item['created_at'] = datetime.fromisoformat(item['created_at'])
    if isinstance(item.get('updated_at'), str):
        item['updated_at'] = datetime.fromisoformat(item['updated_at'])
    return item

# Authentication endpoints
@api_router.post("/auth/register", response_model=User)
async def register_user(user_data: UserCreate):
    # Check if user exists
    existing_user = await db.users.find_one({"username": user_data.username})
    if existing_user:
        raise HTTPException(status_code=400, detail="Usuário já existe")
    
    user = User(**user_data.dict())
    user_dict = prepare_for_mongo(user.dict())
    await db.users.insert_one(user_dict)
    return user

@api_router.post("/auth/login")
async def login_user(login_data: UserLogin):
    user = await db.users.find_one({"username": login_data.username})
    if not user or user.get("password") != login_data.password:
        raise HTTPException(status_code=401, detail="Credenciais inválidas")
    
    user = parse_from_mongo(user)
    return {"message": "Login realizado com sucesso", "user": User(**user)}

# Air Quality endpoints
@api_router.get("/air-quality", response_model=AirQualityData)
async def get_current_air_quality():
    # Get latest air quality data or use developer settings
    dev_settings = await db.developer_settings.find_one(sort=[("updated_at", -1)])
    
    if dev_settings:
        dev_settings = parse_from_mongo(dev_settings)
        air_data = AirQualityData(
            pollution_level=dev_settings.get("pollution_level", 25.0),
            humidity=dev_settings.get("humidity", 45.0),
            temperature=dev_settings.get("temperature", 23.0)
        )
    else:
        # Default values
        air_data = AirQualityData(
            pollution_level=25.0,
            humidity=45.0,
            temperature=23.0
        )
    
    return air_data

@api_router.get("/air-quality/history", response_model=List[AirQualityData])
async def get_air_quality_history():
    history = await db.air_quality.find().sort("timestamp", -1).limit(24).to_list(24)
    return [AirQualityData(**parse_from_mongo(item)) for item in history]

# Device Control endpoints
@api_router.get("/device/status", response_model=DeviceControl)
async def get_device_status():
    device_status = await db.device_control.find_one(sort=[("timestamp", -1)])
    
    if device_status:
        device_status = parse_from_mongo(device_status)
        return DeviceControl(**device_status)
    
    # Default status
    default_device = DeviceControl(
        status=DeviceStatus.OFF,
        power_consumption=0.0,
        running_hours=0.0
    )
    return default_device

@api_router.post("/device/control", response_model=DeviceControl)
async def control_device(status: DeviceStatus):
    # Get current device status
    current = await db.device_control.find_one(sort=[("timestamp", -1)])
    
    # Get developer settings for consumption calculation
    dev_settings = await db.developer_settings.find_one(sort=[("updated_at", -1)])
    running_hours = dev_settings.get("running_hours", 8.0) if dev_settings else 8.0
    
    power_consumption = running_hours * 0.08 if status == DeviceStatus.ON else 0.0
    
    device_control = DeviceControl(
        status=status,
        power_consumption=power_consumption,
        running_hours=running_hours if status == DeviceStatus.ON else 0.0
    )
    
    device_dict = prepare_for_mongo(device_control.dict())
    await db.device_control.insert_one(device_dict)
    
    return device_control

# Developer Settings endpoints
@api_router.get("/developer/settings", response_model=DeveloperSettings)
async def get_developer_settings():
    settings = await db.developer_settings.find_one(sort=[("updated_at", -1)])
    
    if settings:
        settings = parse_from_mongo(settings)
        return DeveloperSettings(**settings)
    
    # Default settings
    default_settings = DeveloperSettings()
    return default_settings

@api_router.post("/developer/settings", response_model=DeveloperSettings)
async def update_developer_settings(settings: DeveloperSettings):
    settings_dict = prepare_for_mongo(settings.dict())
    await db.developer_settings.insert_one(settings_dict)
    
    # Update air quality data based on new settings
    air_data = AirQualityData(
        pollution_level=settings.pollution_level,
        humidity=settings.humidity,
        temperature=settings.temperature
    )
    air_dict = prepare_for_mongo(air_data.dict())
    await db.air_quality.insert_one(air_dict)
    
    # Check if alert is needed
    if settings.pollution_level >= 50.0:
        alert = Alert(
            message="URGÊNCIA: Nível de contaminação alto! Ative o purificador imediatamente.",
            level=AlertLevel.CRITICAL
        )
        alert_dict = prepare_for_mongo(alert.dict())
        await db.alerts.insert_one(alert_dict)
    
    return settings

# Alerts endpoints
@api_router.get("/alerts", response_model=List[Alert])
async def get_active_alerts():
    alerts = await db.alerts.find({"is_active": True}).sort("timestamp", -1).to_list(10)
    return [Alert(**parse_from_mongo(alert)) for alert in alerts]

@api_router.post("/alerts/{alert_id}/dismiss")
async def dismiss_alert(alert_id: str):
    result = await db.alerts.update_one(
        {"id": alert_id},
        {"$set": {"is_active": False}}
    )
    
    if result.modified_count == 0:
        raise HTTPException(status_code=404, detail="Alerta não encontrado")
    
    return {"message": "Alerta dispensado"}

# Statistics endpoints
@api_router.get("/stats/consumption")
async def get_consumption_stats():
    # Get last 7 days of consumption data
    consumption_data = await db.device_control.find().sort("timestamp", -1).limit(168).to_list(168)  # 7 days * 24 hours
    
    total_consumption = sum(item.get("power_consumption", 0) for item in consumption_data)
    avg_daily_consumption = total_consumption / 7 if consumption_data else 0
    
    return {
        "total_weekly_consumption": round(total_consumption, 2),
        "average_daily_consumption": round(avg_daily_consumption, 2),
        "estimated_monthly_cost": round(avg_daily_consumption * 30 * 0.5, 2)  # Assuming 0.5 per kW/h
    }

@api_router.get("/stats/air-quality")
async def get_air_quality_stats():
    # Get air quality trends
    air_data = await db.air_quality.find().sort("timestamp", -1).limit(24).to_list(24)
    
    if not air_data:
        return {"average_pollution": 0, "trend": "stable", "air_quality_rating": "excellent"}
    
    avg_pollution = sum(item.get("pollution_level", 0) for item in air_data) / len(air_data)
    
    # Determine air quality rating
    if avg_pollution < 20:
        rating = "excelente"
    elif avg_pollution < 40:
        rating = "boa"
    elif avg_pollution < 60:
        rating = "moderada"
    else:
        rating = "ruim"
    
    return {
        "average_pollution": round(avg_pollution, 1),
        "air_quality_rating": rating,
        "total_readings": len(air_data)
    }

# Original endpoints for compatibility
@api_router.get("/")
async def root():
    return {"message": "Air-Vital API - Bem-vindo ao Futuro!"}

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()