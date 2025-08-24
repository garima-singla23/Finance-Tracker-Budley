from pydantic import BaseModel
from typing import Optional
from datetime import date

class TransactionBase(BaseModel):
    amount: float
    category: str
    date: date
    comment: Optional[str] = None

class Expense(TransactionBase):
    name: str

    class Config:
        orm_mode = True

class Income(TransactionBase):
    class Config:
        orm_mode = True

class UserCreate(BaseModel):
    username:str
    password:str

class UserOut(BaseModel):
    id: int
    username: str

    class Config:
        orm_mode = True

class Token(BaseModel):
    access_type:str
    token_type:str

class LoginRequest(BaseModel):
    email: str
    password: str

class TransactionResponse(BaseModel):
    id: int
    amount: float
    category: str
    desc: Optional[str] = None
    date: date
    comment: Optional[str] = None
    type: str  # income or expense

    class Config:
        orm_mode = True

class TranscriptionInput(BaseModel):
    text: str
