import pandas as pd
import json

file_path = 'DVT_final_professional_cleaned_dataset.xlsx'
xls = pd.ExcelFile(file_path)

for sheet in xls.sheet_names:
    df = pd.read_excel(file_path, sheet_name=sheet)
    if 'Location' in df.columns or 'location' in [c.lower() for c in df.columns]:
        print(f"--- Found Location in sheet: {sheet} ---")
        loc_col = [c for c in df.columns if c.lower() == 'location'][0]
        print(df[loc_col].value_counts().head(10))
    if 'Outreach' in df.columns or 'Outreach Channel' in df.columns:
        print(f"--- Found Outreach in sheet: {sheet} ---")
        out_col = 'Outreach' if 'Outreach' in df.columns else 'Outreach Channel'
        print(df[out_col].value_counts().head(10))

print("\n--- Columns in Cohort Sheet ---")
df_cohort = pd.read_excel(file_path, sheet_name='Cohort')
print(df_cohort.columns.tolist())
if 'Location' in df_cohort.columns:
    print(df_cohort['Location'].value_counts().head(10))
