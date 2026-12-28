<?php

namespace App\Modules\Careers\Mail;

use App\Modules\Careers\Models\JobApplication;
use Illuminate\Mail\Mailable;
use Illuminate\Queue\SerializesModels;

class ApplicationReceivedMail extends Mailable
{
    use SerializesModels;

    public function __construct(public JobApplication $application) {}

    public function build(): self
    {
        $job = $this->application->jobOpening;

        return $this
            ->subject('We received your application for '.$this->application->name)
            ->view('careers.application-received', [
                'application' => $this->application,
                'job' => $job,
            ]);
    }
}