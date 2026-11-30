from fastapi import APIRouter, Depends , Request
from fastapi.responses import JSONResponse
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.services.ids_services import record_ids_event

router = APIRouter(tags=["Honeypot"])
HONEYPOT_PATHS=[
    "/admin",
    "/wp-admin",
    "/phpmyadmin",
    "/.env"
]

@router.api_route(
    "/admin",
    methods=["GET", "POST"],
    include_in_schema= False
)

@router.api_route(
    "/wp-admin",
    methods=["GET", "POSt"],
    include_in_schema=False
)

@router.api_route(
    "/phpmyadmin",
    methods=["GET", "POST"],
    include_in_schema=False
)

@router.api_route(
    "/.env",
    methods=["GET", "POST"],
    include_in_schema= False,
)

def honey_probe(
    request: Request,
    db: Session = Depends(get_db),
):
    record_ids_event(
        db,
        event_type="honeypot_hit",
        severity="high",
        source_ip=request.client.host if request.client else None,
        path=request.url.path,
        method=request.method,
        details="Request reached a decoy honeypot path",
    )

    return JSONResponse(
        status_code=404,
        content={
            "detail":"Not found"
        }
    )