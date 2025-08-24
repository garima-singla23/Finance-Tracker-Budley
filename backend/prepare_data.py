import pandas as pd

df = pd.read_csv('transactions.csv')

print("\n--- HEAD OF DATA ---")
print(df.head())

print("\n--- DATA INFO ---")
print(df.info())

print("\n--- MISSING VALUES ---")
print(df.isnull().sum())

df['date'] = pd.to_datetime(df['date'], errors='coerce')

df['comment'] = df['comment'].fillna("")

df['type'] = df['amount'].apply(lambda x: 'expense' if x < 0 else 'income')

df['category_encoded'] = df['category'].astype('category').cat.codes

df.to_csv('cleaned_transactions.csv', index=False)

df.dropna(subset=["amount", "category", "date"], inplace=True)

df['name'] = df['name'].fillna('Unknown')

df['abs_amount'] = df['amount'].abs()

df['month'] = df['date'].dt.month
df['day'] = df['date'].dt.day
df['weekday'] = df['date'].dt.dayofweek

print(df.head())

from sklearn.preprocessing import LabelEncoder

# Encode category
le = LabelEncoder()
df['category_encoded'] = le.fit_transform(df['category'])
df['name_encoded'] = le.fit_transform(df['name'])
df['type_encoded'] = le.fit_transform(df['type'])
