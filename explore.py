import pandas as pd

file_path = 'final_professional_cleaned_dataset.xlsx'
df = pd.read_excel(file_path, sheet_name='Opportunities')

print(f"Total rows in Opportunities: {len(df)}")
print(f"Unique Opportunity IDs: {df['Opportunity ID'].nunique()}")
print(f"Unique Names: {df['Name'].nunique()}")

# Are there any other sheets that have 'application', 'signup', 'outreach', 'channel'?
xls = pd.ExcelFile(file_path)
for sheet in xls.sheet_names:
    df_temp = pd.read_excel(file_path, sheet_name=sheet)
    cols = [c.lower() for c in df_temp.columns]
    if any('channel' in c or 'outreach' in c or 'source' in c or 'application' in c for c in cols):
        print(f"Found related columns in sheet {sheet}: {df_temp.columns}")

print("\nValue counts for Category:")
print(df['Category'].value_counts(dropna=False))

print("\nTop 10 Locations:")
print(df['Location'].value_counts(dropna=False).head(10))

print("\nTop 10 Opportunity Names:")
print(df['Name'].value_counts(dropna=False).head(10))
