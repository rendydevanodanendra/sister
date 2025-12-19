from fastapi import APIRouter, Depends
import database, security

router = APIRouter(tags=["Reports"])

@router.get("/reports")
def get_reports(user: dict = Depends(security.admin_only)):
    conn = database.get_db()
    cursor = conn.cursor(dictionary=True)
    cursor.execute("""
        SELECT report_date, total_omset, total_trx, DATE_FORMAT(last_updated, '%Y-%m-%d %H:%i:%s') as last_updated 
        FROM mv_daily_sales 
        ORDER BY report_date DESC
    """)
    results = cursor.fetchall()
    conn.close()
    return results

@router.post("/refresh-mv")
def refresh_mv(user: dict = Depends(security.admin_only)):
    conn = database.get_db()
    cursor = conn.cursor()
    try:
        cursor.callproc("RefreshMV")
        conn.commit()
        return {"status": "Updated"}
    except Exception as e:
        return {"error": str(e)}
    finally:
        conn.close()