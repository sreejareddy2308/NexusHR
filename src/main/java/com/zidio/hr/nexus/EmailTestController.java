package com.zidio.hr.nexus;

import com.zidio.hr.nexus.service.EmailService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/test")
public class EmailTestController {

    private final EmailService emailService;

    public EmailTestController(EmailService emailService) {
        this.emailService = emailService;
    }

    @PostMapping("/email")
    public ResponseEntity<String> testEmail(
            @RequestParam String to) {

        emailService.sendEmail(
                to,
                "NexusHR Email Test",
                "Hello!\n\n" +
                        "This is a test email from NexusHR.\n\n" +
                        "Gmail SMTP is working successfully.\n\n" +
                        "Regards,\nNexusHR Team"
        );

        return ResponseEntity.ok(
                "Test email sent successfully to " + to
        );
    }
}