"""Public, aggregated customer information; no customer or order identifiers."""
from collections import Counter, defaultdict
from contextlib import closing
from datetime import datetime, timedelta, timezone
import json

from fastapi import APIRouter, Response

from app.core.akses_transaksi import connect
from app.database.storage import has_table
from .feedback import prepare as prepare_feedback

router = APIRouter(prefix="/api/v1", tags=["Informasi pelanggan"])
JAKARTA = timezone(timedelta(hours=7))


@router.get("/informasi-pelanggan")
def customer_information(response: Response):
    response.headers["Cache-Control"] = "no-store"
    now = datetime.now(JAKARTA)
    months = []
    for offset in range(11, -1, -1):
        year = now.year
        month = now.month - offset
        while month < 1:
            year -= 1
            month += 12
        months.append(f"{year:04d}-{month:02d}")
    monthly = defaultdict(lambda: {"orders": 0, "bibit": 0, "sales": 0})
    annual = defaultdict(lambda: {"bibit": 0, "sales": 0})
    statuses = Counter()
    categories = Counter()
    ratings = Counter()
    reviews = []
    with closing(connect()) as db:
        if has_table(db, "pesanan"):
            for row in db.execute("SELECT data,dibuat FROM pesanan"):
                data = json.loads(row[0])
                if data.get("status") == "dibatalkan":
                    continue
                created = row[1][:7]
                statuses[data.get("status", "tidak_diketahui")] += 1
                if created in months:
                    monthly[created]["orders"] += 1
                if data.get("status") != "selesai":
                    continue
                for item in data.get("items", []):
                    category = item.get("kategori", "")
                    quantity = int(item.get("qty", 0))
                    value = quantity * int(item.get("harga", 0))
                    categories[category] += value
                    annual[created[:4]]["sales"] += value
                    if created in months:
                        monthly[created]["sales"] += value
                    if category.lower() == "bibit":
                        annual[created[:4]]["bibit"] += quantity
                        if created in months:
                            monthly[created]["bibit"] += quantity
        prepare_feedback(db)
        published = db.execute("SELECT published FROM website_content WHERE id=1").fetchone() if has_table(db, "website_content") else None
        content = json.loads(published[0]) if published and published[0] else None
        review_ids = content.get("reviews", []) if content else []
        if review_ids:
            placeholders = ",".join("?" for _ in review_ids)
            for row in db.execute(f"""SELECT name,comment,rating FROM customer_feedback
                WHERE status='Ditinjau' AND publish_consent=TRUE AND id IN ({placeholders}) ORDER BY id DESC""", review_ids):
                ratings[int(row[2])] += 1
                if len(reviews) < 3:
                    reviews.append({"name": row[0], "comment": row[1], "rating": row[2]})
    return {
        "period": {"from": months[0], "to": months[-1]},
        "months": [{"month": month, **monthly[month]} for month in months],
        "years": [{"year": year, **annual[year]} for year in sorted(annual)],
        "statuses": dict(statuses),
        "categories": dict(categories),
        "ratings": {str(star): ratings[star] for star in range(1, 6)},
        "reviewCount": sum(ratings.values()),
        "averageRating": round(sum(star * count for star, count in ratings.items()) / sum(ratings.values()), 1) if ratings else None,
        "reviews": reviews,
    }
