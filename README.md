#                              NexusHR – AI-Enabled Enterprise HR & Workforce Intelligence Platform

A Java Full-Stack Human Resource Management System

NexusHR is an AI-enabled Human Resource Management and Workforce Intelligence platform designed to simplify employee administration, attendance tracking, leave management, payroll operations, document workflows and workforce insights.

The platform provides separate experiences for HR Managers and Employees through role-based authentication and access control. It uses a Java Spring Boot backend, React and TypeScript frontend, PostgreSQL database, Supabase Storage and cloud deployment.

## 1. Live Application

   Resource	Link
   Live Frontend	https://nexushr-frontend-bxpj.onrender.com
   Backend Service	https://nexushr-gw1x.onrender.com
   GitHub Repository	https://github.com/sreejareddy2308/NexusHR
   Deployment: Frontend and backend are deployed using Render.

The backend service is confirmed Live in Render. The application has also been tested through its deployed frontend and API workflows.

-------------------------------------------------------------------------------------------------------------------------------------------------------------------
## 2. Project Objectives

The main objectives of NexusHR are:
Centralize employee information and HR operations.
Provide secure authentication and role-based access.
Simplify attendance and leave management.
Support payroll and payslip access.
Manage employee documents and approval workflows.
Provide onboarding task management.
Present workforce insights and notifications.
Provide a responsive interface for HR Managers and Employees.

-------------------------------------------------------------------------------------------------------------------------------------------------------------------

## 3. Technology Stack

### Backend
Java 21
Spring Boot 4.x
Spring Security
JWT Authentication
JJWT 0.12.6
BCrypt Password Hashing
Spring Data JPA
Maven

### Frontend
React
TypeScript
Vite
Axios
HTML5
CSS3

### Database and Storage
PostgreSQL
Neon PostgreSQL (cloud database)
Supabase Storage (employee documents)

### Deployment and Tools
Render

### Git and GitHub

### IntelliJ IDEA

### Postman

### Docker Desktop

-------------------------------------------------------------------------------------------------------------------------------------------------------------------

## 4. Main Features and Modules

 ###  4.1 Authentication and Security
User login and authentication.
JWT-based authentication.
Password hashing using BCrypt.
Role-based authorization.
Protected application routes.
Session and logout handling.
Separate HR Manager and Employee access.

### 4.2 Employee Management
View employee records.
Add employees.
Edit employee information.
Search and filter employees.
Activate and deactivate employee records.
View employee profiles.
Validate required fields before submission.

### 4.3 Employee Onboarding
The onboarding module supports the following task categories:
Submit required documents.
Verify documents.
Sign policies.
Allocate equipment.
Complete orientation.

### 4.4 Attendance Management
Employee attendance access.
Check-in and check-out workflows.
Attendance history.
HR access to attendance management.

### 4.5 Leave Management
Leave management interface.
Employee leave requests.
Leave history.
HR leave management workflows.

### 4.6 Payroll Management
HR payroll management interface.
Employee salary information.
Employee payslip access.
Payslip PDF download.

### 4.7 Document Management
Upload employee documents.
Download documents.
HR document visibility.
Document verification and approval.
Document rejection.
Soft deletion and restoration.
Cloud-based document storage through Supabase Storage.

### 4.8 Performance Management
Performance management interface.
Performance-related employee management.
Verification note: The performance page has been tested, but complete goal-setting, review, rating and feedback workflows require further acceptance testing.

### 4.9 AI Workforce Insights
AI Insights interface.
Workforce intelligence functionality.
Verification note: The AI Insights page loads in production. Predictive accuracy and every advanced analytical capability have not yet been independently validated.

### 4.10 Notifications
Notifications interface.
Application notification functionality.
External production email delivery has a known provider/sender configuration limitation and should not be considered fully verified.

### 4.11 Reports and Export
Reports and export are part of the intended project scope. Their complete production verification remains pending.

