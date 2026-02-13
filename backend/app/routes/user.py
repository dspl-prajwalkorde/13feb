from flask import Blueprint, jsonify
from flask_jwt_extended import jwt_required, get_jwt

user_bp = Blueprint("user", __name__, url_prefix="/users")

@user_bp.route("/profile")
@jwt_required()
def profile():
    claims = get_jwt()
    return jsonify({
        "message": "Access granted",
        "roles": claims["roles"]
    })
