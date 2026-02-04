from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from typing import List, Optional
from pymongo import MongoClient
from bson import ObjectId
import pandas as pd
from sklearn.preprocessing import LabelEncoder
import os
import io
from datetime import datetime, timezone

app = FastAPI()

MONGO_URI = os.getenv("MONGO_URI", "mongodb://mongo:27017")
DB_NAME = "dscience_db"
client = MongoClient(MONGO_URI)
db = client[DB_NAME]

# 1. Update the Pydantic model to accept task_type
class VectorizeRequest(BaseModel):
    dataset_id: str
    target_column: Optional[str] = None
    drop_columns: Optional[List[str]] = []
    config_name: str
    task_type: str = "general"  # <--- NEW FIELD

@app.post("/process")
def process_dataset_endpoint(req: VectorizeRequest):
    try:
        if not ObjectId.is_valid(req.dataset_id):
            raise HTTPException(status_code=400, detail="Invalid ID")

        # 1. FETCH RAW DATA
        cursor = db.raw_data.find({"dataset_id": ObjectId(req.dataset_id)}, {"_id": 0, "dataset_id": 0})
        data = list(cursor)
        
        if not data:
             raise HTTPException(status_code=404, detail="No raw data found")

        df = pd.DataFrame(data)

        # 2. CLEANING
        if req.drop_columns:
            df = df.drop(columns=req.drop_columns, errors='ignore')

        # 3. TARGET HANDLING
        y = None
        target_mapping = None
        if req.target_column and req.target_column.strip() and req.target_column in df.columns:
            y_raw = df[req.target_column]
            df = df.drop(columns=[req.target_column])
            
            # Smart encoding for target
            if y_raw.dtype == 'object' or req.task_type == 'classification':
                le = LabelEncoder()
                y = le.fit_transform(y_raw.astype(str)).tolist()
                target_mapping = {str(k): int(v) for k, v in zip(le.classes_, le.transform(le.classes_))}
            else:
                # For prediction/regression, keep numbers
                y = y_raw.fillna(0).tolist()

        # 4. FEATURES ENCODING
        encoders_mapping = {}
        categorical_cols = df.select_dtypes(include=['object']).columns
        for col in categorical_cols:
            df[col] = df[col].astype(str)
            le = LabelEncoder()
            df[col] = le.fit_transform(df[col])
            mapping = dict(zip(le.classes_, le.transform(le.classes_)))
            encoders_mapping[col] = {str(k): int(v) for k, v in mapping.items()}

        df = df.fillna(0)

        # 5. CALCULATE SIZE & STATS
        output_buffer = io.BytesIO()
        df.to_parquet(output_buffer, index=False)
        file_size = output_buffer.tell()
        
        # 6. SAVE TO MONGO (Processed Data)
        doc_data = {
            "source_dataset_id": ObjectId(req.dataset_id),
            "config_name": req.config_name,
            "task_type": req.task_type,  # <--- CRITICAL: Saving the task type
            "created_at": datetime.now(timezone.utc),
            "status": "completed",
            "target_name": req.target_column,
            "features_data": df.values.tolist(), 
            "feature_names": df.columns.tolist(),
            "target_data": y,
            "mappings": encoders_mapping,
            "target_mapping": target_mapping,
            "shape": df.shape,
            "size": file_size,
            "type": "supervised" if y else "unsupervised"
        }
        
        result = db.processed_data.insert_one(doc_data)
        process_id = str(result.inserted_id)

        return {
            "ok": True,
            "processed_id": process_id,
            "msg": "Processing completed",
            "status": "completed",
            "file_size": file_size,      
            "rows_count": df.shape[0],   
            "features_count": df.shape[1]
        }

    except Exception as e:
        print(f"Error: {e}")
        return {"ok": False, "error": str(e)}