from flask import Flask
from flask_jwt_extended import JWTManager
from app.extensions import db, Migrate
from app.config import Config

jwt = JWTManager()
migrate = Migrate()

def create_app():
    app = Flask(__name__)
    app.config.from_object(Config)

    app.config["JWT_SECRET_KEY"] = "super-secret-change-this"
    app.config["JWT_ACCESS_TOKEN_EXPIRES"] = 3600

    @app.after_request
    def add_cors_headers(response):
        response.headers["Access-Control-Allow-Origin"] = "http://localhost:3000"
        response.headers["Access-Control-Allow-Headers"] = "Content-Type, Authorization"
        response.headers["Access-Control-Allow-Methods"] = "GET, POST, PUT, DELETE, OPTIONS"
        return response

    db.init_app(app)
    migrate.init_app(app, db)
    jwt.init_app(app)

    # Blueprints AFTER CORS
    from app.routes.auth import auth_bp
    from app.routes.user import user_bp
    from app.routes.hr import hr_bp
    from app.routes.leave import leave_bp

    app.register_blueprint(auth_bp)
    app.register_blueprint(user_bp)
    app.register_blueprint(hr_bp)
    app.register_blueprint(leave_bp)

    return app