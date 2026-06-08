from datetime import date
from database import db
from models import (
    HARDWARE_TIER,
    REQUEST_STATUS,
    USER_ROLES,
    OnboardingRequest,
    User,
    generate_job_description,
)

def seed_database():
    """Populate demo users and sample requests"""
    if User.query.first():
        return False

    hr = User(
        username="hr_user",
        email="hr@company.com",
        password="demo",
        role=USER_ROLES.HR
    )
    manager = User(
        username="manager_user",
        email="manager@company.com",
        password="demo",
        role=USER_ROLES.MANAGER,
    )
    finance = User(
        username="finance_user",
        email="finance@company.com",
        password="demo",
        role=USER_ROLES.FINANCE,
    )
    it = User(
        username="it_user",
        email="it@company.com",
        password="demo",
        role=USER_ROLES.IT,
    )
    db.session.add_all([hr, manager, finance, it])
    db.session.flush()

    samples = [
        OnboardingRequest(
            name="Alice Johnson",
            role="Software Engineer",
            start_date=date(2026, 7, 1),
            hardware_tier=HARDWARE_TIER.STANDARD,
            status=REQUEST_STATUS.PENDING_MANAGER,
            job_description=generate_job_description("Software Engineer"),
            created_by_id=hr.id,
        ),
        OnboardingRequest(
            name="Bob Smith",
            role="Product Manager",
            start_date=date(2026, 7, 15),
            hardware_tier=HARDWARE_TIER.PREMIUM,
            status=REQUEST_STATUS.PENDING_FINANCE,
            job_description=generate_job_description("Product Manager"),
            created_by_id=hr.id,
        ),
        OnboardingRequest(
            name="Carol Lee",
            role="UI/UX Designer",
            start_date=date(2026, 8, 1),
            hardware_tier=HARDWARE_TIER.STANDARD,
            status=REQUEST_STATUS.PENDING_IT,
            job_description=generate_job_description("UI/UX Designer"),
            created_by_id=hr.id,
        ),
        OnboardingRequest(
            name="Dan Brown",
            role="Data Analyst",
            start_date=date(2026, 6, 20),
            hardware_tier=HARDWARE_TIER.STANDARD,
            status=REQUEST_STATUS.NEEDS_REWORK,
            job_description=generate_job_description("Data Analyst"),
            created_by_id=hr.id,
        ),
        OnboardingRequest(
            name="Eve Davis",
            role="DevOps Engineer",
            start_date=date(2026, 5, 1),
            hardware_tier=HARDWARE_TIER.PREMIUM,
            status=REQUEST_STATUS.COMPLETED,
            job_description=generate_job_description("DevOps Engineer"),
            provisioned_email="eve.davis@company.com",
            laptop_config="MacBook Pro 14",
            created_by_id=hr.id,
        ),
        OnboardingRequest(
            name="Frank Miller",
            role="QA Engineer",
            start_date=date(2026, 9, 1),
            hardware_tier=HARDWARE_TIER.STANDARD,
            status=REQUEST_STATUS.DRAFT,
            job_description=generate_job_description("QA Engineer"),
            created_by_id=hr.id,
        ),
    ]
    db.session.add_all(samples)
    db.session.commit()
    return True
