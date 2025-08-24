from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from database import SessionLocal, Transaction as DBTransaction
from models import Transaction

router = APIRouter()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

@router.post("/transactions/")
def create_transaction(txn: Transaction, db: Session = Depends(get_db)):
    db_txn = DBTransaction(**txn.dict())
    db.add(db_txn)
    db.commit()
    db.refresh(db_txn)
    return db_txn

@router.get("/transactions/")
def get_all_transactions(db: Session = Depends(get_db)):
    return db.query(DBTransaction).all()
