import pandas as pd
import json

file_path = 'DVT_final_professional_cleaned_dataset.xlsx'
print(f"--- Loading {file_path} ---")

xls = pd.ExcelFile(file_path)
print("Sheets:", xls.sheet_names)

df = pd.read_excel(file_path, sheet_name='Opportunities')
print("\n--- Columns ---")
print(df.columns.tolist())

print("\n--- Top Locations Sample ---")
if 'Location' in df.columns:
    print(df['Location'].value_counts().head(10))

print("\n--- Outreach Channel Sample ---")
if 'Outreach Channel' in df.columns:
    print(df['Outreach Channel'].value_counts().head(10))
elif 'Channel' in df.columns:
    print(df['Channel'].value_counts().head(10))
else:
    print("Could not find an Outreach Channel column directly. Searching columns for 'Outreach' or 'Channel'...")
    for col in df.columns:
        if 'outreach' in col.lower() or 'channel' in col.lower():
            print(f"Found related column: {col}")
            print(df[col].value_counts().head(10))

print("\n--- Total Applications & Opportunities ---")
print("Total Applications:", len(df))
print("Unique Opportunities:", df['Name'].nunique() if 'Name' in df.columns else "N/A")

print("\n--- Scholarships ---")
if 'Microscholarship' in df.columns:
    print(df.groupby('Category')['Microscholarship'].sum().sort_values(ascending=False).head(5))
