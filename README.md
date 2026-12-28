# Safe Online Quiz – Front-end

## 1. Project Overview

Safe Online Quiz is a web-based examination platform developed to make online examinations easier, faster, and more organized.

The front-end provides a user-friendly and responsive interface that allows users to access the system according to their assigned roles: Admin, Teacher, or Student.

## 2. Project Information

- **Project Name:** Safe Online Quiz
- **Project Type:** JavaScript Team Project – Generation 2027
- **Class / Group:** Class A – Group 07
- **Front-end Developer:** Theara THAT

## 3. User Roles

The system has three main user roles:

### Admin
- Manage teacher and student accounts.
- View and manage user information.
- Manage the quiz platform.
- Monitor system activities.

### Teacher
- Create and manage quizzes.
- Add questions and answer choices.
- Set examination duration.
- View student scores and results.

### Student
- Log in to the system.
- View available quizzes.
- Take online examinations.
- Submit quiz answers.
- View examination results.

## 4. Main Features

- User login and authentication.
- Role-based user interfaces.
- Responsive website design.
- Dashboard for each user role.
- Quiz management interface.
- Online examination interface.
- Examination timer.
- Student result display.
- Easy-to-use navigation.

## 5. Technologies Used

- **HTML5** – Structure of the website.
- **CSS3** – Website styling and responsive design.
- **JavaScript** – Front-end functionality and interactions.
- **MySQL** – Database management (through the backend API).
- **Git & GitHub** – Version control and team collaboration.

## 6. Project Structure

```text
Safe-Online-Quiz/
│
├── README.md
├── .vscode/
│   └── settings.json
└── frontend/
    ├── assets/
    ├── auth/
    ├── css/
    ├── js/
    │   └── auth/
    ├── admin-dashboard.html
    ├── dashboard.html
    ├── index.html
    ├── join-class.html
    └── teacher-dashboard.html
```

## 7. Installation and Setup

Follow these steps to run the front-end locally:

**Step 1: Clone the repository**

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

**Step 2: Open the project folder**

```bash
cd Safe-Online-Quiz
```

**Step 3: Open the website**

Open `frontend/index.html` using your browser or open that file in Visual Studio Code and select **Go Live**. The workspace Live Server setting uses `frontend` as its site root.

The sign-in, registration, and dashboard features call `/api/*` endpoints and require the separate backend repository.

1. In a terminal, start the backend from its `backend` folder with `npm start`. It listens at `http://localhost:3000`.
2. In a second terminal, open this front-end repository in VS Code and select **Go Live** for `frontend/index.html`. Live Server normally uses `http://localhost:5501`.
3. Keep both terminals running and open the Live Server address. The front-end calls the backend at `http://localhost:3000`; the backend allows the local Live Server origins `http://localhost:5501` and `http://127.0.0.1:5501` in development, including credentialed requests and the `X-CSRF-Token` header.
4. In `backend/.env`, set `APP_URL=http://localhost:5501` (or the actual Frontend origin). This makes password setup/reset and class invitation links open the Frontend rather than the API server.

Create a class with its name and academic year first. Then use **Add subject and teacher** on that class to assign subjects and their teachers separately; repeat this for each subject.

School administrators use the school dashboard; platform administrators are routed to `frontend/platform-dashboard.html` to manage schools and school administrator accounts. Platform administration uses separate API permissions and does not grant access to school-level user, class, or quiz data.

For production, set `CORS_ORIGINS` in the backend environment to a comma-separated list of exact front-end origins. Set `window.SAFEQUIZ_API_BASE_URL` before loading `js/api.js` only if the backend uses a different URL.

## 8. Team Project

This project is developed as part of the JavaScript Team Project – Generation 2027.

Team members work together to develop the front-end, backend, database, and deployment of the Safe Online Quiz platform.

## 9. Project Goals

- Make online examinations easier and more convenient.
- Reduce teachers' manual workload.
- Help students take examinations online.
- Improve examination organization and management.
- Provide a simple and user-friendly platform.

## 10. Conclusion

Safe Online Quiz aims to provide a convenient, organized, and user-friendly online examination experience for administrators, teachers, and students.

**Developed by:** Class A – Group 07

**Front-end Developer:** Theara THAT
