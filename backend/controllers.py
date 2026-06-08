from models import (
    REQUEST_STATUS,
    USER_ROLES,
    HARDWARE_TIER,
    REQUEST_ACTION,
    OnboardingRequest,
    History,
    User,
    generate_job_description,
)
from database import db
from flask import jsonify
from datetime import date
from seed import seed_database

def create_request(user_id, name, role, start_date, hardware_tier):
    """Function that creates a request draft - for HR users only"""
    try:
        user = User.query.get(user_id)
        if not user:
            return jsonify({'message':'User not found'}), 404
        
        if user.role != USER_ROLES.HR:
            return jsonify({'message': "User is not authorized to create requests"}), 403

        if not name or not role or not start_date or not hardware_tier:
            return jsonify({
                'message': 'name, role, start_date, and hardware_tier are required'
            }), 400

        if hardware_tier not in (HARDWARE_TIER.STANDARD, HARDWARE_TIER.PREMIUM):
            return jsonify({'message': 'Invalid hardware_tier'}), 400

        job_description = generate_job_description(role)
        if not job_description:
            return jsonify({'message': f'No job description template for role: {role}'}), 400
        
        if isinstance(start_date, str):
            start_date = date.fromisoformat(start_date)
        
        request = OnboardingRequest(
            name=name,
            role=role,
            start_date=start_date,
            hardware_tier=hardware_tier,
            job_description=job_description,
            created_by_id=user_id,
            status=REQUEST_STATUS.DRAFT
        )

        db.session.add(request)
        db.session.commit()

        return jsonify({
            'message':'Request created successfully',
            'request': request.to_dict()
        }), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({"Error occurred": str(e)}), 500

def update_request(user_id, request_id, data):
    """Function that updates an existing request draft"""
    try:
        user = User.query.get(user_id)
        if not user:
            return jsonify({'message':'User not found'}), 404
        
        if user.role != USER_ROLES.HR:
            return jsonify({'message': "User is not authorized to modify requests"}), 403
        
        request = OnboardingRequest.query.get(request_id)
        if not request:
            return jsonify({'message':'Request not found'}), 404
        
        if request.status not in (REQUEST_STATUS.DRAFT, REQUEST_STATUS.NEEDS_REWORK):
            return jsonify({'message':'Request cannot be updated at this stage'}), 400

        if 'name' in data:
            request.name = data['name']
        if 'role' in data:
            request.role = data['role']
            job_description = generate_job_description(data['role'])
            if not job_description:
                return jsonify({'message': f'No job description template for role: {data["role"]}'}), 400
            request.job_description = job_description
        if 'name' in data and 'role' not in data:
            job_description = generate_job_description(request.role)
            if job_description:
                request.job_description = job_description
        if 'start_date' in data:
            if isinstance(data['start_date'], str):
                request.start_date = date.fromisoformat(data['start_date'])
            else:
                request.start_date = data['start_date']

        if 'hardware_tier' in data:
            request.hardware_tier = data['hardware_tier']
        # if 'job_description' in data:
        #     request.job_description = data['job_description']
        db.session.commit()

        return jsonify({
            'message': 'Request updated',
            'request': request.to_dict()
        }), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({"Error occurred": str(e)}), 500

def submit_request(user_id, request_id):
    """Function that submits a request into revision"""
    try:
        user = User.query.get(user_id)
        if not user:
            return jsonify({'message':'User not found'}), 404
        
        if user.role != USER_ROLES.HR:
            return jsonify({'message': "User is not authorized to submit requests"}), 403
        
        request = OnboardingRequest.query.get(request_id)
        if not request:
            return jsonify({'message':'Request not found'}), 404
        
        if request.status not in (REQUEST_STATUS.DRAFT, REQUEST_STATUS.NEEDS_REWORK):
            return jsonify({'message':'Request cannot be submitted at this stage'}), 400
        
        request.status = REQUEST_STATUS.PENDING_MANAGER

        log_request(
            request_id,
            user_id,
            REQUEST_ACTION.SUBMITTED
        )
        db.session.commit()

        return jsonify({
            'message':'Request submitted successfully',
            'request': request.to_dict()
        }), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({"Error occurred": str(e)}), 500

