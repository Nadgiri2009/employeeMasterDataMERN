# Copilot Instructions

## Project Overview
This project is a MERN stack application for managing employee data, featuring both frontend and backend components. The frontend is built with React, while the backend uses Express and MongoDB.

## Key Components
- **Frontend**: Located in the `employee-master` directory, it includes pages for login and signup, as well as components for forms and layout.
- **Backend**: Located in the `employee-master-backend` directory, it handles authentication and data management.

## Developer Workflows
- **Running the Backend**: Use `npm run dev` in the `employee-master-backend` directory to start the server with nodemon for automatic restarts.
- **Frontend Development**: The frontend can be run using `npm run dev` in the `employee-master` directory.

## Project Conventions
- **Form Validation**: Forms use Formik and Yup for validation. See `LoginForm.jsx` and `SignupForm.jsx` for examples.
- **Routing**: React Router is used for navigation. Ensure to wrap your components with `BrowserRouter` in the main entry file.

## Integration Points
- **Authentication**: The `AuthContext` provides authentication state and methods. Use `useAuth` to access user data and login/logout functions.
- **API Calls**: Axios is used for making HTTP requests. Check `LoginForm.jsx` and `SignupForm.jsx` for examples of API integration.

## Error Handling
Ensure to handle errors gracefully in forms and API calls. Use `setErrors` in Formik to display validation errors.

## Example Patterns
- **Login Form**: See `src/components/forms/LoginForm.jsx` for the structure and validation of the login form.
- **Signup Form**: Refer to `src/components/forms/SignupForm.jsx` for the signup process and validation schema.

## Important Files
- **Frontend**: `src/pages/LoginPage.jsx`, `src/pages/SignupPage.jsx`, `src/components/forms/LoginForm.jsx`, `src/components/forms/SignupForm.jsx`
- **Backend**: `index.js`, `routes/auth.js`, `models/User.js`