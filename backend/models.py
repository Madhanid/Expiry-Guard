from flask_sqlalchemy import SQLAlchemy
from datetime import datetime

db = SQLAlchemy()

class Item(db.Model):
    id = db.Column(db.String(50), primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    sector = db.Column(db.String(50), default='general')
    category = db.Column(db.String(50), nullable=False)
    batch_number = db.Column(db.String(50), nullable=True)
    expiry_date = db.Column(db.Date, nullable=False)
    quantity = db.Column(db.Integer, default=1)
    location = db.Column(db.String(100), nullable=True)
    storage_type = db.Column(db.String(50), default='shelf')
    supplier = db.Column(db.String(100), nullable=True)
    added_date = db.Column(db.DateTime, default=datetime.utcnow)
    image = db.Column(db.String(255), nullable=True)

    def to_dict(self):
        return {
            "id": self.id,
            "name": self.name,
            "sector": self.sector,
            "category": self.category,
            "batchNumber": self.batch_number,
            "expiryDate": self.expiry_date.strftime('%Y-%m-%d') if self.expiry_date else None,
            "quantity": self.quantity,
            "location": self.location,
            "storageType": self.storage_type,
            "supplier": self.supplier,
            "addedDate": self.added_date.strftime('%Y-%m-%d') if self.added_date else None,
            "image": self.image
        }

class Product(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    category = db.Column(db.String(50), nullable=False)
    expiry_date = db.Column(db.Date, nullable=False)
    batch_number = db.Column(db.String(50), nullable=True)
    quantity = db.Column(db.Integer, default=1)
    status = db.Column(db.String(20), default='fresh')
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            "id": self.id,
            "name": self.name,
            "category": self.category,
            "expiry_date": self.expiry_date.strftime('%Y-%m-%d'),
            "batch_number": self.batch_number,
            "quantity": self.quantity,
            "status": self.status,
            "remaining_days": (self.expiry_date - datetime.utcnow().date()).days
        }

class EmailAlert(db.Model):
    id = db.Column(db.String(100), primary_key=True)
    item_id = db.Column(db.String(50), nullable=False)
    recipient = db.Column(db.String(100), nullable=False)
    subject = db.Column(db.String(200), nullable=False)
    body = db.Column(db.Text, nullable=False)
    status = db.Column(db.String(20), default='sent')
    sent_at = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            "id": self.id,
            "itemId": self.item_id,
            "recipient": self.recipient,
            "subject": self.subject,
            "body": self.body,
            "status": self.status,
            "sentAt": self.sent_at.strftime('%Y-%m-%d %H:%M:%S') if self.sent_at else None
        }

class EmailConfig(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    smtp_server = db.Column(db.String(100), default='smtp.gmail.com')
    smtp_port = db.Column(db.Integer, default=587)
    email = db.Column(db.String(100), nullable=False)
    password = db.Column(db.String(100), nullable=False)
    enabled = db.Column(db.Boolean, default=True)

    def to_dict(self):
        return {
            "smtpServer": self.smtp_server,
            "smtpPort": self.smtp_port,
            "email": self.email,
            "password": self.password,
            "enabled": self.enabled
        }

class NotificationSettings(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    email_enabled = db.Column(db.Boolean, default=True)
    email_recipients = db.Column(db.String(500), default='["madjes2519@gmail.com"]')
    alert_thresholds_critical = db.Column(db.Integer, default=3)
    alert_thresholds_warning = db.Column(db.Integer, default=7)
    alert_thresholds_info = db.Column(db.Integer, default=14)
    daily_report_enabled = db.Column(db.Boolean, default=True)
    weekly_report_enabled = db.Column(db.Boolean, default=True)

    def to_dict(self):
        import json
        try:
            recipients = json.loads(self.email_recipients)
        except:
            recipients = ['madjes2519@gmail.com']
        
        return {
            "emailEnabled": self.email_enabled,
            "emailRecipients": recipients,
            "alertThresholds": {
                "critical": self.alert_thresholds_critical,
                "warning": self.alert_thresholds_warning,
                "info": self.alert_thresholds_info
            },
            "dailyReportEnabled": self.daily_report_enabled,
            "weeklyReportEnabled": self.weekly_report_enabled
        }
