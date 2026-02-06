import os
import random
import string
from datetime import datetime, timedelta
from twilio.rest import Client
from twilio.base.exceptions import TwilioRestException
import logging

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

class OTPManager:
    def __init__(self):
        self.twilio_account_sid = os.getenv('TWILIO_ACCOUNT_SID')
        self.twilio_auth_token = os.getenv('TWILIO_AUTH_TOKEN')
        self.twilio_phone_number = os.getenv('TWILIO_PHONE_NUMBER')
        self.otp_expiry_minutes = 10  # OTP expires in 10 minutes
        
        # Initialize Twilio client if credentials are available
        self.twilio_client = None
        if all([self.twilio_account_sid, self.twilio_auth_token, self.twilio_phone_number]):
            try:
                self.twilio_client = Client(self.twilio_account_sid, self.twilio_auth_token)
            except Exception as e:
                logger.error(f"Failed to initialize Twilio client: {str(e)}")
    
    def generate_otp(self, length=6):
        """Generate a random numeric OTP of specified length"""
        return ''.join(random.choices(string.digits, k=length))
    
    def get_otp_expiry(self):
        """Get the expiry datetime for the OTP"""
        return datetime.utcnow() + timedelta(minutes=self.otp_expiry_minutes)
    
    def send_otp_sms(self, phone_number, otp):
        """Send OTP via SMS using Twilio"""
        if not self.twilio_client:
            logger.error("Twilio client not initialized. Check your Twilio credentials.")
            return False
            
        try:
            message = self.twilio_client.messages.create(
                body=f"Your OTP for password reset is: {otp}. Valid for {self.otp_expiry_minutes} minutes.",
                from_=self.twilio_phone_number,
                to=phone_number
            )
            logger.info(f"OTP sent to {phone_number}. Message SID: {message.sid}")
            return True
        except TwilioRestException as e:
            logger.error(f"Failed to send OTP via Twilio: {str(e)}")
            return False
        except Exception as e:
            logger.error(f"Unexpected error sending OTP: {str(e)}")
            return False
    
    def is_otp_expired(self, otp_expiry):
        """Check if OTP has expired"""
        if not otp_expiry:
            return True
        return datetime.utcnow() > otp_expiry

# Create a singleton instance
otp_manager = OTPManager()
