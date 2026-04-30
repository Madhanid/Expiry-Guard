from flask import Flask, request, jsonify
from flask_cors import CORS
from flask_mail import Mail, Message
from models import db, Product, Item, EmailAlert, EmailConfig, NotificationSettings
from config import Config
from ai_engine import AIEngine
from datetime import datetime, timedelta
from apscheduler.schedulers.background import BackgroundScheduler
import os
import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
import json

app = Flask(__name__)
app.config.from_object(Config)
CORS(app)
db.init_app(app)
mail = Mail(app)
ai = AIEngine()

# Database initialization
with app.app_context():
    db.create_all()

# Email helper functions
def get_email_config():
    """Get email configuration from database or use defaults"""
    config = EmailConfig.query.first()
    if not config:
        print("[CONFIG] Creating default email config")
        config = EmailConfig(
            smtp_server='smtp.gmail.com',
            smtp_port=587,
            email='madjes2519@gmail.com',
            password='ahon yrkv ujob udtz',
            enabled=True
        )
        db.session.add(config)
        db.session.commit()
        print(f"[CONFIG] Default email config created: {config.email}")
    return config

def get_notification_settings():
    """Get notification settings from database"""
    settings = NotificationSettings.query.first()
    if not settings:
        settings = NotificationSettings(
            email_recipients='["madjes2519@gmail.com"]',
            email_enabled=True,
            alert_thresholds_critical=3,
            alert_thresholds_warning=7,
            alert_thresholds_info=14,
            daily_report_enabled=True,
            weekly_report_enabled=True
        )
        db.session.add(settings)
        db.session.commit()
    return settings

def send_email_via_smtp(to_email, subject, body):
    """Send email using SMTP"""
    try:
        config = get_email_config()
        if not config.enabled:
            print("[EMAIL] Email alerts are disabled")
            return False

        msg = MIMEMultipart()
        msg['From'] = config.email
        msg['To'] = to_email
        msg['Subject'] = subject
        msg.attach(MIMEText(body, 'plain'))

        server = smtplib.SMTP(config.smtp_server, config.smtp_port)
        server.starttls()
        server.login(config.email, config.password)
        text = msg.as_string()
        server.sendmail(config.email, to_email, text)
        server.quit()

        print(f"[EMAIL] Email sent successfully to {to_email}")
        return True
    except Exception as e:
        print(f"[EMAIL] Failed to send email to {to_email}: {str(e)}")
        return False

def get_days_until_expiry(expiry_date):
    """Calculate days until expiry"""
    if isinstance(expiry_date, str):
        expiry_date = datetime.fromisoformat(expiry_date.replace('Z', '+00:00'))
    if isinstance(expiry_date, datetime):
        expiry_date = expiry_date.date()
    now = datetime.utcnow().date()
    diff = expiry_date - now
    return diff.days

# Scheduler for daily alerts
scheduler = BackgroundScheduler()

