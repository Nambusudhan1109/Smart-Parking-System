# 📧 SmartPark Karur Email Setup Guide

This guide will help you set up the `smartparkingkarur@gmail.com` email account to send automated receipts to users.

## 🚀 Quick Setup Steps

### 1. Create EmailJS Account

1. Go to [EmailJS.com](https://www.emailjs.com/)
2. Sign up for a free account
3. Verify your email address

### 2. Configure Gmail Service

1. In EmailJS dashboard, go to **Services**
2. Click **Add Service**
3. Select **Gmail**
4. Configure:
   - Service Name: `SmartPark Karur Gmail`
   - Service ID: `service_smartpark_karur`
   - Gmail Account: `smartparkingkarur@gmail.com`
5. Follow OAuth authorization for Gmail access
6. Test the connection

### 3. Create Email Template

1. Go to **Templates** in EmailJS dashboard
2. Click **Create Template**
3. Template ID: `template_karur_receipt`
4. Use this template content:

```html
<!DOCTYPE html>
<html>
<head>
    <style>
        body { font-family: Arial, sans-serif; color: #333; }
        .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 20px; text-align: center; }
        .content { padding: 20px; }
        .receipt-box { background: #f8f9fa; border-left: 4px solid #007bff; padding: 15px; margin: 15px 0; }
        .amount { font-size: 24px; font-weight: bold; color: #28a745; }
        .footer { background: #f8f9fa; padding: 15px; text-align: center; font-size: 12px; color: #6c757d; }
    </style>
</head>
<body>
    <div class="header">
        <h1>🅿️ SmartPark Karur</h1>
        <p>Payment Receipt Confirmation</p>
    </div>
    
    <div class="content">
        <h2>Dear {{to_name}},</h2>
        
        <p>Thank you for choosing SmartPark Karur! Your parking reservation has been confirmed.</p>
        
        <div class="receipt-box">
            <h3>📄 Receipt Details</h3>
            <p><strong>Receipt ID:</strong> {{receipt_id}}</p>
            <p><strong>Transaction ID:</strong> {{transaction_id}}</p>
            <p><strong>Date & Time:</strong> {{timestamp}}</p>
        </div>
        
        <div class="receipt-box">
            <h3>🚗 Parking Information</h3>
            <p><strong>Location:</strong> {{location}}</p>
            <p><strong>Parking Spot:</strong> {{spot_id}}</p>
            <p><strong>Duration:</strong> {{duration}} hours</p>
        </div>
        
        <div class="receipt-box">
            <h3>💰 Payment Summary</h3>
            <p class="amount">Amount Paid: {{amount}}</p>
            <p><strong>Payment Method:</strong> {{payment_method}}</p>
            <p><strong>Status:</strong> ✅ CONFIRMED</p>
        </div>
        
        <div class="receipt-box">
            <h3>👤 Customer Information</h3>
            <p><strong>Name:</strong> {{customer_name}}</p>
            <p><strong>Email:</strong> {{customer_email}}</p>
            <p><strong>Phone:</strong> {{customer_phone}}</p>
        </div>
        
        <p><strong>📍 Your parking spot has been reserved successfully!</strong></p>
        <p>Please keep this receipt for your records and show it to parking attendants if required.</p>
    </div>
    
    <div class="footer">
        <p>For support or inquiries, contact us at: {{support_email}}</p>
        <p>{{company_name}} | {{company_address}}</p>
        <p>This is an automated email from SmartPark Karur system.</p>
    </div>
</body>
</html>
```

### 4. Get Configuration Keys

1. Go to **Account** in EmailJS dashboard
2. Copy your **Public Key** (starts with 'pub_')
3. Note your **Service ID**: `service_smartpark_karur`
4. Note your **Template ID**: `template_karur_receipt`

### 5. Update Application Configuration

Replace the demo credentials in `/services/emailService.ts`:

```typescript
private emailJSConfig = {
  serviceId: 'service_smartpark_karur',  // Your actual service ID
  templateId: 'template_karur_receipt',  // Your actual template ID
  publicKey: 'YOUR_ACTUAL_PUBLIC_KEY'   // Your actual public key from EmailJS
};
```

## 🔐 Gmail App Password Setup (Alternative Method)

If EmailJS OAuth doesn't work, you can use Gmail App Passwords:

1. Enable 2-Factor Authentication on `smartparkingkarur@gmail.com`
2. Go to Google Account Settings > Security
3. Generate App Password for "Mail"
4. Use this password in EmailJS configuration

## 🧪 Testing the Email System

1. Start your development server: `npm run dev`
2. Make a test booking in the application
3. Enter a valid email address
4. Complete the payment process
5. Check if the email is received

## 📋 Email System Features

Your email system now includes:

✅ **Primary Method**: EmailJS with Gmail SMTP  
✅ **Fallback 1**: FormSubmit.co Web API  
✅ **Fallback 2**: mailto (opens user's email client)  
✅ **Professional sender**: smartparkingkarur@gmail.com  
✅ **HTML formatted receipts** with company branding  
✅ **Multiple delivery methods** for reliability  

## 🛠 Troubleshooting

### Common Issues:

1. **EmailJS fails**: Check public key and service configuration
2. **Gmail blocks emails**: Enable "Less secure app access" or use App Password
3. **FormSubmit.co limits**: Free tier has daily limits
4. **Mailto not working**: Browser security may block automatic email opening

### Debug Steps:

1. Check browser console for error messages
2. Verify all configuration keys are correct
3. Test with your own email first
4. Check spam folders

## 📞 Support

If you need help setting up the email service:
- Check EmailJS documentation: https://www.emailjs.com/docs/
- Gmail SMTP settings: https://support.google.com/mail/answer/7126229
- FormSubmit.co docs: https://formsubmit.co/

---
**Note**: Remember to keep your EmailJS public key secure and never commit sensitive credentials to version control.