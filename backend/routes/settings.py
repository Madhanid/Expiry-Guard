from flask import Blueprint, request, jsonify
from models import db, EmailConfig, NotificationSettings

settings_bp = Blueprint('settings', __name__)

@settings_bp.route('/email-config', methods=['GET'])
def get_email_config():
    """Get email configuration"""
    try:
        config = EmailConfig.query.first()
        if not config:
            config = EmailConfig()
            db.session.add(config)
            db.session.commit()
        return jsonify({'success': True, 'data': config.to_dict()})
    except Exception as e:
        print(f"Error fetching email config: {str(e)}")
        return jsonify({'success': False, 'error': str(e)}), 500

@settings_bp.route('/email-config', methods=['PUT'])
def update_email_config():
    """Update email configuration"""
    try:
        data = request.get_json()
        config = EmailConfig.query.first()
        if not config:
            config = EmailConfig()
            db.session.add(config)

        config.smtp_server = data.get('smtpServer', config.smtp_server)
        config.smtp_port = data.get('smtpPort', config.smtp_port)
        config.email = data.get('email', config.email)
        config.password = data.get('password', config.password)
        config.enabled = data.get('enabled', config.enabled)

        db.session.commit()
        return jsonify({'success': True, 'data': config.to_dict()})
    except Exception as e:
        print(f"Error updating email config: {str(e)}")
        return jsonify({'success': False, 'error': str(e)}), 500

@settings_bp.route('/notification-settings', methods=['GET'])
def get_notification_settings():
    """Get notification settings"""
    try:
        settings = NotificationSettings.query.first()
        if not settings:
            settings = NotificationSettings()
            db.session.add(settings)
            db.session.commit()
        return jsonify({'success': True, 'data': settings.to_dict()})
    except Exception as e:
        print(f"Error fetching notification settings: {str(e)}")
        return jsonify({'success': False, 'error': str(e)}), 500

@settings_bp.route('/notification-settings', methods=['PUT'])
def update_notification_settings():
    """Update notification settings"""
    try:
        data = request.get_json()
        settings = NotificationSettings.query.first()
        if not settings:
            settings = NotificationSettings()
            db.session.add(settings)

        settings.email_enabled = data.get('emailEnabled', settings.email_enabled)
        settings.email_recipients = str(data.get('emailRecipients', settings.email_recipients))
        settings.alert_thresholds_critical = data.get('alertThresholds', {}).get('critical', settings.alert_thresholds_critical)
        settings.alert_thresholds_warning = data.get('alertThresholds', {}).get('warning', settings.alert_thresholds_warning)
        settings.alert_thresholds_info = data.get('alertThresholds', {}).get('info', settings.alert_thresholds_info)
        settings.daily_report_enabled = data.get('dailyReportEnabled', settings.daily_report_enabled)
        settings.weekly_report_enabled = data.get('weeklyReportEnabled', settings.weekly_report_enabled)

        db.session.commit()
        return jsonify({'success': True, 'data': settings.to_dict()})
    except Exception as e:
        print(f"Error updating notification settings: {str(e)}")
        return jsonify({'success': False, 'error': str(e)}), 500
