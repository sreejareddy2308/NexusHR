package com.zidio.hr.nexus.service;

import com.zidio.hr.nexus.dto.OnboardingRequest;
import com.zidio.hr.nexus.entity.Employee;
import com.zidio.hr.nexus.entity.Onboarding;
import com.zidio.hr.nexus.entity.OnboardingTask;
import com.zidio.hr.nexus.repository.EmployeeRepository;
import com.zidio.hr.nexus.repository.OnboardingRepository;
import com.zidio.hr.nexus.repository.OnboardingTaskRepository;

import lombok.extern.slf4j.Slf4j;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@Service
@Slf4j
public class OnboardingService {

    private final OnboardingRepository onboardingRepository;
    private final OnboardingTaskRepository taskRepository;
    private final EmployeeRepository employeeRepository;
    private final EmailService emailService;

    public OnboardingService(
            OnboardingRepository onboardingRepository,
            OnboardingTaskRepository taskRepository,
            EmployeeRepository employeeRepository,
            EmailService emailService) {

        this.onboardingRepository = onboardingRepository;
        this.taskRepository = taskRepository;
        this.employeeRepository = employeeRepository;
        this.emailService = emailService;
    }

    // ==========================================
    // CREATE ONBOARDING
    // ==========================================

    @Transactional
    public Onboarding create(OnboardingRequest request) {

        Employee employee = employeeRepository
                .findById(request.getEmployeeId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Employee not found"));

        if (onboardingRepository.existsByEmployee_Id(employee.getId())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Onboarding already exists for this employee");
        }

        Onboarding onboarding = new Onboarding();
        onboarding.setEmployee(employee);
        onboarding.setJoiningDate(request.getJoiningDate());
        onboarding.setStatus("IN_PROGRESS");

        addTask(onboarding, "Submit required documents");
        addTask(onboarding, "Verify employee documents");
        addTask(onboarding, "Sign company policies");
        addTask(onboarding, "Allocate equipment");
        addTask(onboarding, "Complete orientation");

        Onboarding savedOnboarding =
                onboardingRepository.save(onboarding);

        String recipient = getOnboardingRecipient(employee);

        String subject = "NexusHR - Employee Onboarding Started";

        String content =
                "Hello,\n\n" +
                        "Your employee onboarding process has been created.\n\n" +
                        "Employee ID: " + employee.getId() + "\n" +
                        "Joining Date: " + request.getJoiningDate() + "\n" +
                        "Status: IN_PROGRESS\n\n" +
                        "Please log in to NexusHR to review your onboarding tasks.\n\n" +
                        "Regards,\n" +
                        "NexusHR HR Team";

        sendEmailAfterCommit(recipient, subject, content);

        return savedOnboarding;
    }

    private void addTask(Onboarding onboarding, String name) {

        OnboardingTask task = new OnboardingTask();

        task.setTaskName(name);
        task.setMandatory(true);
        task.setStatus("PENDING");

        onboarding.addTask(task);
    }

    // ==========================================
    // GET ALL ONBOARDING
    // ==========================================

    @Transactional(readOnly = true)
    public List<Onboarding> getAll() {

        return onboardingRepository.findAll();
    }

    // ==========================================
    // GET ONBOARDING BY ID
    // ==========================================

    @Transactional(readOnly = true)
    public Onboarding getById(Long id) {

        return onboardingRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Onboarding record not found"));
    }

    // ==========================================
    // GET ONBOARDING BY EMPLOYEE ID
    // ==========================================

    @Transactional(readOnly = true)
    public Onboarding getByEmployeeId(Long employeeId) {

        return onboardingRepository.findByEmployee_Id(employeeId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Onboarding record not found"));
    }

    // ==========================================
    // UPDATE ONBOARDING TASK
    // ==========================================

    @Transactional
    public Onboarding updateTask(
            Long onboardingId,
            Long taskId,
            String newStatus) {

        Onboarding onboarding = onboardingRepository.findById(onboardingId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Onboarding record not found"));

        if (!"IN_PROGRESS".equals(onboarding.getStatus())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Tasks cannot be changed after onboarding is completed");
        }

        if (!"PENDING".equals(newStatus)
                && !"COMPLETED".equals(newStatus)) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Task status must be PENDING or COMPLETED");
        }

        OnboardingTask task = taskRepository.findById(taskId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Task not found"));

        if (!task.getOnboarding().getId().equals(onboardingId)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Task does not belong to this onboarding record");
        }

        String previousStatus = task.getStatus();
        String taskName = task.getTaskName();

        task.setStatus(newStatus);
        taskRepository.save(task);

        if ("COMPLETED".equals(newStatus)
                && !"COMPLETED".equals(previousStatus)) {

            Employee employee = onboarding.getEmployee();

            String recipient = getOnboardingRecipient(employee);

            String subject = "NexusHR - Onboarding Task Completed";

            String content =
                    "Hello,\n\n" +
                            "An onboarding task has been marked as completed.\n\n" +
                            "Employee ID: " + employee.getId() + "\n" +
                            "Completed Task: " + taskName + "\n\n" +
                            "You can log in to NexusHR to review your onboarding progress.\n\n" +
                            "Regards,\n" +
                            "NexusHR HR Team";

            sendEmailAfterCommit(recipient, subject, content);
        }

        return onboarding;
    }

    // ==========================================
    // COMPLETE ONBOARDING
    // ==========================================

    @Transactional
    public Onboarding complete(Long id) {

        Onboarding onboarding = onboardingRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Onboarding record not found"));

        boolean pendingMandatoryTask = onboarding.getTasks().stream()
                .anyMatch(task -> task.isMandatory()
                        && !"COMPLETED".equals(task.getStatus()));

        if (pendingMandatoryTask) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Complete all mandatory tasks before finalizing onboarding");
        }

        boolean alreadyCompleted =
                "COMPLETED".equals(onboarding.getStatus());

        if (!alreadyCompleted) {

            onboarding.setStatus("COMPLETED");
            onboarding.setCompletedAt(LocalDateTime.now());

            Employee employee = onboarding.getEmployee();

            String recipient = getOnboardingRecipient(employee);

            String subject = "NexusHR - Onboarding Successfully Completed";

            String content =
                    "Hello,\n\n" +
                            "Congratulations! Your employee onboarding process " +
                            "has been successfully completed.\n\n" +
                            "Employee ID: " + employee.getId() + "\n" +
                            "Joining Date: " + onboarding.getJoiningDate() + "\n" +
                            "Status: COMPLETED\n\n" +
                            "Welcome to NexusHR!\n\n" +
                            "Regards,\n" +
                            "NexusHR HR Team";

            sendEmailAfterCommit(recipient, subject, content);
        }

        return onboardingRepository.save(onboarding);
    }

    // ==========================================
    // ONBOARDING PROGRESS
    // ==========================================

    @Transactional(readOnly = true)
    public Map<String, Object> getProgress(Long id) {

        Onboarding onboarding = onboardingRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Onboarding record not found"));

        long total = onboarding.getTasks().size();

        long completed = onboarding.getTasks().stream()
                .filter(task -> "COMPLETED".equals(task.getStatus()))
                .count();

        int percentage = total == 0
                ? 0
                : (int) (completed * 100 / total);

        return Map.of(
                "onboardingId", onboarding.getId(),
                "employeeId", onboarding.getEmployee().getId(),
                "status", onboarding.getStatus(),
                "totalTasks", total,
                "completedTasks", completed,
                "progressPercentage", percentage
        );
    }

    // ==========================================
    // ONBOARDING EMAIL RECIPIENT
    // ==========================================

    private String getOnboardingRecipient(Employee employee) {

        String recipient = employee.getEmail();

        if (recipient == null || recipient.isBlank()) {
            throw new IllegalStateException(
                    "Employee email is missing. Employee ID: " + employee.getId());
        }

        return recipient.trim();
    }

    // ==========================================
    // SEND EMAIL ONLY AFTER DATABASE COMMIT
    // ==========================================

    private void sendEmailAfterCommit(
            String recipient,
            String subject,
            String content) {

        Runnable emailTask = () -> {

            try {
                log.info("Onboarding email recipient: {}", recipient);

                emailService.sendEmail(
                        recipient,
                        subject,
                        content
                );

                log.info(
                        "Onboarding email accepted by mail service for {}",
                        recipient
                );

            } catch (Exception e) {

                log.error(
                        "Failed to send onboarding email to {}",
                        recipient,
                        e
                );
            }
        };

        if (TransactionSynchronizationManager.isSynchronizationActive()) {

            TransactionSynchronizationManager.registerSynchronization(
                    new TransactionSynchronization() {

                        @Override
                        public void afterCommit() {
                            emailTask.run();
                        }
                    }
            );

        } else {
            emailTask.run();
        }
    }
}

