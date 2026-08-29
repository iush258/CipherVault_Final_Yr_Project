import os
import smtplib
from email.message import EmailMessage


def send_otp_email(to_email: str, otp_code: str):
    # =========================================================
    # SMTP CONFIGURATION
    # =========================================================

    smtp_host = os.getenv("SMTP_HOST")
    smtp_port = int(os.getenv("SMTP_PORT", "587"))
    smtp_user = os.getenv("SMTP_USERNAME")
    smtp_password = os.getenv("SMTP_PASSWORD")
    sender_email = os.getenv("SMTP_FROM_EMAIL")

    if not smtp_host:
        raise ValueError("SMTP_HOST is not configured")

    if not smtp_user:
        raise ValueError("SMTP_USERNAME is not configured")

    if not smtp_password:
        raise ValueError("SMTP_PASSWORD is not configured")

    if not sender_email:
        raise ValueError("SMTP_FROM_EMAIL is not configured")

    # =========================================================
    # EMAIL MESSAGE
    # =========================================================

    msg = EmailMessage()

    msg["Subject"] = "Your CipherVault verification code"
    msg["From"] = f"CipherVault <{sender_email}>"
    msg["To"] = to_email

    # =========================================================
    # PLAIN TEXT FALLBACK
    # =========================================================

    msg.set_content(
        f"""
CipherVault

VERIFY YOUR EMAIL

Your verification code is:

{otp_code}

This code will expire in 10 minutes.

For your security, never share this code with anyone.
CipherVault will never ask you for your verification code.

If you did not request this code, you can safely ignore this email.

© 2026 CipherVault. All rights reserved.
"""
    )

    # =========================================================
    # HTML EMAIL
    # =========================================================

    html_content = f"""\
<!DOCTYPE html>

<html lang="en">

<head>

    <meta charset="UTF-8">

    <meta name="viewport"
          content="width=device-width, initial-scale=1.0">

    <meta name="color-scheme"
          content="dark">

    <meta name="supported-color-schemes"
          content="dark">

    <title>CipherVault Verification</title>

</head>


<body style="
    margin:0;
    padding:0;
    background-color:#08080d;
    font-family:
        -apple-system,
        BlinkMacSystemFont,
        'Segoe UI',
        Arial,
        Helvetica,
        sans-serif;
">


<!-- =========================================================
     OUTER BACKGROUND
========================================================= -->

<table width="100%"
       cellpadding="0"
       cellspacing="0"
       border="0"
       style="
           width:100%;
           background-color:#08080d;
           padding:45px 15px;
       ">

<tr>

<td align="center">


<!-- =========================================================
     MAIN CARD
========================================================= -->

<table width="480"
       cellpadding="0"
       cellspacing="0"
       border="0"
       style="
           width:100%;
           max-width:480px;
           background-color:#111118;
           border:1px solid #292934;
           border-radius:20px;
           overflow:hidden;
       ">


<!-- =========================================================
     HEADER
========================================================= -->

<tr>

<td align="center"
    style="
        padding:32px 25px 30px;
        background-color:#15121d;
        border-bottom:1px solid #292934;
    ">


    <!-- CLOUD ICON
         Gmail-safe: No SVG / external image
    -->

    <table cellpadding="0"
           cellspacing="0"
           border="0"
           align="center">

        <tr>

            <td align="center"
                style="
                    width:68px;
                    height:68px;
                    background-color:#211936;
                    border:1px solid #7045a5;
                    border-radius:20px;
                    text-align:center;
                    vertical-align:middle;
                ">

                <span style="
                    font-family:Arial,Helvetica,sans-serif;
                    font-size:36px;
                    line-height:68px;
                    color:#b98cff;
                ">
                    ☁
                </span>

            </td>

        </tr>

    </table>


    <!-- BRAND NAME -->

    <div style="
        margin-top:15px;
        font-size:25px;
        line-height:30px;
        font-weight:700;
        letter-spacing:-0.5px;
        color:#f3f3f6;
    ">

        Cipher<span style="color:#a970ff;">Vault</span>

    </div>


    <!-- TAGLINE -->

    <div style="
        margin-top:7px;
        color:#777784;
        font-size:10px;
        line-height:15px;
        font-weight:600;
        letter-spacing:2px;
        text-transform:uppercase;
    ">

        Zero-Knowledge Secure Storage

    </div>


</td>

</tr>


<!-- =========================================================
     CONTENT
========================================================= -->

<tr>

<td style="
    padding:38px 35px 34px;
">


    <!-- VERIFICATION BADGE -->

    <table cellpadding="0"
           cellspacing="0"
           border="0">

        <tr>

            <td style="
                padding:6px 12px;
                background-color:#1d1729;
                border:1px solid #39294e;
                border-radius:20px;
                color:#b98cff;
                font-size:10px;
                line-height:14px;
                font-weight:700;
                letter-spacing:1px;
            ">

                EMAIL VERIFICATION

            </td>

        </tr>

    </table>


    <!-- HEADING -->

    <h1 style="
        margin:18px 0 10px;
        padding:0;
        color:#f5f5f7;
        font-size:28px;
        line-height:34px;
        font-weight:700;
        letter-spacing:-0.8px;
    ">

        Verify your email

    </h1>


    <!-- DESCRIPTION -->

    <p style="
        margin:0 0 28px;
        padding:0;
        color:#92929d;
        font-size:14px;
        line-height:22px;
    ">

        Enter the verification code below to confirm
        your email address and continue securely with
        CipherVault.

    </p>


    <!-- =====================================================
         OTP BOX
    ====================================================== -->

    <table width="100%"
           cellpadding="0"
           cellspacing="0"
           border="0">

        <tr>

            <td align="center"
                style="
                    padding:22px 15px;
                    background-color:#0b0b10;
                    border:1px solid #68439a;
                    border-radius:14px;
                ">


                <!-- LABEL -->

                <div style="
                    margin-bottom:13px;
                    color:#686875;
                    font-size:10px;
                    line-height:14px;
                    font-weight:700;
                    letter-spacing:2px;
                ">

                    VERIFICATION CODE

                </div>


                <!-- OTP -->

                <div style="
                    color:#b98cff;
                    font-size:34px;
                    line-height:40px;
                    font-weight:700;
                    letter-spacing:9px;
                    padding-left:9px;
                ">

                    {otp_code}

                </div>


            </td>

        </tr>

    </table>


    <!-- =====================================================
         EXPIRATION INFORMATION
    ====================================================== -->

    <table width="100%"
           cellpadding="0"
           cellspacing="0"
           border="0"
           style="
               margin-top:22px;
           ">

        <tr>


            <!-- CLOCK -->

            <td width="46"
                valign="top">

                <table cellpadding="0"
                       cellspacing="0"
                       border="0">

                    <tr>

                        <td align="center"
                            valign="middle"
                            style="
                                width:34px;
                                height:34px;
                                background-color:#1c1627;
                                border-radius:50%;
                                color:#b98cff;
                                font-size:19px;
                                line-height:34px;
                            ">

                            ◷

                        </td>

                    </tr>

                </table>

            </td>


            <!-- EXPIRATION TEXT -->

            <td valign="middle">

                <div style="
                    color:#eeeeef;
                    font-size:13px;
                    line-height:18px;
                    font-weight:600;
                ">

                    Code expires in 10 minutes

                </div>

                <div style="
                    margin-top:4px;
                    color:#70707b;
                    font-size:11px;
                    line-height:16px;
                ">

                    Request a new code if this one expires.

                </div>

            </td>


        </tr>

    </table>


    <!-- =====================================================
         SECURITY NOTICE
    ====================================================== -->

    <table width="100%"
           cellpadding="0"
           cellspacing="0"
           border="0"
           style="
               margin-top:25px;
           ">

        <tr>

            <td style="
                padding:17px;
                background-color:#0d0d12;
                border:1px solid #272730;
                border-radius:12px;
            ">


                <!-- TITLE -->

                <div style="
                    margin-bottom:7px;
                    color:#eeeeef;
                    font-size:12px;
                    line-height:17px;
                    font-weight:600;
                ">

                    Keep your code private

                </div>


                <!-- MESSAGE -->

                <div style="
                    color:#74747f;
                    font-size:11px;
                    line-height:18px;
                ">

                    Never share this verification code with anyone.
                    CipherVault will never ask you for your OTP.

                </div>


            </td>

        </tr>

    </table>


    <!-- =====================================================
         CTA BUTTON
    ====================================================== -->

    <table cellpadding="0"
           cellspacing="0"
           border="0"
           align="center"
           style="
               margin-top:28px;
           ">

        <tr>

            <td align="center"
                style="
                    background-color:#7c3aed;
                    border-radius:10px;
                ">

                <a href="#"
                   style="
                       display:inline-block;
                       padding:13px 30px;
                       color:#ffffff;
                       text-decoration:none;
                       font-size:13px;
                       line-height:18px;
                       font-weight:600;
                   ">

                    Continue to CipherVault

                </a>

            </td>

        </tr>

    </table>


</td>

</tr>


<!-- =========================================================
     FOOTER
========================================================= -->

<tr>

<td align="center"
    style="
        padding:24px 30px;
        background-color:#0b0b0f;
        border-top:1px solid #24242d;
    ">


    <!-- IGNORE MESSAGE -->

    <div style="
        color:#5b5b66;
        font-size:10px;
        line-height:17px;
    ">

        Didn't request this verification code?<br>

        You can safely ignore this email.

    </div>


    <!-- COPYRIGHT -->

    <div style="
        margin-top:12px;
        color:#45454f;
        font-size:10px;
        line-height:15px;
    ">

        © 2026 CipherVault · Secure by design

    </div>


</td>

</tr>


</table>


<!-- =========================================================
     AUTOMATED EMAIL TEXT
========================================================= -->

<div style="
    margin-top:18px;
    color:#41414b;
    font-size:10px;
    line-height:15px;
    text-align:center;
">

    This is an automated security email.
    Please do not reply.

</div>


</td>

</tr>

</table>


</body>

</html>
"""

    # =========================================================
    # ADD HTML VERSION
    # =========================================================

    msg.add_alternative(
        html_content,
        subtype="html"
    )

    # =========================================================
    # SEND EMAIL
    # =========================================================

    with smtplib.SMTP(
        smtp_host,
        smtp_port
    ) as server:

        server.starttls()

        server.login(
            smtp_user,
            smtp_password
        )

        server.send_message(msg)