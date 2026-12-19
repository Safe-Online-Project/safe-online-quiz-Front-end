# Safe Online Quiz – Front-end

A responsive web interface for the **Safe Online Quiz** project. The front-end allows users to sign in and use the quiz platform according to their assigned role: **Admin, Teacher, or Student**.

> **Project:** JavaScript Team Project – Generation 2027  
> **Class / Group:** Class A – Group 07  
> **Front-end Developer:** Theara THAT

## 1. Project overview

Safe Online Quiz is a web-based examination platform. Teachers can create and manage quizzes, while students can take available examinations online and view their results. The system is designed to make examinations more organized, reduce repetitive work for teachers, and provide students with a simple way to complete quizzes.

This repository section contains the **front-end**: the pages, layout, styles, and browser-side JavaScript used to interact with the back-end API.

## 2. Front-end responsibilities

The front-end will provide the following interfaces and workflows:

### Shared pages and behavior

- Sign-in page for users with valid accounts.
- Navigation and page layouts that are clear and easy to use.
- Role-aware access to the Admin, Teacher, and Student areas.
- Responsive layouts for computers, tablets, and mobile phones.
- Communication with the back-end API using JavaScript `fetch`, `async`, and `await`.

### Admin

- Provide an interface for the Admin role.
- Display only the pages and functions approved for the Admin role.
- The proposal identifies role-based access and user management, but does not define the complete set of Admin screens. Confirm those details with the team before implementing them.

### Teacher

- View and manage quizzes.
- Create and edit quizzes.
- Add questions and predefined correct answers.
- Set quiz details and time limits, then publish quizzes.
- View students' scores, answers, and examination history.

### Student

- View quizzes available to them.
- Start and complete a quiz within its time limit.
- See a countdown timer while taking a quiz.
- Submit answers and view examination results.
- See a clear message when a quiz has already been attempted and cannot be taken again.

## 3. Technology stack

| Area | Technology |
|---|---|
| Structure | HTML5 |
| Styling | CSS3 |
| Browser logic | JavaScript (DOM) |
| API communication | JavaScript `fetch`, `async/await` |
| Back-end API | Node.js with Express |
| Database | MySQL |
| API testing | Postman |
| Team collaboration | GitHub repository and GitHub Projects board |

The project proposal specifies HTML, CSS, and JavaScript for the front-end. This README does not assume a front-end framework or CSS library.

## 4. Suggested front-end folder structure

The following is a suggested structure. Adjust the names to match the actual files in the repository.

```text
frontend/
├── index.html
├── login.html
├── admin/
│   └── dashboard.html
├── teacher/
│   ├── dashboard.html
│   ├── quizzes.html
│   ├── create-quiz.html
│   ├── edit-quiz.html
│   └── results.html
├── student/
│   ├── dashboard.html
│   ├── available-quizzes.html
│   ├── take-quiz.html
│   └── results.html
├── assets/
│   ├── css/
│   │   └── style.css
│   ├── js/
│   │   ├── api.js
│   │   ├── auth.js
│   │   ├── teacher.js
│   │   ├── student.js
│   │   └── timer.js
│   └── images/
└── README.md
```

## 5. Getting started

### Requirements

- A code editor, such as Visual Studio Code.
- A modern web browser.
- The project files cloned or downloaded from the team GitHub repository.
- The back-end API running when you need to test real login, quiz, or result data.

### Run the front-end

1. Open the project folder in Visual Studio Code.
2. Open the `frontend` folder.
3. Start the pages with the **Live Server** extension, or use the local development method agreed by your team.
4. Open the local address shown by the development server in your browser.

The pages can be worked on before the API is ready, but real user accounts and quiz data require a working back-end API.

## 6. Connect the front-end to the back-end API

The proposal specifies a Node.js and Express API with a MySQL database. The front-end should request data from that API rather than connect directly to MySQL.

1. Ask the back-end developer for the API base URL, available routes, request formats, response formats, and authentication method.
2. Keep the API base URL in one shared JavaScript configuration file, such as `assets/js/api.js`.
3. Use `fetch()` with `async/await` to send requests and receive responses.
4. Handle loading states, empty results, validation errors, and API failures in the interface.
5. Test the API routes with Postman and then test the same workflows through the web pages.

