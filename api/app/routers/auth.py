"""Login, sessions, first password change and the second factor for admins.

Not built yet. Register the router in main.py when its first endpoint is ready.
"""

from fastapi import APIRouter

router = APIRouter(prefix="/v1/auth", tags=["auth"])
