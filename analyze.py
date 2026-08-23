import pandas as pd
import json

file_path = 'final_professional_cleaned_dataset.xlsx'
xls = pd.ExcelFile(file_path)
print("Sheet Names:", xls.sheet_names)

for sheet_name in xls.sheet_names:
    print(f"\n--- Sheet: {sheet_name} ---")
    df = pd.read_excel(file_path, sheet_name=sheet_name)
    print("Shape:", df.shape)
    print("Columns and Types:")
    for col in df.columns:
        print(f"  {col}: {df[col].dtype} (nulls: {df[col].isnull().sum()})")
    print("\nSample Data:")
    print(df.head(2).to_string())