-------------------------------------------------------------------------------------------------------------------------------------------------------------------

## 5. User Roles

### HR Manager
   HR Managers have access to authorized HR administration features, including:
Employee management.
Employee onboarding management.
Payroll management.
Attendance management.
Leave management.
Employee document review.
HR dashboards and workforce features.

### Employee
    Employees have access to their authorized personal features, including:
Employee dashboard.
Personal profile.
Attendance.
Leave management.
Payroll and payslips.
Personal documents.
Onboarding tasks.
Notifications and available workforce features.
Access is restricted according to the authenticated user's role.

-------------------------------------------------------------------------------------------------------------------------------------------------------------------

## 6. System Architecture

   NexusHR follows a full-stack client-server architecture.

                 Employee / HR Manager
                          |
                          v
                 React + TypeScript
                    Frontend
                          |
                          v
                    Axios API
                          |
                          v
                 Spring Boot Backend
                          |
             Spring Security + JWT
                          |
                          v
                  REST Controllers
                          |
                          v
                  Service Layer
                          |
                          v
                 Spring Data JPA
                          |
             +------------+------------+
             |                         |
             v                         v
       Neon PostgreSQL           Supabase Storage
       Employee Data             Employee Documents
       
## Architecture Components
### Frontend:
      Provides the user interface and communicates with backend APIs.

### Backend: 
      Handles business logic, authentication and REST API operations.

### Spring Security: 
      Enforces authentication and authorization.

### PostgreSQL:
      Stores application and employee data.

### Supabase Storage: 
      Stores uploaded employee documents.

### Render:
      Hosts the deployed frontend and backend.

-------------------------------------------------------------------------------------------------------------------------------------------------------------------

## 7. Database

   NexusHR uses PostgreSQL as its relational database.

### Important database tables include:

app_users
roles
user_roles
employees
employee_documents
The application uses role associations to manage user permissions and employee records to connect employee accounts with employee profiles.
Employee document records are maintained in PostgreSQL, while document files are stored in Supabase Storage.

-------------------------------------------------------------------------------------------------------------------------------------------------------------------

## 8. Security Implementation

### Security features include:

JWT-based authentication.
BCrypt password hashing.
Spring Security authorization.
Role-based access restrictions.
Protected frontend routes.
Token-based API requests.
Controlled employee and HR access.
The application has been tested to confirm that an Employee account cannot access restricted HR management pages.

-------------------------------------------------------------------------------------------------------------------------------------------------------------------

## 9. Local Installation and Setup

   Prerequisites
   
###  Install the following:
  
Java Development Kit 21.
IntelliJ IDEA.
Node.js and npm.
PostgreSQL.
Git.

### Step 1: Clone the repository
git clone https://github.com/sreejareddy2308/NexusHR.git
cd NexusHR

### Step 2: Configure the backend
Open the project root directory in IntelliJ IDEA.
Configure the required application environment variables. Do not commit passwords, JWT secrets or cloud storage credentials.
Typical configuration categories include:

### Database
spring.datasource.url=${DB_URL}
spring.datasource.username=${DB_USERNAME}
spring.datasource.password=${DB_PASSWORD}

# JWT
Configure the JWT secret and expiration values
using the names expected by the application.

# Supabase
Configure the storage URL and credentials
using the names expected by the application.

# Email
Configure the selected email provider
# using the names expected by the application.
Use the actual property and environment-variable names from the application's configuration files.

### Step 3: Run the backend
On Windows PowerShell:

.\mvnw.cmd clean install
Start the Spring Boot application from IntelliJ IDEA or use:

.\mvnw.cmd spring-boot:run
The local backend is configured to run on:
http://localhost:8080

### Step 4: Configure the frontend
Open a new terminal:
cd frontend
npm install

### Step 5: Run the frontend
npm run dev
The Vite development server normally runs at:
http://localhost:5173
The frontend communicates with the backend through the configured API proxy.

