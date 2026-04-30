import os
from dotenv import load_dotenv

load_dotenv()

# Get the absolute path for the database
BASE_DIR = os.path.abspath(os.path.dirname(__file__))

class Config:
    # Use SQLite database for local development - absolute path
    db_path = os.path.join(BASE_DIR, 'instance', 'expiry_alert.db')
    SQLALCHEMY_DATABASE_URI = f'sqlite:///{db_path}'
    SQLALCHEMY_TRACK_MODIFICATIONS = False
    SECRET_KEY = os.getenv('SECRET_KEY', 'dev-secret')
    
    # Mail Config
    MAIL_SERVER = 'smtp.gmail.com'
    MAIL_PORT = 587
    MAIL_USE_TLS = True
    MAIL_USERNAME = os.getenv('MAIL_USERNAME', 'madjes2519@gmail.com')
    MAIL_PASSWORD = os.getenv('MAIL_PASSWORD', 'ahon yrkv ujob udtz')
    MAIL_DEFAULT_SENDER = os.getenv('MAIL_USERNAME', 'madjes2519@gmail.com')
