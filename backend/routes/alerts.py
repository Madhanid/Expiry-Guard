from flask import Blueprint, request, jsonify
from models import db, Item, EmailAlert, NotificationSettings
from email_service import email_service
from datetime import datetime, timedelta

alerts_bp = Blueprint('alerts', __name__)

@alerts_bp.route('/email-alerts/send', methods=['POST'])
def send_expiry_alert():
    """Send expiry alert for a specific item"""
    try:
        data = request.get_json()
        item_id = data.get('itemId')

        if not item_id:
            return jsonify({'success': False, 'error': 'itemId is required'}), 400

        item = Item.query.get(item_id)
        if not item:
            return jsonify({'success': False, 'error': 'Item not found'}), 404

        # Calculate days until expiry
        now = datetime.utcnow()
        expiry = item.expiry_date
        if isinstance(expiry, str):
            expiry = datetime.fromisoformat(expiry.replace('Z', '+00:00'))
        days_until_expiry = (expiry - now).days

        if days_until_expiry < 0:
            return jsonify({'success': False, 'error': 'Item already expired'}), 400

        success = email_service.send_expiry_alert(item, days_until_expiry)
        return jsonify({'success': success})

    except Exception as e:
        print(f"Error sending expiry alert: {str(e)}")
        return jsonify({'success': False, 'error': str(e)}), 500

@alerts_bp.route('/email-alerts/send-daily-report', methods=['POST'])
def send_daily_report():
    """Send daily expiry report"""
    try:
        success = email_service.send_daily_report()
        return jsonify({'success': success})

    except Exception as e:
        print(f"Error sending daily report: {str(e)}")
        return jsonify({'success': False, 'error': str(e)}), 500

@alerts_bp.route('/email-alerts/send-batch', methods=['POST'])
def send_batch_expiry_alerts():
    """Send expiry alerts for multiple items"""
    try:
        # Get items expiring within 14 days
        cutoff_date = datetime.utcnow() + timedelta(days=14)
        expiring_items = Item.query.filter(
            Item.expiry_date <= cutoff_date,
            Item.expiry_date >= datetime.utcnow()
        ).all()

        sent_count = email_service.send_batch_expiry_alerts(expiring_items)
        return jsonify({'success': True, 'sentCount': sent_count})

    except Exception as e:
        print(f"Error sending batch alerts: {str(e)}")
        return jsonify({'success': False, 'error': str(e)}), 500

@alerts_bp.route('/email-config/test', methods=['POST'])
def test_email_connection():
    """Test email connection"""
    try:
        success = email_service.test_email_connection()
        return jsonify({'success': success})

    except Exception as e:
        print(f"Error testing email connection: {str(e)}")
        return jsonify({'success': False, 'error': str(e)}), 500

@alerts_bp.route('/email-alerts/send-test', methods=['POST'])
def send_test_email():
    """Send a test email"""
    try:
        test_item = {
            'name': 'Test Product',
            'batch_number': 'TEST-001',
            'sector': 'Test',
            'category': 'Test Category',
            'location': 'Test Location',
            'storage_type': 'shelf',
            'supplier': 'Test Supplier',
            'expiry_date': datetime.utcnow() + timedelta(days=7)
        }
        success = email_service.send_expiry_alert(test_item, 7)
        return jsonify({'success': success})

    except Exception as e:
        print(f"Error sending test email: {str(e)}")
        return jsonify({'success': False, 'error': str(e)}), 500

@alerts_bp.route('/email-alerts', methods=['GET'])
def get_email_alerts():
    """Get email alerts history"""
    try:
        alerts = EmailAlert.query.order_by(EmailAlert.sent_at.desc()).limit(100).all()
        return jsonify({
            'success': True,
            'data': [alert.to_dict() for alert in alerts]
        })

    except Exception as e:
        print(f"Error fetching email alerts: {str(e)}")
        return jsonify({'success': False, 'error': str(e)}), 500
