import pandas as pd
import json

file_path = 'DVT_final_professional_cleaned_dataset.xlsx'
df = pd.read_excel(file_path, sheet_name='Opportunities')

# Clean and extract relevant row-level data for client-side cross-filtering
# Columns: 'Oppournity Name', 'Oppournity Category', 'Outreach', 'Applied Date', 'Work From Home'

records = []
for index, row in df.iterrows():
    # Handle dates
    date_val = None
    if pd.notna(row.get('Applied Date')):
        try:
            date_val = row['Applied Date'].strftime('%Y-%m-%d')
        except:
            date_val = str(row['Applied Date'])
    
    records.append({
        "id": str(row.get('Opportunity ID', index)),
        "opportunity": str(row.get('Oppournity Name', 'Unknown')),
        "category": str(row.get('Oppournity Category', 'Unknown')),
        "outreach": str(row.get('Outreach', 'Unknown')),
        "location": "Remote" if row.get('Work From Home') == True else "On-Site",
        "date": date_val,
        "scholarship": float(row.get('Microscholarship', 0)) if pd.notna(row.get('Microscholarship')) else 0
    })

output = {
    "records": records
}

with open('dashboard/src/data.json', 'w') as f:
    json.dump(output, f)

print(f"Exported {len(records)} records to dashboard/src/data.json")
