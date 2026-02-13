from app import create_app, db
from app.models.user import User
from app.models.ledger import LeaveLedger
from app.models.leave import LeaveType
from datetime import datetime

app = create_app()

with app.app_context():
    emp3 = User.query.filter_by(email="emp3@nexus.com").first()
    
    if not emp3:
        print("❌ emp3 not found")
        exit(1)
    
    current_year = datetime.utcnow().year
    
    # Check if ledger already exists
    existing = LeaveLedger.query.filter_by(user_id=emp3.id, year=current_year).first()
    if existing:
        print("⚠️  Ledger entries already exist for emp3")
        exit(0)
    
    leave_types = LeaveType.query.all()
    leave_quotas = {
        "Planned Leave": 18,
        "Emergency Leave": 5
    }
    
    for leave_type in leave_types:
        quota = leave_quotas.get(leave_type.name, 15)
        ledger = LeaveLedger(
            user_id=emp3.id,
            leave_type_id=leave_type.id,
            year=current_year,
            total_quota=quota,
            used_days=0
        )
        db.session.add(ledger)
    
    db.session.commit()
    print("✅ Leave balances added for emp3")
