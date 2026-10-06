<!DOCTYPE html>
<html lang="en" xmlns="http://www.w3.org/1999/xhtml">

<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta http-equiv="X-UA-Compatible" content="IE=edge">
    <title>{{ config('app.name') }}</title>
    <style>
        /* Reset */
        * { box-sizing: border-box; }
        body, table, td, a { -webkit-text-size-adjust: 100%; -ms-text-size-adjust: 100%; }
        table, td { mso-table-lspace: 0pt; mso-table-rspace: 0pt; }
        img { border: 0; height: auto; line-height: 100%; outline: none; text-decoration: none; -ms-interpolation-mode: bicubic; }
        /* Responsive */
        @media only screen and (max-width: 620px) {
            .email-wrapper  { width: 100% !important; }
            .email-container { width: 100% !important; }
            .content-cell   { padding: 28px 20px !important; }
            .header-cell    { padding: 28px 20px !important; }
            .footer-cell    { padding: 20px 20px !important; }
            .header-logo    { max-height: 44px !important; }
            h1.site-name    { font-size: 18px !important; }
        }
    </style>
</head>

<body style="margin:0; padding:0; background-color:#f0f4f8; font-family: 'Segoe UI', Arial, sans-serif;">

    {{-- Outer wrapper --}}
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#f0f4f8; padding: 32px 16px;">
        <tr>
            <td align="center" valign="top">

                {{-- Email container --}}
                <table role="presentation" class="email-container" width="600" cellpadding="0" cellspacing="0" border="0" style="background:#ffffff; border-radius:16px; overflow:hidden; box-shadow:0 4px 24px rgba(0,0,0,0.09); max-width:600px;">

                    {{-- ══ HEADER ══ --}}
                    <tr>
                        <td class="header-cell" align="left" valign="middle"
                            style="padding:15px 40px; background: linear-gradient(135deg, #9bb9d6 0%, #8caed0 60%, #8caacb 100%); border-radius:16px 16px 0 0;">
                            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                                <tr>
                                    <td valign="middle" style="padding-right:16px; width:1%;">
                                        <img class="header-logo" src="{{ asset('uploads/app/mail_logo.jpeg')}}" alt="vaidikalaya"  style="max-height:52px; width:auto; display:block; border-radius:8px;">
                                    </td>
                                </tr>
                            </table>
                        </td>
                    </tr>

                    {{-- ══ ACCENT LINE ══ --}}
                    <tr>
                        <td height="4" style="background: linear-gradient(90deg, #0f3257, #6366f1, #0f3257); font-size:0; line-height:0;">&#8203;</td>
                    </tr>

                    {{-- ══ BODY ══ --}}
                    <tr>
                        <td class="content-cell" style="padding:10px 40px 10px 40px; color:#1e293b; font-size:15px; line-height:1.7;">
                            @yield('content')
                        </td>
                    </tr>

                    {{-- ══ DIVIDER ══ --}}
                    <tr>
                        <td style="padding:0 40px;">
                            <div style="border-top:1px solid #e2e8f0; font-size:0; line-height:0;">&#8203;</div>
                        </td>
                    </tr>

                    {{-- ══ FOOTER ══ --}}
                    <tr>
                        <td class="footer-cell" style="padding:20px 40px 20px 40px; background:#f8fafc; border-radius:0 0 16px 16px; text-align:center;">
                            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                                <tr>
                                    <td align="center" style="font-size:12px; color:#94a3b8; line-height:1.6;">
                                        <strong style="color:#64748b;">{{ config('settings.site_name', config('app.name')) }}</strong><br>
                                        © {{ date('Y') }} {{ config('app.name') }}. All rights reserved.<br>
                                        <span style="font-size:11px; color:#cbd5e1;">This is an automated email. Please do not reply to this message.</span>
                                    </td>
                                </tr>
                            </table>
                        </td>
                    </tr>

                </table>
                {{-- end email container --}}

                {{-- Bottom spacing --}}
                <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                    <tr><td height="24" style="font-size:0; line-height:0;">&#8203;</td></tr>
                </table>

            </td>
        </tr>
    </table>

</body>

</html>