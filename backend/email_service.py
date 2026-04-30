import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from datetime import datetime
from flask import current_app
from models import db, Item, EmailAlert, EmailConfig, NotificationSettings

class EmailService:
    def __init__(self):
        self.config = None

    def get_email_config(self):
        """Get email configuration from database"""
        config = EmailConfig.query.first()
        if not config:
            # Create default config
            config = EmailConfig(
                smtp_server='smtp.gmail.com',
                smtp_port=587,
                email='madjes2519@gmail.com',
                password='ahon yrkv ujob udtz',
                enabled=True
            )
            db.session.add(config)
            db.session.commit()
        return config

    def send_email(self, to_email, subject, body):
        """Send email using SMTP"""
        try:
            config = self.get_email_config()
            if not config.enabled:
                print("[EMAIL] Email alerts are disabled")
                return False

            # Create message
            msg = MIMEMultipart()
            msg['From'] = config.email
            msg['To'] = to_email
            msg['Subject'] = subject

            # Add body
            msg.attach(MIMEText(body, 'plain'))

            # Create SMTP session
            server = smtplib.SMTP(config.smtp_server, config.smtp_port)
            server.starttls()
            server.login(config.email, config.password)

            # Send email
            text = msg.as_string()
            server.sendmail(config.email, to_email, text)
            server.quit()

            print(f"[EMAIL] Email sent successfully to {to_email}")
            return True

        except Exception as e:
            print(f"[EMAIL] Failed to send email to {to_email}: {str(e)}")
            return False

    def send_expiry_alert(self, item, days_until_expiry):
        """Send expiry alert for a specific item"""
        settings = NotificationSettings.query.first()
        if not settings:
            # Create default settings
            settings = NotificationSettings(
                email_recipients='["madjes2519@gmail.com"]'
            )
            db.session.add(settings)
            db.session.commit()

        if not settings.email_enabled:
            print("[EMAIL] Email alerts are disabled")
            return False

        recipients = settings.email_recipients
        if not recipients:
            recipients = '["madjes2519@gmail.com"]'

        import json
        try:
            email_list = json.loads(recipients)
        except:
            email_list = ['madjes2519@gmail.com']

        if not email_list:
            email_list = ['madjes2519@gmail.com']

        urgency = self.get_urgency_level(days_until_expiry, settings)
        subject = f"{urgency} Alert: {item.name} expires in {days_until_expiry} days"
        body = self.generate_email_body(item, days_until_expiry)

        success_count = 0
        for recipient in email_list:
            if self.send_email(recipient, subject, body):
                # Log the email alert
                alert = EmailAlert(
                    id=f"{datetime.now().strftime('%Y%m%d%H%M%S')}_{item.id}",
                    item_id=item.id,
                    recipient=recipient,
                    subject=subject,
                    body=body,
                    status='sent'
                )
                db.session.add(alert)
                success_count += 1

        db.session.commit()
        return success_count > 0

    def send_batch_expiry_alerts(self, items):
        """Send expiry alerts for multiple items"""
        sent_count = 0
        for item in items:
            days_until_expiry = self.get_days_until_expiry(item.expiry_date)
            if days_until_expiry <= 14 and days_until_expiry >= 0:
                if self.send_expiry_alert(item, days_until_expiry):
                    sent_count += 1
        return sent_count

    def send_daily_report(self):
        """Send daily expiry report"""
        settings = NotificationSettings.query.first()
        if not settings or not settings.daily_report_enabled:
            return False

        # Get items expiring within 14 days
        from datetime import datetime, timedelta
        cutoff_date = datetime.utcnow() + timedelta(days=14)
        expiring_items = Item.query.filter(
            Item.expiry_date <= cutoff_date,
            Item.expiry_date >= datetime.utcnow()
        ).all()

        recipients = settings.email_recipients
        if not recipients:
            recipients = '["madjes2519@gmail.com"]'

        import json
        try:
            email_list = json.loads(recipients)
        except:
            email_list = ['madjes2519@gmail.com']

        if not email_list:
            email_list = ['madjes2519@gmail.com']

        subject = f"Daily Expiry Report - {len(expiring_items)} items expiring soon"
        body = self.generate_daily_report_body(expiring_items)

        success_count = 0
        for recipient in email_list:
            if self.send_email(recipient, subject, body):
                # Log the report
                alert = EmailAlert(
                    id=f"daily_report_{datetime.now().strftime('%Y%m%d')}",
                    item_id="daily-report",
                    recipient=recipient,
                    subject=subject,
                    body=body,
                    status='sent'
                )
                db.session.add(alert)
                success_count += 1

        db.session.commit()
        return success_count > 0

    def test_email_connection(self):
        """Test email connection"""
        try:
            config = self.get_email_config()
            server = smtplib.SMTP(config.smtp_server, config.smtp_port)
            server.starttls()
            server.login(config.email, config.password)
            server.quit()
            return True
        except Exception as e:
            print(f"[EMAIL] Connection test failed: {str(e)}")
            return False

    def get_days_until_expiry(self, expiry_date):
        """Calculate days until expiry"""
        if isinstance(expiry_date, str):
            expiry_date = datetime.fromisoformat(expiry_date.replace('Z', '+00:00'))
        now = datetime.utcnow()
        diff = expiry_date - now
        return diff.days

    def get_urgency_level(self, days, settings):
        """Get urgency level based on days until expiry"""
        if days <= settings.alert_thresholds_critical:
            return "🔴 CRITICAL"
        elif days <= settings.alert_thresholds_warning:
            return "🟡 WARNING"
        else:
            return "🔵 INFO"

    def generate_email_body(self, item, days_until_expiry):
        """Generate email body for expiry alert"""
        return f"""
Dear Team,

This is an automated alert from the Expiry Alert System.

⚠️ PRODUCT EXPIRING SOON

Product Details:
- Name: {item.name}
- Batch Number: {item.batch_number or 'N/A'}
- Sector: {item.sector.upper()}
- Category: {item.category}
- Location: {item.location or 'N/A'}
- Storage Type: {item.storage_type}
- Quantity: {item.quantity}
- Expiry Date: {item.expiry_date.strftime('%Y-%m-%d') if item.expiry_date else 'N/A'}
- Days Until Expiry: {days_until_expiry}

Supplier: {item.supplier or 'N/A'}

Action Required:
{'⚠️ URGENT: Please take immediate action!' if days_until_expiry <= 3 else 'Please review and take appropriate action.'}

---
This is an automated message from AI-Based Smart Expiry Alert System
        """.strip()

    def generate_daily_report_body(self, items):
        """Generate daily report email body"""
        critical = [item for item in items if self.get_days_until_expiry(item.expiry_date) <= 3]
        warning = [item for item in items if 4 <= self.get_days_until_expiry(item.expiry_date) <= 7]
        info = [item for item in items if self.get_days_until_expiry(item.expiry_date) > 7]

        body = f"""
Daily Expiry Alert Report
Generated: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}

📊 SUMMARY
- Critical (≤3 days): {len(critical)} items
- Warning (4-7 days): {len(warning)} items
- Info (8-14 days): {len(info)} items
- Total: {len(items)} items

"""

        if critical:
            body += "\n🔴 CRITICAL ITEMS (Expiring in 3 days or less):\n"
            for item in critical:
                days = self.get_days_until_expiry(item.expiry_date)
                body += f"- {item.name} ({item.batch_number or 'N/A'}) - {days} days\n"

        if warning:
            body += "\n🟡 WARNING ITEMS (Expiring in 4-7 days):\n"
            for item in warning:
                days = self.get_days_until_expiry(item.expiry_date)
                body += f"- {item.name} ({item.batch_number or 'N/A'}) - {days} days\n"

        if info:
            body += "\n🔵 INFO ITEMS (Expiring in 8-14 days):\n"
            for item in info:
                days = self.get_days_until_expiry(item.expiry_date)
                body += f"- {item.name} ({item.batch_number or 'N/A'}) - {days} days\n"

        body += "\n---\nThis is an automated report from AI-Based Smart Expiry Alert System"
        return body

# Global email service instance
email_service = EmailService()

