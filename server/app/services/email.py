"""Email delivery for lead forwarding to website-only clients."""
import logging
import smtplib
from email.mime.multipart import MIMEMultipart
from email.mime.text import MIMEText

from app.core.config import settings

logger = logging.getLogger(__name__)


async def send_lead_email(
    to: str,
    customer_name: str,
    customer_phone: str,
    customer_email: str | None,
    trade_type: str,
    message: str,
    business_name: str,
) -> None:
    """Forward a website contact form submission to the business owner's email."""
    if not settings.smtp_host or not settings.smtp_user:
        logger.warning("SMTP not configured — skipping lead email to %s", to)
        return

    subject = f"📥 New lead from your website — {customer_name}"

    html = f"""
    <div style="font-family: 'Inter', Arial, sans-serif; max-width: 560px; margin: 0 auto; background: #f8fafc; padding: 24px;">
      <div style="background: white; border-radius: 16px; overflow: hidden; border: 1px solid #e2e8f0;">

        <div style="background: linear-gradient(135deg, #0f172a, #1e3a8a); padding: 28px 32px;">
          <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 8px;">
            <div style="width: 28px; height: 28px; background: #2563eb; border-radius: 6px; display: inline-flex; align-items: center; justify-content: center; font-weight: 900; font-size: 14px; color: white;">S</div>
            <span style="color: white; font-weight: 700; font-size: 16px;">ServiSend</span>
          </div>
          <h1 style="color: white; font-size: 22px; font-weight: 800; margin: 0; letter-spacing: -0.02em;">New lead from your website</h1>
          <p style="color: rgba(255,255,255,0.6); font-size: 14px; margin: 6px 0 0;">{business_name}</p>
        </div>

        <div style="padding: 28px 32px;">
          <table style="width: 100%; border-collapse: collapse;">
            <tr>
              <td style="padding: 10px 0; border-bottom: 1px solid #f1f5f9; font-size: 12px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; color: #94a3b8; width: 120px;">Name</td>
              <td style="padding: 10px 0; border-bottom: 1px solid #f1f5f9; font-size: 15px; font-weight: 600; color: #0f172a;">{customer_name}</td>
            </tr>
            <tr>
              <td style="padding: 10px 0; border-bottom: 1px solid #f1f5f9; font-size: 12px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; color: #94a3b8;">Phone</td>
              <td style="padding: 10px 0; border-bottom: 1px solid #f1f5f9; font-size: 15px; font-weight: 600; color: #0f172a;"><a href="tel:{customer_phone}" style="color: #2563eb; text-decoration: none;">{customer_phone}</a></td>
            </tr>
            {"" if not customer_email else f'''
            <tr>
              <td style="padding: 10px 0; border-bottom: 1px solid #f1f5f9; font-size: 12px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; color: #94a3b8;">Email</td>
              <td style="padding: 10px 0; border-bottom: 1px solid #f1f5f9; font-size: 15px; font-weight: 600; color: #0f172a;"><a href="mailto:{customer_email}" style="color: #2563eb; text-decoration: none;">{customer_email}</a></td>
            </tr>
            '''}
            <tr>
              <td style="padding: 10px 0; border-bottom: 1px solid #f1f5f9; font-size: 12px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; color: #94a3b8;">Service</td>
              <td style="padding: 10px 0; border-bottom: 1px solid #f1f5f9; font-size: 15px; font-weight: 600; color: #0f172a;">{trade_type.title()}</td>
            </tr>
          </table>

          <div style="margin-top: 20px; background: #f8fafc; border-radius: 10px; padding: 16px 18px; border-left: 4px solid #2563eb;">
            <p style="font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; color: #94a3b8; margin: 0 0 8px;">Message</p>
            <p style="font-size: 14px; color: #374151; line-height: 1.6; margin: 0;">{message}</p>
          </div>

          <div style="margin-top: 24px; padding-top: 20px; border-top: 1px solid #f1f5f9; text-align: center;">
            <p style="font-size: 12px; color: #94a3b8; margin: 0 0 12px;">Want automated SMS follow-ups and a full dashboard?</p>
            <a href="https://servisend.com" style="display: inline-block; background: #2563eb; color: white; font-weight: 700; font-size: 13px; padding: 10px 24px; border-radius: 8px; text-decoration: none;">Upgrade to ServiSend →</a>
          </div>
        </div>

      </div>
      <p style="text-align: center; font-size: 11px; color: #cbd5e1; margin-top: 16px;">Powered by ServiSend · Unsubscribe</p>
    </div>
    """

    msg = MIMEMultipart("alternative")
    msg["Subject"] = subject
    msg["From"] = f"ServiSend Leads <{settings.smtp_from}>"
    msg["To"] = to
    msg.attach(MIMEText(html, "html"))

    try:
        with smtplib.SMTP(settings.smtp_host, settings.smtp_port) as server:
            server.ehlo()
            server.starttls()
            server.login(settings.smtp_user, settings.smtp_password)
            server.sendmail(settings.smtp_from, to, msg.as_string())
        logger.info("Lead email sent to %s", to)
    except Exception as exc:
        logger.warning("Lead email failed for %s: %s", to, exc)
