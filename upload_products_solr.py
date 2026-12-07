import csv
import time
from datetime import datetime

import requests

SOLR = "http://localhost:8983/solr/retail"
CSV_FILE = r"C:\Users\352043\Desktop\New folder\data.csv"  # change to your file path
BATCH_SIZE = 5000


def setup_schema():
    print("1) Setting up schema...")

    # Stop Solr from guessing field types; we define every field ourselves.
    requests.post(f"{SOLR}/config", json={
        "set-user-property": {"update.autoCreateFields": "false"}
    }).raise_for_status()

    commands = {
        "add-field-type": {
            "name": "text_retail",
            "class": "solr.TextField",
            "positionIncrementGap": "100",
            "indexAnalyzer": {
                "tokenizer": {"class": "solr.StandardTokenizerFactory"},
                "filters": [{"class": "solr.LowerCaseFilterFactory"}],
            },
            "queryAnalyzer": {
                "tokenizer": {"class": "solr.StandardTokenizerFactory"},
                "filters": [
                    {"class": "solr.LowerCaseFilterFactory"},
                    {"class": "solr.ManagedSynonymGraphFilterFactory", "managed": "retail"},
                ],
            },
        },
        "add-field": [
            {"name": "InvoiceNo",   "type": "string",      "stored": True},
            {"name": "StockCode",   "type": "string",      "stored": True},
            {"name": "Description", "type": "text_retail", "stored": True},
            {"name": "Quantity",    "type": "pint",        "stored": True},
            {"name": "InvoiceDate", "type": "pdate",       "stored": True},
            {"name": "UnitPrice",   "type": "pdouble",     "stored": True},
            {"name": "CustomerID",  "type": "string",      "stored": True},
            {"name": "Country",     "type": "string",      "stored": True},
            {"name": "TotalPrice",  "type": "pdouble",     "stored": True},
            {"name": "IsCancelled", "type": "boolean",     "stored": True},
        ],
    }
    r = requests.post(f"{SOLR}/schema", json=commands)
    if r.status_code != 200:
        print("   Schema response (ok to ignore 'already exists' on re-runs):", r.text[:300])
    else:
        print("   Schema created.")


def clean_row(row_number, row):
    """Our mini 'index pipeline': clean and enrich each row before indexing."""
    invoice = row["InvoiceNo"].strip()
    quantity = int(row["Quantity"])
    price = float(row["UnitPrice"])

    doc = {
        "id": str(row_number),
        "InvoiceNo": invoice,
        "StockCode": row["StockCode"].strip(),
        "Description": row["Description"].strip(),
        "Quantity": quantity,
        "UnitPrice": price,
        "Country": row["Country"].strip(),
        "InvoiceDate": datetime.strptime(row["InvoiceDate"].strip(), "%m/%d/%Y %H:%M")
                               .strftime("%Y-%m-%dT%H:%M:%SZ"),
        "TotalPrice": round(quantity * price, 2),
        "IsCancelled": invoice.upper().startswith("C"),
    }
    customer = row["CustomerID"].strip()
    if customer:
        doc["CustomerID"] = customer.split(".")[0]   # "17850.0" -> "17850"
    return doc


def send(batch):
    r = requests.post(f"{SOLR}/update", json=batch)
    if r.status_code != 200:
        print("   ERROR from Solr:", r.text[:500])
        r.raise_for_status()


def upload():
    print("2) Uploading data...")
    start = time.time()
    batch, total, skipped = [], 0, 0

    # The original dataset is Latin-1 encoded; utf-8 would fail on some characters.
    with open(CSV_FILE, encoding="latin-1", newline="") as f:
        for i, row in enumerate(csv.DictReader(f), start=1):
            try:
                batch.append(clean_row(i, row))
            except (ValueError, KeyError) as e:
                skipped += 1
                if skipped <= 5:
                    print(f"   Skipping row {i}: {e}")
                continue

            if len(batch) >= BATCH_SIZE:
                send(batch)
                total += len(batch)
                batch = []
                print(f"   {total:,} rows sent...")

    if batch:
        send(batch)
        total += len(batch)

    requests.get(f"{SOLR}/update", params={"commit": "true"}).raise_for_status()
    print(f"   Done: {total:,} rows indexed, {skipped} skipped, in {time.time() - start:.0f}s")


def verify():
    r = requests.get(f"{SOLR}/select", params={"q": "*:*", "rows": 0}).json()
    print(f"3) Solr now has {r['response']['numFound']:,} documents.")


if __name__ == "__main__":
    setup_schema()
    upload()
    verify()