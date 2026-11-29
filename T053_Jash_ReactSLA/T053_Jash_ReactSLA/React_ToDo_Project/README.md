# College Event Hub

React JS mini project for managing college events with separate **Student Portal** and **Admin Portal** views.

## Main Features
- Student Portal: browse, search, filter, view details and register for events.
- Student registration requires Full Name, Department, SAP ID and Roll No.
- Admin Portal: demo admin login, add/publish events, edit events, delete events and view all student registrations.
- Browser database: events and registrations are persisted in `localStorage` so data remains after page refreshes in the same browser.
- Responsive UI with HTML5 media, CSS3 animation, Grid, Flexbox and media queries.
- Node.js classroom examples are included under `src/node-examples/`.

## Admin Demo Login
- Username: `admin`
- Password: `admin123`

This is a classroom/demo frontend login. It is not a production authentication system.

## Run
```bash
npm install
npm run dev
```

For the Node.js classroom server:
```bash
npm run server
```


## Technology Stack
- **React JS**: UI components, state management and event registration flow.
- **Bootstrap 5**: Responsive utility classes, buttons, forms and table styling.
- **Node.js**: Classroom server/API examples in `src/node-examples/`.
- **HTML5 & CSS3**: Responsive media, layout and animations.

## UI Animation
The interface includes subtle college-friendly animations such as page fade-in, card lift on hover, button feedback, modal entrance, statistics emphasis and a CSS3 event animation. Animations are intentionally restrained for an academic/professional look.

## Admin Credentials
The admin credentials are intentionally **not displayed on the website UI**.


## Registration Validation and Deadlines

The College Event Hub now includes college-friendly registration validation:
- Every event has a **Registration Deadline** set by the admin.
- Students cannot register after the deadline.
- The deadline cannot be later than the event date.
- Student registration requires **Full Name, Department, SAP ID, Roll No. and Semester**.
- SAP ID is validated against the allowed college range **57508240001 to 57508240999**. No example SAP ID is shown in the registration field.
- Semester is restricted to **1 through 6**.
- Invalid SAP IDs or semesters are rejected before registration is completed.
- These checks validate the expected college ID format; they do not connect to a live college database and therefore cannot prove that an individual SAP ID actually belongs to a student.


## Department Validation
Student registration accepts only these departments: Computer Engineering, Information Technology, Cybersecurity, AI and Data Science, AI and Machine Learning, and Computer Science. The registration form uses a fixed dropdown and also validates the selected value in React before accepting registration.
