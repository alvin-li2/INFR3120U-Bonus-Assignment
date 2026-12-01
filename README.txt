AI was used in learning how to comment on EJS files. Specifically, google AI summary was used to learn how to create a comment on line 3 of index.ejs. 
ChatGPT was used in the creation of a confirmation button when deleting a saved workout. This can be seen in line 46 of list.ejs under workouts
FontAwesome was used for emojis and styling of the website (All emojis are different to ones used in lecture)
Bootstrap was used for the navigation bar, and the color scheme chosen was taken off of bootstraps website.

GOOGLE AND GITHUB LOGIN SETUP
-----------------------------
1. Run `npm install` in the project folder. This installs the dependencies in package.json,
   including passport-google-oauth20, passport-github2, and dotenv.
2. Copy `.env.example` to `.env` and fill in your MongoDB URI, a long random SESSION_SECRET,
   and the Google/GitHub OAuth client IDs and secrets.
3. In Google Cloud Console, create a Web application OAuth client and add this authorized
   redirect URI for local development:
   http://localhost:3000/auth/google/callback
4. In GitHub Developer Settings, create an OAuth App and use:
   Homepage URL: http://localhost:3000
   Authorization callback URL: http://localhost:3000/auth/github/callback
5. Start the app with `npm start`.

For Render, add the same environment variables in the Render service's Environment settings.
Change the callback URLs to the deployed HTTPS domain and add those exact URLs to the Google
and GitHub OAuth app settings. Do not commit `.env`; it is excluded by `.gitignore`.

OAuth accounts are stored in the existing User collection and identified by googleId/githubId.
This implementation does not automatically merge OAuth accounts with existing local accounts
that happen to share the same email address.
