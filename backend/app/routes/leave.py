from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from datetime import datetime
from uuid import UUID
from app.services.leave_service import LeaveService
from app.models.ledger import LeaveLedger
from app.models.leave_request import LeaveRequest
from app.utils.permissions import role_required
from app.extensions import db

leave_bp = Blueprint("leave", __name__, url_prefix="/leaves")


# ---------------- EMPLOYEE ----------------
@leave_bp.route("/types", methods=["GET"])
@jwt_required()
def get_leave_types():
    from app.models.leave import LeaveType
    leave_types = LeaveType.query.all()
    
    return jsonify([
        {
            "id": str(lt.id),
            "name": lt.name
        }
        for lt in leave_types
    ]), 200


@leave_bp.route("/apply", methods=["POST"])
@jwt_required()
@role_required("EMPLOYEE")
def apply_leave():
    data = request.get_json()

    data["start_date"] = datetime.strptime(
        data["start_date"], "%Y-%m-%d"
    ).date()

    data["end_date"] = datetime.strptime(
        data["end_date"], "%Y-%m-%d"
    ).date()

    try:
        leave, total_days = LeaveService.apply_leave(
            get_jwt_identity(), data
        )
    except ValueError as e:
        return jsonify({"message": str(e)}), 400

    return jsonify({
    "message": "Leave applied successfully",
    "leave_id": str(leave.id),
    "total_days": total_days,
    "status": leave.status
    }), 201

@leave_bp.route("/my", methods=["GET"])
@jwt_required()
@role_required("EMPLOYEE")
def my_leaves():
    identity = get_jwt_identity()
    user_id = identity if isinstance(identity, UUID) else UUID(identity)
    leaves = LeaveService.get_user_leaves(user_id)

    return jsonify([
        {
            "leave_id": str(l.id),
            "leave_type": l.leave_type.name,
            "status": l.status,
            "start_date": l.start_date.isoformat(),
            "end_date": l.end_date.isoformat(),
            "total_days": l.total_days,
            "reason": l.reason,
            "rejection_reason": l.rejection_reason,
            "applied_at": l.applied_at.isoformat() if l.applied_at else None,
            "processed_at": l.processed_at.isoformat() if l.processed_at else None
        }
        for l in leaves
    ]), 200

@leave_bp.route("/mybalance", methods=["GET"])
@jwt_required()
@role_required("EMPLOYEE")
def my_balance():
    identity = get_jwt_identity()
    user_id = identity if isinstance(identity, UUID) else UUID(identity)

    current_year = datetime.utcnow().year

    # Filter by current year (VERY IMPORTANT)
    ledgers = LeaveLedger.query.filter_by(
        user_id=user_id,
        year=current_year
    ).all()

    result = []

    for ledger in ledgers:
        result.append({
            "leave_type_id": str(ledger.leave_type.id),
            "leave_type": ledger.leave_type.name,
            "total_quota": ledger.total_quota,
            "used_days": ledger.used_days,
            "remaining_days": ledger.remaining_days
        })

    return jsonify(result), 200


# ---------------- HR ----------------

@leave_bp.route("/employees", methods=["GET"])
@jwt_required()
@role_required("HR")
def get_employees():
    from app.models.user import User
    current_year = datetime.utcnow().year
    
    employees = User.query.all()
    
    result = []
    for emp in employees:
        if not emp.is_employee:
            continue
            
        ledgers = LeaveLedger.query.filter_by(
            user_id=emp.id,
            year=current_year
        ).all()
        
        result.append({
            "user_id": str(emp.id),
            "full_name": emp.full_name,
            "email": emp.email,
            "leave_balances": [
                {
                    "leave_type_id": str(l.leave_type.id),
                    "leave_type": l.leave_type.name,
                    "total_quota": l.total_quota,
                    "used_days": l.used_days,
                    "remaining_days": l.remaining_days
                }
                for l in ledgers
            ]
        })
    
    return jsonify(result), 200