def check_and_send_expiry_alerts():
    """Check for expiring items and send email alerts automatically"""
    with app.app_context():
        try:
            print("[SCHEDULER] Checking for expiring items...")
            settings = get_notification_settings()
            
            if not settings.email_enabled:
                print("[SCHEDULER] Email alerts are disabled")
                return
            
            cutoff_date = datetime.utcnow().date() + timedelta(days=settings.alert_thresholds_warning)
            expiring_items = Item.query.filter(
                Item.expiry_date <= cutoff_date,
                Item.expiry_date >= datetime.utcnow().date()
            ).all()
            
            if not expiring_items:
                print("[SCHEDULER] No expiring items found")
                return
            
            critical = []
            warning = []
            info = []
            
            for item in expiring_items:
                days = get_days_until_expiry(item.expiry_date)
                if days <= settings.alert_thresholds_critical:
                    critical.append(item)
                elif days <= settings.alert_thresholds_warning:
                    warning.append(item)
                else:
                    info.append(item)
            
            recipients_str = settings.email_recipients
            if not recipients_str:
                recipients_str = '["madjes2519@gmail.com"]'
            
            try:
                email_list = json.loads(recipients_str)
            except:
                email_list = ['madjes2519@gmail.com']
            
            if 'madjes2519@gmail.com' not in email_list:
                email_list.append('madjes2519@gmail.com')
            
            subject = f"Expiry Alert: {len(critical)} Critical, {len(warning)} Warning items"
            body = f"Daily Expiry Alert Report\n\n"
            
            if critical:
                body += f"\nCRITICAL ITEMS:\n"
                for item in critical:
                    days = get_days_until_expiry(item.expiry_date)
                    body += f"- {item.name} (Batch: {item.batch_number or 'N/A'}) - {days} days left\n"
            
            if warning:
                body += f"\nWARNING ITEMS:\n"
                for item in warning:
                    days = get_days_until_expiry(item.expiry_date)
                    body += f"- {item.name} (Batch: {item.batch_number or 'N/A'}) - {days} days left\n"
            
            for recipient in email_list:
                if send_email_via_smtp(recipient, subject, body):
                    alert = EmailAlert(
                        id=f"auto_{datetime.now().strftime('%Y%m%d%H%M%S')}",
                        item_id="auto-alert",
                        recipient=recipient,
                        subject=subject,
                        body=body,
                        status='sent'
                    )
                    db.session.add(alert)
            
            db.session.commit()
            print(f"[SCHEDULER] Auto alert sent")
            
        except Exception as e:
            print(f"[SCHEDULER] Error: {str(e)}")

scheduler.add_job(func=check_and_send_expiry_alerts, trigger="interval", hours=1)
scheduler.start()
print("[SCHEDULER] Auto-expiry alert scheduler started")

# ============ Barcode Scanner API ============
BARCODE_DATABASE = {
    "5000159407236": {
        "name": "Paracetamol 500mg",
        "sector": "medical",
        "category": "Medicine",
        "batch_number": "MED-2025-789",
        "expiry_date": "2026-06-15",
        "quantity": 100,
        "location": "Pharmacy Wing A",
        "storage_type": "shelf",
        "supplier": "MedSupply Co.",
    },
    "5000159407237": {
        "name": "Organic Milk 2%",
        "sector": "supermarket",
        "category": "Dairy",
        "batch_number": "SUP-2025-456",
        "expiry_date": "2025-12-25",
        "quantity": 50,
        "location": "Dairy Section",
        "storage_type": "fridge",
        "supplier": "Fresh Farms Dairy",
    },
    "5000159407238": {
        "name": "Industrial Lubricant HD",
        "sector": "industry",
        "category": "Lubricants",
        "batch_number": "IND-2025-123",
        "expiry_date": "2026-12-31",
        "quantity": 200,
        "location": "Warehouse B3",
        "storage_type": "shelf",
        "supplier": "TechOil Corp",
    },
    "5000159407239": {
        "name": "Insulin Vials",
        "sector": "medical",
        "category": "Medicine",
        "batch_number": "MED-2025-101",
        "expiry_date": "2025-08-30",
        "quantity": 50,
        "location": "Pharmacy Cold Storage",
        "storage_type": "fridge",
        "supplier": "PharmaCorp",
    },
    "5000159407240": {
        "name": "Motor Oil 5W-30",
        "sector": "industry",
        "category": "Lubricants",
        "batch_number": "IND-2025-200",
        "expiry_date": "2027-03-15",
        "quantity": 300,
        "location": "Auto Parts Section",
        "storage_type": "shelf",
        "supplier": "LubeMax Corp",
    },
}

