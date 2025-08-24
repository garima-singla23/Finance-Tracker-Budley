import pandas as pd
from sqlalchemy.orm import Session
from datetime import datetime
from models import Expense, Income
from database import SessionLocal, engine
from models import Base

# Load your CSV
df = pd.read_csv("personal finance data.csv")

def load_data():
    Base.metadata.create_all(bind=engine)  # Create tables if not exist
    session = SessionLocal()

    for _, row in df.iterrows():
        try:
            transaction_type = str(row["Income/Expense"]).strip().lower()
            amount = float(row["Debit/Credit"])
            category = row.get("Category", "Other")
            comment = row.get("comment", "")
            date = datetime.strptime(row["Date / Time"], "%A, %B %d, %Y").date()

            if transaction_type == "expense":
                name = row.get("Sub category", "Unnamed")
                expense = Expense(
                    name=name,
                    amount=amount,
                    category=category,
                    date=date,
                    comment=comment
                )
                session.add(expense)
            elif transaction_type == "income":
                income = Income(
                    amount=amount,
                    category=category,
                    date=date,
                    comment=comment
                )
                session.add(income)
        except Exception as e:
            print(f"❌ Skipping row due to error: {e}")

    session.commit()
    session.close()
    print("✅ Data loaded successfully.")

if __name__ == "__main__":
    load_data()
