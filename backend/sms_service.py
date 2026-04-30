# SMS Service Module for SmartExpiry

import os
import requests
import base64
from datetime import datetime

# SMS Configuration
SMS_CONFIG = {
    'provider': 'mock',  # 'mock', 'clicksend', or 'fast2sms'
    'api_key': os.getenv('SMS_API_KEY', ''),
    'api_secret': os.getenv('SMS_API_SECRET', ''),
    'from_number': os.getenv('SMS_FROM_NUMBER', '+1234567890'),
    'to_number': '+916369031213'  # Target: 6369031213
}

def get_days_until_expiry(expiry_date):
    """Calculate days until expiry"""
    if isinstance(expiry_date, str):
        try:
            expiry_date = datetime.fromisoformat(expiry_date.replace('Z', '+00:00'))
        except:
            return 999
    if isinstance(expiry_date, datetime):
        expiry_date = expiry_date.date()
    now = datetime.utcnow().date()
    diff = expiry_date - now
    return diff.days

def send_sms_via_mock(to_number, message):
    """Mock SMS for testing - simulates sending SMS"""
    print(f"[MOCK SMS] To: {to_number}")
    print(f"[MOCK SMS] Message: {message}")
    return True

def send_sms_via_clicksend(to_number, message):
    """Send SMS via ClickSend API"""
    try:
        url = "https://rest.clicksend.com/v3/sms/send"
        payload = {
            "messages": [{
                "source": "python",
                "from": SMS_CONFIG['from_number'],
                "to": to_number.replace('+', ''),
                "body": message
            }]
        }
        credentials = f"{SMS_CONFIG['api_key']}:{SMS_CONFIG.get('api_secret', '')}"
        encoded = base64.b64encode(credentials.encode()).decode()
        headers = {
            'Authorization': f'Basic {encoded}',
            'Content-Type': 'application/json'
        }
        response = requests.post(url, json=payload, headers=headers)
        if response.status_code in [200, 201]:
            print(f"[SMS] Message sent via ClickSend to {to_number}")
            return True
        print(f"[SMS] ClickSend error: {response.text}")
        return False
    except Exception as e:
        print(f"[SMS] ClickSend error: {str(e)}")
        return False

def send_sms_via_fast2sms(to_number, message):
    """Send SMS via Fast2SMS (free tier available in India)"""
    try:
        url = "https://www.fast2sms.com/dev/bulkV2"
        payload = {
            "sender_id": "FSTSMS",
            "message": message[:160],
            "language": "english",
            "route": "p",
            "numbers": to_number.replace('+91', '').replace('+', '')
        }
        headers = {
            "authorization": SMS_CONFIG['api_key'],
            "Content-Type": "application/json"
        }
        response = requests.post(url, json=payload, headers=headers)
        if response.status_code == 200:
            result = response.json()
            if result.get('return'):
                print(f"[SMS] Message sent via Fast2SMS to {to_number}")
                return True
        print(f"[SMS] Fast2SMS error: {response.text}")
        return False
    except Exception as e:
        print(f"[SMS] Fast2SMS error: {str(e)}")
        return False

def send_sms(to_number, message):
    """Send SMS based on configured provider"""
    provider = SMS_CONFIG.get('provider', 'mock')
    if provider == 'mock':
        return send_sms_via_mock(to_number, message)
    elif provider == 'clicksend':
        return send_sms_via_clicksend(to_number, message)
    elif provider == 'fast2sms':
        return send_sms_via_fast2sms(to_number, message)
    else:
        return send_sms_via_mock(to_number, message)

def generate_sms_body(items):
    """Generate SMS body for expiry alerts"""
    critical = [item for item in items if get_days_until_expiry(item.get('expiryDate', item.get('expiry_date', ''))) <= 3]
    warning = [item for item in items if 4 <= get_days_until_expiry(item.get('expiryDate', item.get('expiry_date', ''))) <= 7]
    body = "SmartExpiry Alert!\n"
    if critical:
        body += f"CRITICAL: {len(critical)} item(s) expiring soon!\n"
        for item in critical[:3]:
            days = get_days_until_expiry(item.get('expiryDate', item.get('expiry_date', '')))
            body += f"- {item.get('name', 'Unknown')}: {days} days\n"
    if warning:
        body += f"WARNING: {len(warning)} item(s) expiring in 4-7 days"
    if not critical and not warning:
        body += "No urgent expiry alerts at this time."
    return body

def get_sms_config():
    """Get SMS config"""
    return SMS_CONFIG

def update_sms_config(new_config):
    """Update SMS config"""
    SMS_CONFIG.update(new_config)
    return SMS_CONFIG