@app.route('/api/scan-barcode', methods=['POST'])
def scan_barcode():
    """Process scanned barcode and add product to database"""
    try:
        data = request.get_json()
        barcode = data.get('barcode')
        
        if not barcode:
            return jsonify({'success': False, 'error': 'Barcode is required'}), 400
        
        print(f"[SCANNER] Received barcode: {barcode}")
        
        # Check if product already exists
        existing_item = Item.query.filter_by(batch_number=barcode).first()
        
        if existing_item:
            return jsonify({
                'success': True,
                'message': 'Product already in inventory',
                'product': existing_item.to_dict(),
                'is_new': False
            })
        
        # Look up product in barcode database
        product_info = BARCODE_DATABASE.get(barcode)
        
        if product_info:
            new_item = Item(
                id=str(datetime.now().timestamp()),
                name=product_info['name'],
                sector=product_info['sector'],
                category=product_info['category'],
                batch_number=product_info['batch_number'],
                expiry_date=datetime.strptime(product_info['expiry_date'], '%Y-%m-%d').date(),
                quantity=product_info['quantity'],
                location=product_info['location'],
                storage_type=product_info['storage_type'],
                supplier=product_info['supplier'],
                added_date=datetime.utcnow()
            )
            db.session.add(new_item)
            db.session.commit()
            
            return jsonify({
                'success': True,
                'message': 'Barcode Detected Successfully! Product added to inventory.',
                'product': new_item.to_dict(),
                'is_new': True
            })
        else:
            # Unknown barcode
            expiry = datetime.utcnow().date() + timedelta(days=30)
            
            new_item = Item(
                id=str(datetime.now().timestamp()),
                name=f"Unknown Product ({barcode})",
                sector="general",
                category="Uncategorized",
                batch_number=barcode,
                expiry_date=expiry,
                quantity=1,
                location="",
                storage_type="shelf",
                supplier="",
                added_date=datetime.utcnow()
            )
            db.session.add(new_item)
            db.session.commit()
            
            return jsonify({
                'success': True,
                'message': 'Barcode detected. Unknown product - added as placeholder.',
                'product': new_item.to_dict(),
                'is_new': True,
                'is_unknown': True
            })
            
    except Exception as e:
        db.session.rollback()
        print(f"[SCANNER] Error: {str(e)}")
        return jsonify({'success': False, 'error': str(e)}), 500

# ============ Items API ============
@app.route('/api/items', methods=['GET'])
def get_items():
    items = Item.query.all()
    return jsonify({'success': True, 'data': [item.to_dict() for item in items]})

@app.route('/api/items', methods=['POST'])
def add_item():
    try:
        data = request.json
        print(f"[DB] Adding item: {data.get('name')}")
        
        expiry_date = data.get('expiryDate')
        if isinstance(expiry_date, str):
            if 'T' in expiry_date:
                expiry_date = datetime.fromisoformat(expiry_date.replace('Z', '+00:00')).date()
            else:
                expiry_date = datetime.strptime(expiry_date[:10], '%Y-%m-%d').date()
        
        new_item = Item(
            id=data.get('id', str(datetime.now().timestamp())),
            name=data['name'],
            sector=data.get('sector', 'general'),
            category=data['category'],
            batch_number=data.get('batchNumber', 'N/A'),
            expiry_date=expiry_date,
            quantity=data.get('quantity', 1),
            location=data.get('location', ''),
            storage_type=data.get('storageType', 'shelf'),
            supplier=data.get('supplier', ''),
            image=data.get('image', ''),
            added_date=datetime.utcnow()
        )
        db.session.add(new_item)
        db.session.commit()
        
        return jsonify({'success': True, 'data': new_item.to_dict()}), 201
    except Exception as e:
        db.session.rollback()
        print(f"[DB] Error: {str(e)}")
        return jsonify({'success': False, 'error': str(e)}), 500

@app.route('/api/items/<id>', methods=['PUT'])
def update_item(id):
    item = Item.query.get(id)
    if not item:
        return jsonify({'success': False, 'error': 'Item not found'}), 404
    
    data = request.json
    if 'name' in data: item.name = data['name']
    if 'sector' in data: item.sector = data['sector']
    if 'category' in data: item.category = data['category']
    if 'batchNumber' in data: item.batch_number = data['batchNumber']
    if 'expiryDate' in data: item.expiry_date = datetime.strptime(data['expiryDate'][:10], '%Y-%m-%d').date()
    if 'quantity' in data: item.quantity = data['quantity']
    if 'location' in data: item.location = data['location']
    if 'storageType' in data: item.storage_type = data['storageType']
    if 'supplier' in data: item.supplier = data['supplier']
    if 'image' in data: item.image = data['image']
    
    db.session.commit()
    return jsonify({'success': True, 'data': item.to_dict()})

