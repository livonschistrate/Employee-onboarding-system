from flask import Blueprint, jsonify, request
from controllers import *

routes = Blueprint('routes', __name__)

def _current_user_id():
    user_id = request.headers.get('user-id', type=int)
    if not user_id:
        return None
    return user_id

@routes.route('/', methods=['GET'])
def index():
    return jsonify('testing routes')

@routes.route('/users', methods=['GET'])
def get_users():
    return list_users()

@routes.route('/seed', methods=['POST'])
def post_seed():
    return run_seed()

@routes.route('/request', methods=['GET'])
def get_requests():
    status = request.args.get('status')
    return list_requests_by_status(status)

@routes.route('/request/<int:request_id>', methods=['GET'])
def get_request(request_id):
    return get_request_detail(request_id)

@routes.route('/request', methods=['POST'])
def post_request():
    data = request.get_json() or {}
    user_id = _current_user_id()
    if not user_id:
        return jsonify({
            'error': "Missing user-id header"
        }), 401
    return create_request(
        user_id,
        data.get('name'),
        data.get('role'),
        data.get('start_date'),
        data.get('hardware_tier'),
    )

@routes.route('/request/<int:request_id>', methods=['PUT'])
def put_request(request_id):
    data = request.get_json() or {}
    user_id = _current_user_id()
    if not user_id:
        return jsonify({
            'error': "Missing user-id header"
        }), 401
    return update_request(
        user_id,
        request_id,
        data
    )

@routes.route('/request/<int:request_id>/submit', methods=['POST'])
def sub_request(request_id):
    user_id = _current_user_id()
    if not user_id:
        return jsonify({
            'error': "Missing user-id header"
        }), 401
    return submit_request(
        user_id,
        request_id
    )

@routes.route('/request/<int:request_id>/approve', methods=['POST'])
def app_request(request_id):
    data = request.get_json() or {}
    user_id = _current_user_id()
    if not user_id:
        return jsonify({
            'error': "Missing user-id header"
        }), 401
    return approve_request(
        user_id,
        request_id,
        data
    )

@routes.route('/request/<int:request_id>/reject', methods=['POST'])
def rej_request(request_id):
    data = request.get_json() or {}
    user_id = _current_user_id()
    if not user_id:
        return jsonify({
            'error': "Missing user-id header"
        }), 401
    return reject_request(
        user_id,
        request_id,
        data.get('comment')
    )
