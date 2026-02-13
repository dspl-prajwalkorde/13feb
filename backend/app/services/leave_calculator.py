# app/services/leave_calculator.py
from datetime import timedelta

WEEKEND_DAYS = {5, 6}  # Saturday=5, Sunday=6

def calculate_leave_days(start_date, end_date):
    """
    Applies sandwich rule.
    """
    total_days = 0
    current = start_date

    while current <= end_date:
        total_days += 1
        current += timedelta(days=1)

    return total_days
