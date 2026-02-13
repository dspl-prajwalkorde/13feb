import os

class Config:
    SQLALCHEMY_DATABASE_URI = os.getenv(
        "DATABASE_URL",
        "postgresql://leave_user:leave_pass@localhost:5432/leave_mgmt"
    )
    SQLALCHEMY_TRACK_MODIFICATIONS = False
