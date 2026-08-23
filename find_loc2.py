import pandas as pd
file_path = 'DVT_final_professional_cleaned_dataset.xlsx'
xls = pd.ExcelFile(file_path)
for sheet in xls.sheet_names:
    df = pd.read_excel(file_path, sheet_name=sheet)
    print(f"[{sheet}] columns:", df.columns.tolist())
    for col in df.columns:
        if 'loc' in col.lower() or 'country' in col.lower() or 'city' in col.lower():
            print(f"  -> Found potential location column: {col} in {sheet}")
            print(df[col].head(5))
