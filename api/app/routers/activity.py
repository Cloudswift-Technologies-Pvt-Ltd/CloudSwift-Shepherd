"""Receives activity from the Windows app. See docs/activity-contract.md.

Not built yet. Register the router in main.py when its first endpoint is ready.
"""

from fastapi import APIRouter

router = APIRouter(prefix="/v1/activity", tags=["activity"])
