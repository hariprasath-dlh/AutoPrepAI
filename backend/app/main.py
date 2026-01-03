from fastapi import FastAPI, UploadFile, File, Form, Body
from fastapi.middleware.cors import CORSMiddleware
import pandas as pd
import json
import numpy as np

from app.agents.data_profiling import profile_data
from app.agents.data_cleaning import execute_cleaning
from app.agents.data_cleaning import decide_cleaning_strategy
from app.agents.feature_engineering import engineer_features
from app.agents.evaluation import train_and_evaluate
from app.utils.json_safe import make_json_safe

app = FastAPI(
    title="AutoPrepAI Backend",
    description="Autonomous Data Cleaning & Feature Engineering Agent",
    version="1.0.0"
)

# CORS configuration - added BEFORE routes
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def root():
    return {"message": "AutoPrepAI backend is running successfully"}

@app.get("/health")
def health_check():
    return {"status": "ok"}

@app.post("/analyze")
async def analyze_dataset(
    file: UploadFile = File(...)
):
    """
    Analyzes the dataset and generates a cleaning strategy.
    """
    df = pd.read_csv(file.file)
    profile = profile_data(df)
    profile["preview"] = df.head(5).to_dict(orient="records")
    strategy = decide_cleaning_strategy(profile)
    
    return make_json_safe({
        "dataset_profile": profile,
        "cleaning_strategy": strategy
    })

@app.post("/clean")
async def clean_dataset(
    file: UploadFile = File(...),
    strategy: str = Form(...)
):
    """
    Executes deterministic cleaning using a provided strategy.
    Strategy is passed as JSON string via form-data.
    """
    df = pd.read_csv(file.file)

    try:
        strategy_dict = json.loads(strategy)
    except json.JSONDecodeError:
        return {
            "error": "Invalid strategy JSON",
            "received": strategy
        }

    cleaned_df, logs = execute_cleaning(df, strategy_dict)

    return make_json_safe({
        "message": "Dataset cleaned successfully",
        "before_shape": df.shape,
        "after_shape": cleaned_df.shape,
        "cleaning_logs": logs,
        "preview": cleaned_df.head(5).to_dict(orient="records")
    })


@app.post("/features")
async def feature_engineering_pipeline(
    file: UploadFile = File(...),
    strategy: str = Form(...),
    target_column: str | None = Form(None)
):
    """
    Full pipeline:
    - Deterministic cleaning
    - Feature engineering
    """
    df = pd.read_csv(file.file)
    strategy_dict = json.loads(strategy)

    cleaned_df, cleaning_logs = execute_cleaning(df, strategy_dict)

    feature_df, feature_logs = engineer_features(
        cleaned_df,
        target_column=target_column
    )

    return make_json_safe({
        "message": "Feature engineering completed successfully",
        "cleaning_logs": cleaning_logs,
        "feature_logs": feature_logs,
        "final_shape": feature_df.shape,
        "data": feature_df.to_dict(orient="records"),
        "preview": feature_df.head(5).to_dict(orient="records")
    })

@app.post("/evaluate")
async def evaluate_dataset(payload: dict = Body(...)):
    """
    Expects already-processed data from frontend:
    {
      "data": [...],
      "target": "column_name"
    }
    """
    try:
        df = pd.DataFrame(payload["data"])
        target = payload["target"]

        evaluation = train_and_evaluate(df, target)

        return make_json_safe({
            "status": "success",
            "evaluation": evaluation
        })

    except Exception as e:
        print("EVALUATION ERROR:", e)
        # Return error as 500 so frontend catches it
        # but keep it JSON safe if possible, or let FastAPI handle it
        from fastapi import HTTPException
        raise HTTPException(status_code=500, detail=str(e))