@app.route('/api/items/<id>', methods=['DELETE'])
def delete_item(id):
    item = Item.query.get(id)
    if not item:
        return jsonify({'success': False, 'error': 'Item not found'}), 404
    
    db.session.delete(item)
    db.session.commit()
    return jsonify({'success': True})

# ============ Send Email Alert API ============
@app.route('/api/send-email-alert', methods=['POST'])
def send_email_alert():
    """Send immediate email alert for products near expiry"""
    try:
        print("[EMAIL] Received request to send email alert")
        
        # Fetch all products from database
        all_items = Item.query.all()
        
        if not all_items:
            # No products in database - send email saying so
            subject = "Smart Expiry Alert Notification"
            body = """Smart Expiry Alert Notification

No products are currently in the inventory database.

This is an automated message from Smart Expiry Alert System."""
            
            success = send_email_via_smtp('madjes2519@gmail.com', subject, body)
            
            if success:
                return jsonify({'success': True, 'message': 'Email alert sent successfully'})
            else:
                return jsonify({'success': False, 'error': 'Failed to send email'}), 500
        
        # Check which products are near expiry (within 5 days)
        today = datetime.utcnow().date()
        threshold_date = today + timedelta(days=5)
        
        expiring_items = []
        expired_items = []
        
        for item in all_items:
            days_until = (item.expiry_date - today).days
            
            if item.expiry_date < today:
                expired_items.append({
                    'name': item.name,
                    'category': item.category,
                    'batch_number': item.batch_number or 'N/A',
                    'expiry_date': item.expiry_date.strftime('%Y-%m-%d'),
                    'days_left': days_until,
                    'quantity': item.quantity,
                    'location': item.location or 'N/A'
                })
            elif item.expiry_date <= threshold_date:
                expiring_items.append({
                    'name': item.name,
                    'category': item.category,
                    'batch_number': item.batch_number or 'N/A',
                    'expiry_date': item.expiry_date.strftime('%Y-%m-%d'),
                    'days_left': days_until,
                    'quantity': item.quantity,
                    'location': item.location or 'N/A'
                })
        
        # Build email content
        subject = "Smart Expiry Alert Notification"
        
        if len(expiring_items) == 0 and len(expired_items) == 0:
            # No products close to expiry
            body = """Smart Expiry Alert Notification

No products are close to expiry.

All products have more than 5 days until expiry.

This is an automated message from Smart Expiry Alert System."""
        else:
            # Build email with expiring/expired items
            body = "Smart Expiry Alert Notification\n\n"
            
            if expired_items:
                body += f"EXPIRED ITEMS ({len(expired_items)}):\n"
                body += "=" * 50 + "\n\n"
                for item in expired_items:
                    body += f"Product Name: {item['name']}\n"
                    body += f"Category: {item['category']}\n"
                    body += f"Batch Number: {item['batch_number']}\n"
                    body += f"Expiry Date: {item['expiry_date']}\n"
                    body += f"Days Overdue: {abs(item['days_left'])}\n"
                    body += f"Quantity: {item['quantity']}\n"
                    body += f"Location: {item['location']}\n"
                    body += "-" * 30 + "\n\n"
            
            if expiring_items:
                body += f"\nEXPIRING SOON - Within 5 days ({len(expiring_items)}):\n"
                body += "=" * 50 + "\n\n"
                for item in expiring_items:
                    body += f"Product Name: {item['name']}\n"
                    body += f"Category: {item['category']}\n"
                    body += f"Batch Number: {item['batch_number']}\n"
                    body += f"Expiry Date: {item['expiry_date']}\n"
                    body += f"Days Left: {item['days_left']}\n"
                    body += f"Quantity: {item['quantity']}\n"
                    body += f"Location: {item['location']}\n"
                    body += "-" * 30 + "\n\n"
            
            body += "\n---\nThis is an automated message from Smart Expiry Alert System."
        
        # Send the email
        success = send_email_via_smtp('madjes2519@gmail.com', subject, body)
        
        if success:
            print(f"[EMAIL] Email alert sent successfully with {len(expired_items)} expired and {len(expiring_items)} expiring items")
            return jsonify({
                'success': True, 
                'message': 'Email alert sent successfully',
                'expired_count': len(expired_items),
                'expiring_count': len(expiring_items)
            })
        else:
            print(f"[EMAIL] Failed to send email alert")
            return jsonify({'success': False, 'error': 'Failed to send email'}), 500
            
    except Exception as e:
        print(f"[EMAIL] Error sending email alert: {str(e)}")
        return jsonify({'success': False, 'error': str(e)}), 500