@leave_bp.route("/all", methods=["GET"])
@jwt_required()
@role_required("HR")
def all_leaves():
    leaves = LeaveRequest.query.order_by(LeaveRequest.applied_at.desc()).all()
    
    return jsonify([
        {
            "leave_id": str(l.id),
            "employee_name": l.user.full_name,
            "employee_email": l.user.email,
            "leave_type": l.leave_type.name,
            "start_date": l.start_date.isoformat(),
            "end_date": l.end_date.isoformat(),
            "total_days": l.total_days,
            "status": l.status,
            "reason": l.reason,
            "rejection_reason": l.rejection_reason,
            "applied_at": l.applied_at.isoformat() if l.applied_at else None,
            "processed_at": l.processed_at.isoformat() if l.processed_at else None
        }
        for l in leaves
    ]), 200


@leave_bp.route("/pending", methods=["GET"])
@jwt_required()
@role_required("HR")
def pending_leaves():
    leaves = LeaveService.get_pending_leaves()

    return jsonify([
        {
            "leave_id": str(l.id),
            "employee_name": l.user.full_name,
            "employee_id": str(l.user.id),
            "leave_type": l.leave_type.name,
            "leave_type_id": str(l.leave_type.id),
            "start_date": l.start_date.isoformat(),
            "end_date": l.end_date.isoformat(),
            "total_days": l.total_days,
            "reason": l.reason
        }
        for l in leaves
    ])

@leave_bp.route("/update-quota", methods=["POST"])
@jwt_required()
@role_required("HR")
def update_quota():
    data = request.get_json()

    user_id = UUID(data.get("user_id"))
    leave_type_id = UUID(data.get("leave_type_id"))
    new_quota = int(data.get("new_quota"))

    current_year = datetime.utcnow().year

    ledger = LeaveLedger.query.filter_by(
        user_id=user_id,
        leave_type_id=leave_type_id,
        year=current_year
    ).first()

    if not ledger:
        return jsonify({"message": "Leave ledger not found"}), 404

    if new_quota < ledger.used_days:
        return jsonify({
            "message": "New quota cannot be less than already used days"
        }), 400

    ledger.total_quota = new_quota
    db.session.commit()

    return jsonify({
        "message": "Quota updated successfully",
        "total_quota": ledger.total_quota,
        "remaining_days": ledger.remaining_days
    }), 200


@leave_bp.route("/adjust-quota", methods=["POST"])
@jwt_required()
@role_required("HR")
def adjust_quota():
    data = request.get_json()

    user_id = UUID(data.get("user_id"))
    leave_type_id = UUID(data.get("leave_type_id"))
    adjustment = int(data.get("adjustment"))

    current_year = datetime.utcnow().year

    ledger = LeaveLedger.query.filter_by(
        user_id=user_id,
        leave_type_id=leave_type_id,
        year=current_year
    ).first()

    if not ledger:
        return jsonify({"message": "Leave ledger not found"}), 404

    new_quota = ledger.total_quota + adjustment

    if new_quota < ledger.used_days:
        return jsonify({
            "message": f"Cannot adjust quota. New quota ({new_quota}) would be less than already used days ({ledger.used_days})"
        }), 400

    if new_quota < 0:
        return jsonify({"message": "Quota cannot be negative"}), 400

    ledger.total_quota = new_quota
    db.session.commit()

    return jsonify({
        "message": f"Quota adjusted successfully by {adjustment:+d} days",
        "total_quota": ledger.total_quota,
        "remaining_days": ledger.remaining_days
    }), 200



@leave_bp.route("/<uuid:leave_id>/approve", methods=["POST"])
@jwt_required()
@role_required("HR")
def approve_leave(leave_id):
    try:
        leave = LeaveService.approve_leave(leave_id)
        return jsonify({
            "message": "Leave approved",
            "leave_id": str(leave.id),
            "status": leave.status
        }), 200
    
    except ValueError as e:
        return jsonify({"error": str(e)}), 400


@leave_bp.route("/<uuid:leave_id>/reject", methods=["POST"])
@jwt_required()
@role_required("HR")
def reject_leave(leave_id):
    data = request.get_json() or {}
    rejection_reason = data.get("rejection_reason")
    
    leave = LeaveService.reject_leave(leave_id, rejection_reason)

    return jsonify({
        "message": "Leave rejected",
        "leave_id": str(leave.id),
        "status": leave.status
    }), 200

