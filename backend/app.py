from flask import Flask, jsonify
from flask_cors import CORS
from database import db
from routes import routes
import models  # noqa: F401 — register models with SQLAlchemy before create_all

def create_app():
    app = Flask(__name__)
    app.config['SQLALCHEMY_DATABASE_URI'] = 'postgresql://admin:admin@localhost:5432/onboarding'
    app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
    
    app.register_blueprint(routes, url_prefix='/api')

    db.init_app(app)
    CORS(
        app,
        resources={
            r"/*": {
                "origins": ["http://localhost:3000"]
            }
        }
    )

    with app.app_context():
        db.create_all()
    return app

app = create_app()

@app.route('/')
def index():
    return 'testing'

@app.route('/health')
def health():
    return jsonify({'status': 'ok'})

if __name__ == "__main__":
    app.run(debug=True)
