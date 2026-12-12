
from flask import Flask, jsonify
from flask_cors import CORS

from database import init_db

app = Flask(__name__)

# Allow frontend and backend communication
CORS(app)

from routes import food_bp

app.register_blueprint(food_bp)

# Initialize SQLite database
init_db()


@app.route("/")
def home():
    return jsonify({
        "message": "Welcome to FreshWise!",
        "status": "Backend is running successfully"
    })


if __name__ == "__main__":
    app.run(debug=True)
