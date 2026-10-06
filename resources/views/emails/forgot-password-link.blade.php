@extends('layouts.mail')

@section('content')
    @php
        $siteName = config('settings.site_name', config('app.name'));
        $linkExpiryMinutes = $linkExpiryMinutes ?? 30;
    @endphp

    <p style="margin:0 0 20px; font-size:16px; font-weight:600; color:#0f172a; line-height:1.5;">
        Hello,
    </p>

    <p style="margin:0 0 8px; font-size:12px; font-weight:600; color:#6366f1; text-transform:uppercase; letter-spacing:0.6px;">
        Password reset
    </p>

    <h2 style="margin:0 0 16px; font-size:22px; font-weight:700; color:#0f172a; line-height:1.35;">
        Reset your admin account password
    </h2>

    <p style="margin:0 0 24px; color:#475569; font-size:15px; line-height:1.7;">
        We received a request to reset the password for your account on {{ $siteName }}.
        Click the button below to choose a new password. This link can only be used once.
    </p>

    {{-- CTA button --}}
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-bottom:28px;">
        <tr>
            <td align="center">
                <a href="{{ $resetUrl }}"
                    target="_blank"
                    rel="noopener noreferrer"
                    style="display:inline-block; padding:14px 32px; background:linear-gradient(135deg, #0f3257 0%, #244677 100%); color:#ffffff; font-size:15px; font-weight:700; text-decoration:none; border-radius:10px; box-shadow:0 4px 14px rgba(15,50,87,0.25);">
                    Reset password
                </a>
            </td>
        </tr>
    </table>

    <p style="margin:0 0 12px; font-size:13px; color:#64748b; line-height:1.6;">
        If the button does not work, copy and paste this link into your browser:
    </p>
    <p style="margin:0 0 24px; font-size:12px; word-break:break-all; line-height:1.6;">
        <a href="{{ $resetUrl }}" target="_blank" rel="noopener noreferrer" style="color:#244677; text-decoration:underline;">
            {{ $resetUrl }}
        </a>
    </p>

    {{-- Important info --}}
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-bottom:8px;">
        <tr>
            <td style="padding:16px 18px; background:#fffbeb; border:1px solid #fde68a; border-left:4px solid #f59e0b; border-radius:8px;">
                <p style="margin:0 0 6px; font-size:13px; font-weight:700; color:#92400e;">
                    Important
                </p>
                <p style="margin:0; font-size:14px; color:#78350f; line-height:1.6;">
                    This link expires in {{ $linkExpiryMinutes }} minutes and works only once.
                    Do not share it with anyone. If you did not request a password reset on {{ $siteName }},
                    you can safely ignore this email — your password will stay the same.
                </p>
            </td>
        </tr>
    </table>

    <p style="margin:20px 0 0; font-size:13px; color:#94a3b8; line-height:1.6;">
        For security, after resetting your password you may need to sign in again on all devices.
    </p>
@endsection