# ============ Products API ============
@app.route('/api/products', methods=['GET'])
def get_products():
    products = Product.query.all()
    return jsonify([p.to_dict() for p in products])

@app.route('/api/products', methods=['POST'])
def add_product():
    data = request.json
    new_product = Product(
        name=data['name'],
        category=data['category'],
        expiry_date=datetime.strptime(data['expiry_date'], '%Y-%m-%d').date(),
        batch_number=data.get('batch_number', 'N/A'),
        quantity=data.get('quantity', 1)
    )
    db.session.add(new_product)
    db.session.commit()
    return jsonify(new_product.to_dict()), 201

@app.route('/api/insights', methods=['GET'])
def get_insights():
    products = Product.query.all()
    insights = ai.get_insights(products)
    return jsonify(insights)

@app.route('/api/products/<int:id>', methods=['DELETE'])
def delete_product(id):
    product = Product.query.get_or_404(id)
    db.session.delete(product)
    db.session.commit()
    return '', 204

# ============ Email Alerts API ============
@app.route('/api/email-alerts/send', methods=['POST'])
def send_single_email_alert():
    try:
        data = request.get_json()
        item_id = data.get('itemId')
        
        if not item_id:
            return jsonify({'success': False, 'error': 'itemId is required'}), 400

        item = Item.query.get(item_id)
        if not item:
            return jsonify({'success': False, 'error': 'Item not found'}), 404

        days_until_expiry = get_days_until_expiry(item.expiry_date)
        settings = get_notification_settings()
        
        subject = f"Alert: {item.name} expires in {days_until_expiry} days"
        body = f"Product Details:\n- Name: {item.name}\n- Batch: {item.batch_number}\n- Expiry: {item.expiry_date}\n- Quantity: {item.quantity}"

        recipients_str = settings.email_recipients or '["madjes2519@gmail.com"]'
        try:
            email_list = json.loads(recipients_str)
        except:
            email_list = ['madjes2519@gmail.com']

        success_count = 0
        for recipient in email_list:
            if send_email_via_smtp(recipient, subject, body):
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
        return jsonify({'success': success_count > 0})

    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500

@app.route('/api/email-alerts/send-batch', methods=['POST'])
def send_batch_email_alerts():
    try:
        data = request.get_json() or {}
        recipient = data.get('recipient', 'madjes2519@gmail.com')
        
        cutoff_date = datetime.utcnow().date() + timedelta(days=14)
        items = Item.query.filter(
            Item.expiry_date <= cutoff_date,
            Item.expiry_date >= datetime.utcnow().date()
        ).all()

        settings = get_notification_settings()
        
        critical = [item for item in items if get_days_until_expiry(item.expiry_date) <= 3]
        warning = [item for item in items if 4 <= get_days_until_expiry(item.expiry_date) <= 7]
        
        subject = f"Expiry Alert: {len(critical)} Critical, {len(warning)} Warning items"
        body = f"Items expiring soon:\n\n"
        
        for item in critical + warning:
            days = get_days_until_expiry(item.expiry_date)
            body += f"- {item.name} ({item.batch_number}) - {days} days\n"

        success = send_email_via_smtp(recipient, subject, body)
        return jsonify({'success': success})
        
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500

