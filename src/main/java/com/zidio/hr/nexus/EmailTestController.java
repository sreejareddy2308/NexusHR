package com.zidio.hr.nexus;

import com.zidio.hr.nexus.service.EmailService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/test")
@RequiredArgsConstructor
public class EmailTestController {

    private final EmailService emailService;

    @PostMapping("/email")
    @PreAuthorize("hasAnyRole('ADMIN', 'HR_MANAGER')")
    public ResponseEntity<String> testEmail(
            @RequestParam String to) {

        emailService.sendEmail(
                to,
                "NexusHR Email Test",
                "Hello!\n\n" +
                        "This is a test email from NexusHR.\n\n" +
                        "Regards,\nNexusHR Team"
        );

        return ResponseEntity.ok(
                "Test email sent successfully to " + to
        );
    }
}