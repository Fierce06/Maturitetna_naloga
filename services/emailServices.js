const { Resend } = require('resend');

const emailMode = process.env.EMAIL_MODE || 'disabled';

const resend = process.env.RESEND_API_KEY
    ? new Resend(process.env.RESEND_API_KEY)
    : null;

async function sendVerificationEmail(email, token) {
    const verificationUrl =
        `${process.env.APP_BASE_URL || 'http://localhost:3200'}/verify-email?token=${encodeURIComponent(token)}`;

    if (emailMode === 'disabled') {
        return { skipped: true };
    }

    if (emailMode === 'console') {
        console.log('Verification email:', email);
        console.log('Verification link:', verificationUrl);

        return { sent: false, mode: 'console' };
    }

    if (emailMode === 'resend') {
        if (!resend) {
            throw new Error('RESEND_API_KEY is missing.');
        }

        const { data, error } = await resend.emails.send({
            from: process.env.EMAIL_FROM,
            to: [email],
            subject: 'Verify your email address',
            html: `
                <!DOCTYPE html>
        <html>
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Verify your email</title>
        </head>
        <body style="
            margin: 0;
            padding: 40px 15px;
            background-color: #f4f4f5;
            font-family: Arial, Helvetica, sans-serif;
            color: #18181b;
        ">
            <table width="100%" cellpadding="0" cellspacing="0" border="0">
                <tr>
                    <td align="center">
                        <table width="100%" cellpadding="0" cellspacing="0" border="0"
                            style="
                                max-width: 520px;
                                background-color: #ffffff;
                                border-radius: 12px;
                                overflow: hidden;
                                border: 1px solid #e4e4e7;
                            ">

                            <!-- Header -->
                            <tr>
                                <td style="
                                    padding: 28px 35px;
                                    background-color: #18181b;
                                    text-align: center;
                                ">
                                    <h1 style="
                                        margin: 0;
                                        color: #ffffff;
                                        font-size: 24px;
                                        font-weight: 700;
                                        letter-spacing: -0.5px;
                                    ">
                                        YourApp
                                    </h1>
                                </td>
                            </tr>

                            <!-- Content -->
                            <tr>
                                <td style="padding: 40px 35px;">
                                    <h2 style="
                                        margin: 0 0 18px;
                                        font-size: 23px;
                                        color: #18181b;
                                    ">
                                        Verify your email address
                                    </h2>

                                    <p style="
                                        margin: 0 0 15px;
                                        font-size: 15px;
                                        line-height: 1.7;
                                        color: #52525b;
                                    ">
                                        Thanks for creating an account!
                                        We're glad to have you with us.
                                    </p>

                                    <p style="
                                        margin: 0 0 28px;
                                        font-size: 15px;
                                        line-height: 1.7;
                                        color: #52525b;
                                    ">
                                        To finish setting up your account,
                                        please confirm your email address by
                                        clicking the button below.
                                    </p>

                                    <!-- Button -->
                                    <table cellpadding="0" cellspacing="0" border="0"
                                        style="margin: 0 auto 30px;">
                                        <tr>
                                            <td align="center"
                                                style="
                                                    background-color: #18181b;
                                                    border-radius: 8px;
                                                ">
                                                <a href="${verificationUrl}"
                                                    style="
                                                        display: inline-block;
                                                        padding: 15px 32px;
                                                        color: #ffffff;
                                                        text-decoration: none;
                                                        font-size: 15px;
                                                        font-weight: 600;
                                                        border-radius: 8px;
                                                    ">
                                                    Verify email address
                                                </a>
                                            </td>
                                        </tr>
                                    </table>

                                    <p style="
                                        margin: 0 0 12px;
                                        font-size: 13px;
                                        color: #71717a;
                                        line-height: 1.6;
                                    ">
                                        This verification link expires in
                                        <strong>60 minutes</strong>.
                                    </p>

                                    <p style="
                                        margin: 0;
                                        font-size: 13px;
                                        color: #71717a;
                                        line-height: 1.6;
                                    ">
                                        If you didn't create an account,
                                        you can safely ignore this email.
                                    </p>

                                    <hr style="
                                        margin: 30px 0 20px;
                                        border: none;
                                        border-top: 1px solid #e4e4e7;
                                    ">

                                    <p style="
                                        margin: 0;
                                        font-size: 12px;
                                        color: #a1a1aa;
                                        line-height: 1.6;
                                    ">
                                        If the button doesn't work, copy and
                                        paste this link into your browser:
                                    </p>

                                    <p style="
                                        margin: 8px 0 0;
                                        font-size: 12px;
                                        line-height: 1.6;
                                        word-break: break-all;
                                    ">
                                        <a href="${verificationUrl}"
                                            style="color: #52525b;">
                                            ${verificationUrl}
                                        </a>
                                    </p>
                                </td>
                            </tr>

                            <!-- Footer -->
                            <tr>
                                <td style="
                                    padding: 22px 35px;
                                    background-color: #fafafa;
                                    border-top: 1px solid #e4e4e7;
                                    text-align: center;
                                ">
                                    <p style="
                                        margin: 0;
                                        font-size: 12px;
                                        color: #a1a1aa;
                                    ">
                                        &copy; ${new Date().getFullYear()} YourApp.
                                        All rights reserved.
                                    </p>
                                </td>
                            </tr>

                        </table>
                    </td>
                </tr>
            </table>
        </body>
        </html>
            `
        });

        if (error) {
            throw new Error(error.message);
        }

        return { sent: true, id: data.id };
    }

    throw new Error(`Unknown EMAIL_MODE: ${emailMode}`);
}

