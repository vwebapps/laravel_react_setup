<?php

namespace App\Mail;

use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Attachment;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class ForgotPasswordMail extends Mailable
{
    use Queueable, SerializesModels;

    public function __construct(
        protected string $resetUrl,
        protected int $linkExpiryMinutes = 30,
    ) {}

    public function envelope(): Envelope
    {
        $siteName = config('settings.site_name', config('app.name'));

        return new Envelope(
            subject: "Reset your password — {$siteName}",
        );
    }

    public function content(): Content
    {
        return new Content(
            view: 'emails.forgot-password-link',
            with: [
                'resetUrl' => $this->resetUrl,
                'linkExpiryMinutes' => $this->linkExpiryMinutes,
            ],
        );
    }

    public function attachments(): array
    {
        return [];
    }
}