-------------------------------------------------------------------------------------------------------------------------------------------------------------------

## 10. Deployment

The production application is deployed using Render.

### Frontend
The React and TypeScript frontend is deployed on Render.

### Live URL:
https://nexushr-frontend-bxpj.onrender.com

### Backend
The Java Spring Boot backend is deployed on Render.

### Backend URL:
https://nexushr-gw1x.onrender.com

### Database
Neon PostgreSQL provides the production relational database.

## File Storage
Supabase Storage provides cloud storage for employee documents.
The application uses cloud storage rather than depending on a persistent local filesystem on the Render free service.

-------------------------------------------------------------------------------------------------------------------------------------------------------------------

## 11. Production Verification

    The following workflows have been tested and confirmed through the deployed application:

###          Verification	                                     Result
Frontend deployment	                                           Working
Backend deployment status                                       Live
HR Manager login	                                              Working
Employee login	                                                 Working
Separate role dashboards	                                     Working
Employee management	                                           Working
Employee search and filtering	                                  Working
Employee add/edit validation	                                  Working
Employee activation/deactivation	                               Working
Document upload and download	                                  Working
HR document approval/rejection	                               Working
Document deletion and restoration	                            Working
Attendance check-in and history	                               Working
Leave request and history	                                     Working
Payroll page and payslip download	                            Working
Performance page	                                              Loads
AI Insights page	                                              Loads
Notifications page	                                           Loads
Employee onboarding page	                                     Loads
HR-only page restrictions	                                     Working
Logout and protected-route checks	                            Working
Items Requiring Further Verification
Reports and export workflows.

External production email delivery.
Complete performance management acceptance tests.
Advanced AI prediction and accuracy validation.
Full payroll calculation and export validation.
Comprehensive load and security testing.

-------------------------------------------------------------------------------------------------------------------------------------------------------------------

## 12. Known Limitations

Production email delivery requires a working provider and verified sender configuration.
Reports and export functionality has not completed production verification.
Advanced AI prediction accuracy has not been independently benchmarked.
Performance management's complete review and feedback workflow requires additional validation.
Large-scale load testing and the original high-availability targets have not been demonstrated
These items are identified transparently rather than presented as completed production capabilities.

-------------------------------------------------------------------------------------------------------------------------------------------------------------------

## 13. Future Enhancements

### Potential future development can be organized as a separate Version 2.0 roadmap:

Recruitment and Applicant Tracking.
Employee Offboarding.
Learning and Development Management.
Advanced Workforce Analytics.
Asset Management.
Enhanced Employee Self-Service.
Advanced reporting and dashboards.
Expanded automated notification channels.
These are future enhancements and are not claimed as completed Version 1.0 modules.

-------------------------------------------------------------------------------------------------------------------------------------------------------------------

## 14. Project Repository

### GitHub:
https://github.com/sreejareddy2308/NexusHR
The repository contains the frontend and backend implementation.
For local development, clone the repository and follow the installation instructions above.

-------------------------------------------------------------------------------------------------------------------------------------------------------------------

## 15. Conclusion

** NexusHR demonstrates the development of a Java full-stack HR and Workforce Intelligence application using modern backend, frontend, database, authentication and cloud-storage technologies.

T** he project brings together employee management, onboarding, attendance, leave, payroll, document workflows, notifications and AI workforce insights within a role-based application.

** The deployed application has undergone production workflow verification, including HR and Employee login, employee administration, document lifecycle operations, attendance, leave and payslip access.

** Further verification and improvements are identified transparently as part of the project's ongoing development.

-------------------------------------------------------------------------------------------------------------------------------------------------------------------

## Project:
NexusHR – AI-Enabled Enterprise HR & Workforce Intelligence Platform

## Technology:
Java 21, Spring Boot, React, TypeScript and PostgreSQL

## Deployment: 
Render, Neon PostgreSQL and Supabase Storage

## Repository:
https://github.com/sreejareddy2308/NexusHR

