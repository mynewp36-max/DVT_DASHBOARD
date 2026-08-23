import pandas as pd
import json
import re

file_path = 'final_professional_cleaned_dataset.xlsx'
df = pd.read_excel(file_path, sheet_name='Opportunities')

# 1. Dates: Check 'Applied Date' format
print("\n--- Dates ---")
print(df['Applied Date'].head())
print(df['Applied Date'].dtype)

# 2. Locations: Clean up
def is_valid_location(loc):
    if pd.isna(loc): return False
    loc = str(loc).strip()
    if loc.lower() == 'location' or loc == '': return False
    # Check for lorem ipsum
    lorem_words = ['lorem', 'ipsum', 'dolor', 'sit', 'amet', 'voluptatibus', 'officia', 'aliquam', 'qwerty']
    if any(w in loc.lower() for w in lorem_words): return False
    return True

valid_locations = df[df['Location'].apply(is_valid_location)]['Location']
print("\n--- Valid Locations Sample ---")
print(valid_locations.value_counts().head(15))

# 3. Categories and Names
print("\n--- Categories ---")
print(df['Category'].value_counts())

print("\n--- Opportunity Names ---")
print(df['Name'].value_counts().head(10))

# Funnel: Are there other sheets for a funnel?
# NotStartedTransaction -> DropoutTransaction -> Tracking Questions
xls = pd.ExcelFile(file_path)
print("\n--- Rows in Transaction Sheets ---")
if 'NotStartedTransaction' in xls.sheet_names:
    print("NotStarted:", len(pd.read_excel(file_path, sheet_name='NotStartedTransaction')))
if 'DropoutTransaction' in xls.sheet_names:
    print("Dropout:", len(pd.read_excel(file_path, sheet_name='DropoutTransaction')))
if 'Cohort' in xls.sheet_names:
    print("Cohort:", len(pd.read_excel(file_path, sheet_name='Cohort')))

