from database import db
from datetime import datetime
import json
from pathlib import Path

with open(Path(__file__).parent / 'job_descriptions.json', encoding='utf-8') as f:
    JOB_DESCRIPTIONS = json.load(f)


def generate_job_description(role):
    """Build Fișa de post from role template and hire name."""
    template = JOB_DESCRIPTIONS.get(role)
    if not template:
        return None
    return template

class USER_ROLES:
    HR = 'HR'
    MANAGER = 'MANAGER'
    FINANCE = 'FINANCE'
    IT = 'IT'

class REQUEST_STATUS:
    DRAFT = 'DRAFT'
    PENDING_MANAGER = 'PENDING_MANAGER'
    PENDING_FINANCE = 'PENDING_FINANCE'
    PENDING_IT = 'PENDING_IT'
    NEEDS_REWORK = 'NEEDS_REWORK'
    COMPLETED = 'COMPLETED'

class HARDWARE_TIER:
    STANDARD = 'STANDARD'
    PREMIUM = 'PREMIUM'
    
class REQUEST_ACTION:
    SUBMITTED = 'SUBMITTED'
    APPROVED = 'APPROVED'
    REJECTED = 'REJECTED'

class User(db.Model):
    """Staff who operates on requests"""
    __tablename__ = 'users'

    id = db.Column(db.Integer, primary_key=True, index=True)
    username = db.Column(db.String(80), unique=True, nullable=False)
    email = db.Column(db.String(120), unique=True, nullable=False)
    password = db.Column(db.String(120), nullable=False)
    role = db.Column(db.String(20), nullable=False, default=USER_ROLES.HR)

    requests = db.relationship('OnboardingRequest', back_populates='created_by', foreign_keys='OnboardingRequest.created_by_id')
    reviews = db.relationship('History', back_populates='reviewer')

    def __repr__(self):
        return f"<User {self.username}>"
    
    def to_dict(self):
        return {
            'id': self.id,
            'username': self.username,
            'email': self.email,
            'role': self.role
        }

class OnboardingRequest(db.Model):
    """Requests that are active/in process"""
    __tablename__ = 'onboarding_requests'

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(50), nullable=False)
    role = db.Column(db.String(50), nullable=False)
    start_date = db.Column(db.Date, nullable=False)
    hardware_tier = db.Column(db.String(10), nullable=False, default=HARDWARE_TIER.STANDARD)
    status = db.Column(db.String(50), nullable=False, default=REQUEST_STATUS.DRAFT)
    job_description = db.Column(db.Text, nullable=False)
    provisioned_email = db.Column(db.String(120), nullable=True)
    laptop_config = db.Column(db.Text)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    created_by_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=True)

    created_by = db.relationship('User', back_populates='requests', foreign_keys=[created_by_id])
    history = db.relationship(
        'History',
        back_populates='request',
        order_by='History.timestamp',
    )

    def to_dict(self, include_history=True):
        data = {
            "id": self.id,
            "name": self.name,
            "role": self.role,
            "start_date": self.start_date.isoformat() if self.start_date else None,
            "hardware_tier": self.hardware_tier,
            "status": self.status,
            "job_description": self.job_description,
            "provisioned_email": self.provisioned_email,
            "laptop_config": self.laptop_config,
            "created_at": self.created_at.isoformat() if self.created_at else None,
            "updated_at": self.updated_at.isoformat() if self.updated_at else None,
            "created_by_id": self.created_by_id,
        }
        if include_history:
            data["history"] = [h.to_dict() for h in self.history]
        return data

class History(db.Model):
    """History that contains past requests"""
    __tablename__ = 'history'

    id = db.Column(db.Integer, primary_key=True)
    request_id = db.Column(db.Integer, db.ForeignKey('onboarding_requests.id'), nullable=False)
    reviewer_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    action = db.Column(db.String(20), nullable=False)
    comment = db.Column(db.Text, nullable=True)
    timestamp = db.Column(db.DateTime, nullable=False, default=datetime.utcnow)

    request = db.relationship('OnboardingRequest', back_populates='history')
    reviewer = db.relationship('User', back_populates='reviews')

    def to_dict(self):
        return {
            'id': self.id,
            'action': self.action,
            'comment': self.comment,
            'timestamp': self.timestamp.isoformat() if self.timestamp else None,
            'reviewer': self.reviewer.username if self.reviewer else None
        }