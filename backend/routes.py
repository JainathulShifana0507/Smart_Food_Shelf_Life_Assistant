
from flask import Blueprint, request, jsonify

from database import get_db_connection

food_bp = Blueprint("food", __name__)


# ==========================================
# 1. ADD FOOD
# ==========================================

@food_bp.route("/api/foods", methods=["POST"])
def add_food():

    data = request.get_json()

    required_fields = [
        "food_name",
        "category",
        "purchase_date",
        "expiry_date",
        "storage_type"
    ]

    if not data or any(not data.get(field) for field in required_fields):
        return jsonify({
            "error": "Please provide all required food details."
        }), 400

    connection = get_db_connection()

    cursor = connection.execute("""
        INSERT INTO foods (
            food_name, category, purchase_date, expiry_date,
            storage_type, temperature, humidity, packaging,
            remaining_days, freshness_status, recommendation
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    """, (
        data["food_name"],
        data["category"],
        data["purchase_date"],
        data["expiry_date"],
        data["storage_type"],
        data.get("temperature"),
        data.get("humidity"),
        data.get("packaging"),
        data.get("remaining_days"),
        data.get("freshness_status"),
        data.get("recommendation")
    ))

    connection.commit()
    food_id = cursor.lastrowid
    connection.close()

    return jsonify({
        "message": "Food saved successfully!",
        "food_id": food_id
    }), 201


# ==========================================
# 2. GET ALL FOOD ITEMS
# ==========================================

@food_bp.route("/api/foods", methods=["GET"])
def get_foods():

    connection = get_db_connection()

    foods = connection.execute(
        "SELECT * FROM foods ORDER BY id DESC"
    ).fetchall()

    connection.close()

    return jsonify([dict(food) for food in foods])


# ==========================================
# 3. UPDATE FOOD
# ==========================================

@food_bp.route("/api/foods/<int:food_id>", methods=["PUT"])
def update_food(food_id):

    data = request.get_json()

    if not data:
        return jsonify({"error": "No update details provided."}), 400

    connection = get_db_connection()

    existing_food = connection.execute(
        "SELECT id FROM foods WHERE id = ?",
        (food_id,)
    ).fetchone()

    if not existing_food:
        connection.close()
        return jsonify({"error": "Food item not found."}), 404

    allowed_fields = [
        "food_name",
        "category",
        "purchase_date",
        "expiry_date",
        "storage_type",
        "temperature",
        "humidity",
        "packaging",
        "remaining_days",
        "freshness_status",
        "recommendation"
    ]

    updates = {
        field: data[field]
        for field in allowed_fields
        if field in data
    }

    if not updates:
        connection.close()
        return jsonify({"error": "No valid fields to update."}), 400

    set_clause = ", ".join(
        f"{field} = ?" for field in updates
    )

    values = list(updates.values())
    values.append(food_id)

    connection.execute(
        f"UPDATE foods SET {set_clause} WHERE id = ?",
        values
    )

    connection.commit()
    connection.close()

    return jsonify({
        "message": "Food updated successfully!"
    }), 200


# ==========================================
# 4. DELETE FOOD
# ==========================================

@food_bp.route("/api/foods/<int:food_id>", methods=["DELETE"])
def delete_food(food_id):

    connection = get_db_connection()

    cursor = connection.execute(
        "DELETE FROM foods WHERE id = ?",
        (food_id,)
    )

    connection.commit()
    deleted = cursor.rowcount
    connection.close()

    if deleted == 0:
        return jsonify({"error": "Food item not found."}), 404

    return jsonify({
        "message": "Food deleted successfully!"
    }), 200