def approve_request(user_id, request_id, data=None):
    """Function that contains the approval logic of a request"""
    try:
        user = User.query.get(user_id)
        if not user:
            return jsonify({'message':'User not found'}), 404
        
        if user.role == USER_ROLES.HR:
            return jsonify({'message': "User is not authorized to approve requests"}), 403
        
        request = OnboardingRequest.query.get(request_id)
        if not request:
            return jsonify({'message':'Request not found'}), 404
            
        if request.status == REQUEST_STATUS.PENDING_MANAGER and user.role == USER_ROLES.MANAGER:
            if request.hardware_tier == HARDWARE_TIER.PREMIUM:
                request.status = REQUEST_STATUS.PENDING_FINANCE
            else:
                request.status = REQUEST_STATUS.PENDING_IT
        
        elif request.status == REQUEST_STATUS.PENDING_FINANCE and user.role == USER_ROLES.FINANCE:
            request.status = REQUEST_STATUS.PENDING_IT
        
        elif request.status == REQUEST_STATUS.PENDING_IT and user.role == USER_ROLES.IT:
            data = data or {}
            if not data.get('provisioned_email') or not data.get('laptop_config'):
                return jsonify({'message':'IT must provide email and laptop configuration'}), 400
            request.provisioned_email = data['provisioned_email']
            request.laptop_config = data['laptop_config']
            request.status = REQUEST_STATUS.COMPLETED
        
        else:
            return jsonify({'message':'Cannot approve request at this stage'}), 400

        log_request(
            request_id,
            user_id,
            REQUEST_ACTION.APPROVED
        )
        db.session.commit()

        return jsonify({
            'message':'Request approved successfully',
            'request': request.to_dict()
        }), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({"Error occurred": str(e)}), 500

def reject_request(user_id, request_id, comment=None):
    """Function that rejects a request, with comments explaining the reason"""
    try:
        user = User.query.get(user_id)
        if not user:
            return jsonify({'message':'User not found'}), 404
        
        if user.role == USER_ROLES.HR:
            return jsonify({'message': "User is not authorized to reject requests"}), 403
        
        request = OnboardingRequest.query.get(request_id)
        if not request:
            return jsonify({'message':'Request not found'}), 404

        if request.status == REQUEST_STATUS.PENDING_MANAGER and user.role != USER_ROLES.MANAGER:
            return jsonify({'message': "Cannot reject request as manager"}), 403
        elif request.status == REQUEST_STATUS.PENDING_FINANCE and user.role != USER_ROLES.FINANCE:
            return jsonify({'message': "Cannot reject request as finance"}), 403
        elif request.status == REQUEST_STATUS.PENDING_IT and user.role != USER_ROLES.IT:
            return jsonify({'message': "Cannot reject request as IT"}), 403

        request.status = REQUEST_STATUS.NEEDS_REWORK

        log_request(
            request_id,
            user_id,
            REQUEST_ACTION.REJECTED,
            comment
        )
        db.session.commit()

        return jsonify({
            'message':'Request rejected successfully',
            'request': request.to_dict()
        }), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({"Error occurred": str(e)}), 500

def log_request(request_id, reviewer_id, action, comment=None):
    """Log a request after completion/rejection"""
    history = History(
        request_id=request_id,
        reviewer_id=reviewer_id,
        action=action,
        comment=comment
    )
    db.session.add(history)

def list_requests_by_status(status=None):
    """API - function that lists the requests by their status"""
    try:
        query = OnboardingRequest.query.order_by(OnboardingRequest.created_at.desc())
        if status:
            query = query.filter_by(status=status)
        return jsonify({
            'requests': [r.to_dict(include_history=False) for r in query.all()]
        }), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500


def get_request_detail(request_id):
    """API - show request info"""
    try:
        onboarding_request = OnboardingRequest.query.get(request_id)
        if not onboarding_request:
            return jsonify({'message': 'Request not found'}), 404
        return jsonify({'request': onboarding_request.to_dict()}), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500


def list_users():
    """API - list registered users"""
    try:
        users = User.query.order_by(User.id).all()
        return jsonify({'users': [u.to_dict() for u in users]}), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500


def run_seed():
    """API - populate the database with sample data"""
    try:
        created = seed_database()
        if not created:
            return jsonify({'message': 'Database already seeded'}), 200
        return jsonify({'message': 'Database seeded successfully'}), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500