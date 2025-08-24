from fastapi import FastAPI, Depends, Request, HTTPException,File,UploadFile
from sqlalchemy.orm import Session
from fastapi.responses import RedirectResponse,JSONResponse
from typing import List
from dotenv import load_dotenv
from .import schema, models, database
from fastapi.middleware.cors import CORSMiddleware
from backend.database import get_db
from fastapi import status
import os, datetime
import re
import json
import subprocess
import pandas as pd
from pathlib import Path
import csv
from backend.schema import TransactionResponse, TranscriptionInput
import openai
import whisper
import tempfile
from datetime import date
import moviepy

app = FastAPI()
load_dotenv()

# Allow CORS from frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Create database tables
models.Base.metadata.create_all(bind=database.engine)

# -------- Routes --------

@app.post("/expense", response_model=schema.Expense)
def add_expense(expense: schema.Expense, db: Session = Depends(get_db)):
    new_exp = models.Expense(**expense.model_dump())
    db.add(new_exp)
    db.commit()
    db.refresh(new_exp)
    
    append_transaction_to_csv(expense.model_dump())
    return new_exp

@app.post("/income", response_model=schema.Income)
def add_income(income: schema.Income, db: Session = Depends(get_db)):
    new_inc = models.Income(**income.dict())
    db.add(new_inc)
    db.commit()
    db.refresh(new_inc)
    append_transaction_to_csv(income.model_dump())
    return new_inc

@app.get("/expenses", response_model=List[schema.Expense])
def get_expenses(db: Session = Depends(get_db)):
    return db.query(models.Expense).all()

@app.get("/incomes", response_model=List[schema.Income])
def get_incomes(db: Session = Depends(get_db)):
    return db.query(models.Income).all()

@app.get('/transactions', response_model=List[TransactionResponse])
def get_transactions(db: Session = Depends(get_db)):
    income_entries = db.query(models.Income).all()
    expense_entries = db.query(models.Expense).all()

    income_data = [
        {**vars(entry), 'type': 'income'} for entry in income_entries
    ]
    expense_data = [
        {**vars(entry), 'type': 'expense'} for entry in expense_entries
    ]

    for entry in income_data + expense_data:
        entry.pop('_sa_instance_state', None)

    return income_data + expense_data

def append_transaction_to_csv(data:dict, file_path="transactions.csv"):
    df = pd.DataFrame([data])
    file = Path(file_path)

    if file.exists():
        df.to_csv(file_path, mode="a", header= False, index=False)
    else:
        df.to_csv(file_path, mode="w", header=True, index=False)

openai.api_key = os.getenv("OPENAI_API_KEY")
model = whisper.load_model("base")


@app.post("/transcribe")
async def transcribe_audio(file: UploadFile = File(...)):
    try:
        # Step 1: Save uploaded audio temporarily
        with tempfile.NamedTemporaryFile(delete=False, suffix=".webm") as tmp_webm:
            data = await file.read()
            if not data:
                raise ValueError("Empty audio file received.")
            tmp_webm.write(data)
            webm_path = tmp_webm.name

        # Step 2: Use OpenAI Whisper to transcribe
        with open(webm_path, "rb") as audio_file:
            transcript_data = openai.audio.transcriptions.create(
                model="whisper-1",
                file=audio_file
            )

        transcript = transcript_data.text.strip()

        # Step 3: Ask GPT to parse transaction details
        prompt = f"""
        You are a smart finance assistant. Extract the transaction details from the following sentence.

        Sentence: "{transcript}"

        Return a JSON object with:
        - amount (numbers only),
        - category (e.g., Food, Transport, Shopping, etc.),
        - date (YYYY-MM-DD; default to today if not spoken),
        - note (short description of the transaction).

        Today's date is: {date.today().isoformat()}.

        Return only JSON with keys: amount, category, date, note.
        """

        parse_response = openai.chat.completions.create(
            model="gpt-4",
            messages=[{"role": "user", "content": prompt}],
            temperature=0.2,
        )

        raw_content = parse_response.choices[0].message.content.strip()

        # Step 4: Parse GPT JSON output safely
        try:
            transaction_data = json.loads(raw_content)
        except json.JSONDecodeError:
            # If GPT didn't return perfect JSON
            transaction_data = {"raw_output": raw_content}

        # Step 5: Return final result
        return {
            "transcript": transcript,
            "transaction": transaction_data
        }

    except Exception as e:
        return JSONResponse(
            status_code=500,
            content={"error": str(e)}
        )