@app.route('/api/email-alerts/send-daily-report', methods=['POST'])
def send_daily_email_report():
    try:
        settings = get_notification_settings()
        
        cutoff_date = datetime.utcnow().date() + timedelta(days=14)
        expiring_items = Item.query.filter(
            Item.expiry_date <= cutoff_date,
            Item.expiry_date >= datetime.utcnow().date()
        ).all()

        recipients_str = settings.email_recipients or '["madjes2519@gmail.com"]'
        try:
            email_list = json.loads(recipients_str)
        except:
            email_list = ['madjes2519@gmail.com']

        subject = f"Daily Expiry Report - {len(expiring_items)} items"
        body = f"Daily Expiry Report\n\n{len(expiring_items)} items expiring soon\n"

        for item in expiring_items[:10]:
            days = get_days_until_expiry(item.expiry_date)
            body += f"- {item.name} - {days} days\n"

        for recipient in email_list:
            send_email_via_smtp(recipient, subject, body)

        return jsonify({'success': True})

    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500

# ============ Email Config API ============
@app.route('/api/email-config', methods=['GET'])
def get_email_config_api():
    config = get_email_config()
    return jsonify({
        'success': True,
        'data': {
            'smtpServer': config.smtp_server,
            'smtpPort': config.smtp_port,
            'email': config.email,
            'password': config.password,
            'enabled': config.enabled
        }
    })

@app.route('/api/email-config', methods=['PUT'])
def update_email_config_api():
    try:
        data = request.get_json()
        config = get_email_config()
        config.smtp_server = data.get('smtpServer', config.smtp_server)
        config.smtp_port = data.get('smtpPort', config.smtp_port)
        config.email = data.get('email', config.email)
        config.password = data.get('password', config.password)
        config.enabled = data.get('enabled', config.enabled)
        db.session.commit()
        return jsonify({'success': True})
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500

@app.route('/api/email-config/test', methods=['POST'])
def test_email_config():
    try:
        test_email = 'madjes2519@gmail.com'
        subject = "Test - SmartExpiry Alert System"
        body = "This is a test email from SmartExpiry Alert System."
        
        success = send_email_via_smtp(test_email, subject, body)
        return jsonify({'success': success, 'message': f'Test email sent to {test_email}'})
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500

# ============ Notification Settings API ============
@app.route('/api/notification-settings', methods=['GET'])
def get_notification_settings_api():
    settings = get_notification_settings()
    return jsonify({
        'success': True,
        'data': {
            'emailEnabled': settings.email_enabled,
            'emailRecipients': json.loads(settings.email_recipients) if settings.email_recipients else [],
            'alertThresholds': {
                'critical': settings.alert_thresholds_critical,
                'warning': settings.alert_thresholds_warning,
                'info': settings.alert_thresholds_info
            },
            'dailyReportEnabled': settings.daily_report_enabled,
            'weeklyReportEnabled': settings.weekly_report_enabled
        }
    })

@app.route('/api/notification-settings', methods=['PUT'])
def update_notification_settings_api():
    try:
        data = request.get_json()
        settings = get_notification_settings()
        settings.email_enabled = data.get('emailEnabled', settings.email_enabled)
        settings.email_recipients = json.dumps(data.get('emailRecipients', []))
        settings.alert_thresholds_critical = data.get('alertThresholds', {}).get('critical', 3)
        settings.alert_thresholds_warning = data.get('alertThresholds', {}).get('warning', 7)
        settings.alert_thresholds_info = data.get('alertThresholds', {}).get('info', 14)
        settings.daily_report_enabled = data.get('dailyReportEnabled', settings.daily_report_enabled)
        settings.weekly_report_enabled = data.get('weeklyReportEnabled', settings.weekly_report_enabled)
        db.session.commit()
        return jsonify({'success': True})
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500

@app.route('/api/trigger-alerts', methods=['POST'])
def trigger_alerts():
    try:
        check_and_send_expiry_alerts()
        return jsonify({'success': True, 'message': 'Alerts triggered successfully'})
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500

# ============ SMS API ============
@app.route('/api/sms/send', methods=['POST'])
def send_sms_alert():
    return jsonify({'success': True, 'message': 'SMS feature not configured'})

@app.route('/api/sms/test', methods=['POST'])
def test_sms():
    return jsonify({'success': False, 'error': 'SMS not configured'})

@app.route('/api/sms/config', methods=['GET'])
def get_sms_config_api():
    return jsonify({'provider': 'not configured', 'to_number': '', 'configured': False})

@app.route('/api/sms/config', methods=['PUT'])
def update_sms_config_api():
    return jsonify({'success': True})

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000)