async function resetPasswordEmail(email, token) {
    const resetUrl =
        `${process.env.APP_BASE_URL || 'http://localhost:3200'}/reset-password?token=${encodeURIComponent(token)}`;

    if (emailMode === 'disabled') {
        return { skipped: true };
    }

    if (emailMode === 'console') {
        console.log('Reset password email:', email);
        console.log('Reset password link:', resetUrl);
        return { sent: false, mode: 'console' };
    }

    
    if (emailMode === 'resend') {
        if (!resend) {
            throw new Error('RESEND_API_KEY is missing.');
        }

        const { data, error } = await resend.emails.send({
            from: process.env.EMAIL_FROM,
            to: [email],
            subject: 'Reset your password',
            html: `
                <!DOCTYPE html>
                <html>
                <head>
                    <meta charset="UTF-8">
                    <meta name="viewport" content="width=device-width, initial-scale=1.0">
                    <title>Reset your password</title>
                </head>
                <body style="
                    margin: 0;
                    padding: 40px 15px;
                    background-color: #f4f4f5;
                    font-family: Arial, Helvetica, sans-serif;
                    color: #18181b;
                ">
                    <table width="100%" cellpadding="0" cellspacing="0" border="0">
                        <tr>
                            <td align="center">
                                <table width="100%" cellpadding="0" cellspacing="0" border="0"
                                    style="
                                        max-width: 520px;
                                        background-color: #ffffff;
                                        border-radius: 12px;
                                        overflow: hidden;
                                        border: 1px solid #e4e4e7;
                                    ">

                                    <!-- Header -->
                                    <tr>
                                        <td style="
                                            padding: 28px 35px;
                                            background-color: #18181b;
                                            text-align: center;
                                        ">
                                            <h1 style="
                                                margin: 0;
                                                color: #ffffff;
                                                font-size: 24px;
                                                font-weight: 700;
                                                letter-spacing: -0.5px;
                                            ">
                                                YourApp
                                            </h1>
                                        </td>
                                    </tr>

                                    <!-- Content -->
                                    <tr>
                                        <td style="padding: 40px 35px;">
                                            <h2 style="
                                                margin: 0 0 18px;
                                                font-size: 23px;
                                                color: #18181b;
                                            ">
                                                Reset your password
                                            </h2>

                                            <p style="
                                                margin: 0 0 15px;
                                                font-size: 15px;
                                                line-height: 1.7;
                                                color: #52525b;
                                            ">
                                                We received a request to reset the
                                                password associated with your account.
                                            </p>

                                            <p style="
                                                margin: 0 0 28px;
                                                font-size: 15px;
                                                line-height: 1.7;
                                                color: #52525b;
                                            ">
                                                Click the button below to choose a
                                                new password and regain access to
                                                your account.
                                            </p>

                                            <!-- Button -->
                                            <table cellpadding="0" cellspacing="0" border="0"
                                                style="margin: 0 auto 30px;">
                                                <tr>
                                                    <td align="center"
                                                        style="
                                                            background-color: #18181b;
                                                            border-radius: 8px;
                                                        ">
                                                        <a href="${resetUrl}"
                                                            style="
                                                                display: inline-block;
                                                                padding: 15px 32px;
                                                                color: #ffffff;
                                                                text-decoration: none;
                                                                font-size: 15px;
                                                                font-weight: 600;
                                                                border-radius: 8px;
                                                            ">
                                                            Reset password
                                                        </a>
                                                    </td>
                                                </tr>
                                            </table>

                                            <p style="
                                                margin: 0 0 12px;
                                                font-size: 13px;
                                                color: #71717a;
                                                line-height: 1.6;
                                            ">
                                                This password reset link expires in
                                                <strong>60 minutes</strong>.
                                            </p>

                                            <p style="
                                                margin: 0;
                                                font-size: 13px;
                                                color: #71717a;
                                                line-height: 1.6;
                                            ">
                                                If you didn't request a password
                                                reset, you can safely ignore this
                                                email. Your password will remain
                                                unchanged.
                                            </p>

                                            <hr style="
                                                margin: 30px 0 20px;
                                                border: none;
                                                border-top: 1px solid #e4e4e7;
                                            ">

                                            <p style="
                                                margin: 0;
                                                font-size: 12px;
                                                color: #a1a1aa;
                                                line-height: 1.6;
                                            ">
                                                If the button doesn't work, copy and
                                                paste this link into your browser:
                                            </p>

                                            <p style="
                                                margin: 8px 0 0;
                                                font-size: 12px;
                                                line-height: 1.6;
                                                word-break: break-all;
                                            ">
                                                <a href="${resetUrl}"
                                                    style="color: #52525b;">
                                                    ${resetUrl}
                                                </a>
                                            </p>
                                        </td>
                                    </tr>

                                    <!-- Footer -->
                                    <tr>
                                        <td style="
                                            padding: 22px 35px;
                                            background-color: #fafafa;
                                            border-top: 1px solid #e4e4e7;
                                            text-align: center;
                                        ">
                                            <p style="
                                                margin: 0;
                                                font-size: 12px;
                                                color: #a1a1aa;
                                            ">
                                                &copy; ${new Date().getFullYear()} YourApp.
                                                All rights reserved.
                                            </p>
                                        </td>
                                    </tr>

                                </table>
                            </td>
                        </tr>
                    </table>
                </body>
                </html>
            `
        });

        if (error) {
            throw new Error(error.message);
        }

        return { sent: true, id: data.id };
    }

    throw new Error(`Unknown EMAIL_MODE: ${emailMode}`);
}


module.exports = { sendVerificationEmail, resetPasswordEmail };
