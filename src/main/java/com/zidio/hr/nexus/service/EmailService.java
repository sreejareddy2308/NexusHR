package com.zidio.hr.nexus.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientResponseException;

import java.util.List;
import java.util.Map;

@Slf4j
@Service
@RequiredArgsConstructor
public class EmailService {

    private final JavaMailSender mailSender;

    private final RestClient restClient = RestClient.create();

    @Value("${spring.mail.username:}")
    private String senderEmail;

    @Value("${app.mail.provider:smtp}")
    private String mailProvider;

    @Value("${resend.api-key:}")
    private String resendApiKey;

    @Value("${resend.from:}")
    private String resendFrom;

    public void sendEmail(
            String recipient,
            String subject,
            String content
    ) {

        if (recipient == null || recipient.isBlank()) {
            throw new IllegalArgumentException(
                    "Recipient email is required"
            );
        }

        if (subject == null || subject.isBlank()) {
            throw new IllegalArgumentException(
                    "Email subject is required"
            );
        }

        if (content == null || content.isBlank()) {
            throw new IllegalArgumentException(
                    "Email content is required"
            );
        }

        if ("resend".equalsIgnoreCase(mailProvider)) {
            sendUsingResend(recipient.trim(), subject, content);
        } else {
            sendUsingSmtp(recipient.trim(), subject, content);
        }
    }

    private void sendUsingSmtp(
            String recipient,
            String subject,
            String content
    ) {

        SimpleMailMessage message = new SimpleMailMessage();

        if (senderEmail != null && !senderEmail.isBlank()) {
            message.setFrom(senderEmail);
        }

        message.setTo(recipient);
        message.setSubject(subject);
        message.setText(content);

        log.info("Sending email using SMTP to {}", recipient);

        mailSender.send(message);

        log.info("SMTP email accepted for {}", recipient);
    }

    private void sendUsingResend(
            String recipient,
            String subject,
            String content
    ) {

        if (resendApiKey == null || resendApiKey.isBlank()) {
            throw new IllegalStateException(
                    "RESEND_API_KEY is not configured"
            );
        }

        if (resendFrom == null || resendFrom.isBlank()) {
            throw new IllegalStateException(
                    "RESEND_FROM_EMAIL is not configured"
            );
        }

        try {

            restClient.post()
                    .uri("https://api.resend.com/emails")
                    .contentType(MediaType.APPLICATION_JSON)
                    .header(
                            "Authorization",
                            "Bearer " + resendApiKey
                    )
                    .body(Map.of(
                            "from", resendFrom,
                            "to", List.of(recipient),
                            "subject", subject,
                            "text", content
                    ))
                    .retrieve()
                    .toBodilessEntity();

            log.info(
                    "Resend API accepted email for {}",
                    recipient
            );

        } catch (RestClientResponseException ex) {

            log.error(
                    "Resend API rejected email. HTTP status: {}, response: {}",
                    ex.getStatusCode(),
                    ex.getResponseBodyAsString()
            );

            throw new IllegalStateException(
                    "Email delivery request failed through Resend",
                    ex
            );

        } catch (Exception ex) {

            log.error(
                    "Unable to send email through Resend",
                    ex
            );

            throw new IllegalStateException(
                    "Unable to connect to Resend email service",
                    ex
            );
        }
    }

    public void sendWelcomeEmail(String employeeEmail) {

        String subject = "Welcome to NexusHR!";

        String content =
                "Hello,\n\n" +
                        "Welcome to NexusHR!\n\n" +
                        "Your employee account is now active. " +
                        "You can log in and explore your employee dashboard.\n\n" +
                        "We are happy to have you with us.\n\n" +
                        "Regards,\n" +
                        "NexusHR Team";

        sendEmail(employeeEmail, subject, content);
    }
}