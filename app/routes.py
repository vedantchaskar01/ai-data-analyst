import io
import re
from decimal import Decimal
import pandas as pd
from fastapi import APIRouter, File, Form, HTTPException, UploadFile
from pydantic import BaseModel

from app.config import DB_HOST, DB_NAME, DB_PORT
from app.db import (
    execute_safe_query,
    extract_schema,
    get_last_db_error,
    import_dataframe_to_db,
)
from app.llm import ask_database

router = APIRouter(prefix="/api")


class QueryRequest(BaseModel):
    query: str


def _get_database_info() -> dict:
    info = {"tables": {}, "total_records": 0}
    try:
        rows = execute_safe_query(
            "SELECT relname AS table_name, n_live_tup AS row_count "
            "FROM pg_stat_user_tables ORDER BY relname;"
        )
        if rows:
            for r in rows:
                t_name = r["table_name"]
                t_count = int(r.get("row_count", 0))
                info["tables"][t_name] = t_count
                info["total_records"] += t_count
    except Exception as e:
        print(f"Error getting db info: {e}")
    return info


def _convert_decimals(obj):
    if isinstance(obj, list):
        return [_convert_decimals(item) for item in obj]
    if isinstance(obj, dict):
        return {k: float(v) if isinstance(v, Decimal) else v for k, v in obj.items()}
    return obj


@router.get("/db-info")
def get_db_info():
    """Return database metadata, table row counts, schema, and any connection error."""
    db_info = _get_database_info()
    schema = extract_schema()

    return {
        "db_name": DB_NAME,
        "db_host": DB_HOST,
        "db_port": DB_PORT,
        "db_info": db_info,
        "schema": schema,
        "db_error": get_last_db_error(),
    }


@router.post("/import")
async def import_csv(file: UploadFile = File(...), table_name: str = Form(...)):
    """Upload a CSV file and load it into a PostgreSQL table."""
    try:
        contents = await file.read()
        df = pd.read_csv(io.BytesIO(contents), encoding="latin1")
        safe_table_name = re.sub(r"[^a-zA-Z0-9_]", "_", table_name.lower())
        rows_loaded = import_dataframe_to_db(df, safe_table_name)
        extract_schema(force_refresh=True)
        return {
            "success": True,
            "message": f"Imported {rows_loaded:,} rows into '{safe_table_name}'",
            "rows_loaded": rows_loaded,
            "table_name": safe_table_name,
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/query")
def run_query(req: QueryRequest):
    """Execute a natural-language question against the connected database."""
    if not req.query.strip():
        raise HTTPException(status_code=400, detail="Query cannot be empty")

    query_res = ask_database(req.query.strip())
    if query_res:
        query_res["data"] = _convert_decimals(query_res.get("data", []))
        return query_res

    db_error = get_last_db_error()
    if db_error:
        raise HTTPException(status_code=500, detail=f"Database connection failed: {db_error}")
    raise HTTPException(
        status_code=500,
        detail="No tables found in database schema. Please upload a CSV or load data first.",
    )
