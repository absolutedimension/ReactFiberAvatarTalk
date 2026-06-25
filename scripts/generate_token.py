
import os
import sys
from dotenv import load_dotenv
from livekit import api

load_dotenv()

LIVEKIT_API_KEY = os.getenv("LIVEKIT_API_KEY")
LIVEKIT_API_SECRET = os.getenv("LIVEKIT_API_SECRET")

if not LIVEKIT_API_KEY or not LIVEKIT_API_SECRET:
    print("Error: LiveKit API credentials not found in .env")
    sys.exit(1)

token = api.AccessToken(LIVEKIT_API_KEY, LIVEKIT_API_SECRET) \
    .with_identity("human-user") \
    .with_name("Human User") \
    .with_grants(api.VideoGrants(
        room_join=True,
        room="my-room",
        can_publish=True,
        can_subscribe=True,
        can_publish_data=True
    )) \
    .to_jwt()

print(token)