Example request pattern (replace the URL and route with the real API details supplied by the back-end developer):

```js
async function loadQuizzes() {
  try {
    const response = await fetch("http://localhost:3000/api/REPLACE_WITH_REAL_ROUTE");

    if (!response.ok) {
      throw new Error(`Request failed: ${response.status}`);
    }

    const quizzes = await response.json();
    console.log(quizzes);
    // Display the quiz data in the page.
  } catch (error) {
    console.error("Could not load quizzes:", error);
    // Show a helpful error message to the user.
  }
}
```

**Important:** The example route is a placeholder, not a confirmed project endpoint. Do not use it as a real API route. The back-end and front-end developers should agree on the endpoint names and data format before integration. The back-end must enforce authentication, role permissions, and the one-attempt rule; hiding a button or page in the front-end is not sufficient security by itself.

## 7. Important interface requirements

- Use clear labels, readable text, and consistent navigation.
- Make forms easy to understand and show validation messages near the relevant fields.
- Show the remaining time clearly during a quiz.
- When time expires, submit the quiz through the agreed API workflow and show the submission status.
- Prevent accidental repeated submissions in the interface, while relying on the back-end to enforce the one-attempt restriction.
- Present scores and result history in an organized format.
- Test layouts at desktop, tablet, and mobile screen sizes.
- Do not display answer keys or private information to users who are not authorized to see them.

## 8. Testing checklist

- [ ] Login page displays correctly and validates required fields.
- [ ] Users are directed to the correct role area after successful sign-in.
- [ ] Users cannot access role-restricted pages or actions.
- [ ] Teacher can create, edit, and publish a quiz through the interface.
- [ ] Student can see the quizzes available to them.
- [ ] Quiz questions display correctly.
- [ ] Countdown timer displays and handles time expiry.
- [ ] Quiz submission shows a clear success or error message.
- [ ] A student cannot start the same quiz again after a completed attempt.
- [ ] Student results and teacher result views display the correct API data.
- [ ] Pages work on desktop, tablet, and mobile screen sizes.
- [ ] API errors and unavailable-server situations are handled clearly.

## 9. Team responsibilities

| Member | Role | Main responsibility |
|---|---|---|
| Sem Dav | Tester and Team Lead | Coordinate tasks, test workflows with Postman, maintain the GitHub board, and prepare presentation slides. |
| Theara THAT | Front-end Developer | Build login pages, teacher quiz-management pages, student quiz-taking pages, and result displays. |
| Thorn Vanna | Back-end Developer | Build the Express server, MySQL database, and APIs for authentication, quizzes, attempts, and results. |

All team members contribute JavaScript code and commits to the shared GitHub repository.

## 10. Git workflow

Use the workflow agreed by the team. A simple example is:

```bash
# Get the latest changes
 git pull

# Create a feature branch
 git checkout -b feature/login-page

# Check changed files
 git status

# Stage and commit your work
 git add .
 git commit -m "Build login page"

# Push your branch to GitHub
 git push -u origin feature/login-page
```

Open a pull request and ask a teammate to review the changes before merging them into the shared branch.

## 11. Project limitations and notes

- The one-attempt rule and role permissions must be checked by the back-end API, not only by front-end JavaScript.
- Automatic scoring applies to questions with predefined correct answers. Questions that require judgment may need teacher review.
- Shuffling questions can help reduce answer sharing, but it cannot guarantee that all forms of cheating are prevented.
- The exact API routes, request/response fields, and Admin page requirements must be confirmed with the team.

## 12. Reference

This front-end README is based on the **Safe Online Quiz – Project Proposal**, especially:

- **Page 5:** proposed solution, including quiz management, timer, attempt control, automatic scoring, result management, and responsive interface.
- **Page 6:** technology stack and front-end developer responsibilities.
- **Pages 4 and 8:** project objectives, timeline, risks, and expected benefits.

---

**Safe Online Quiz – Class A, Group 07**  
**Front-end Developer: Theara THAT**
