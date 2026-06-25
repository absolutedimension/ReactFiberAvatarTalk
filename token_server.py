
import os
from flask import Flask, jsonify
from flask_cors import CORS
from livekit import api
from dotenv import load_dotenv
import datetime

load_dotenv()

app = Flask(__name__)
CORS(app)

LIVEKIT_API_KEY = os.getenv("LIVEKIT_API_KEY")
LIVEKIT_API_SECRET = os.getenv("LIVEKIT_API_SECRET")

@app.route('/token')
def get_token():
    try:
        if not LIVEKIT_API_KEY or not LIVEKIT_API_SECRET:
            return jsonify({"error": "API Key/Secret missing"}), 500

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
            .with_ttl(datetime.timedelta(hours=24)) \
            .to_jwt()

        return jsonify({"token": token})
    except Exception as e:
        return jsonify({"error": str(e)}), 500

if __name__ == '__main__':
    print("Starting Token Server on port 8081...")
    app.run(port=8081)
