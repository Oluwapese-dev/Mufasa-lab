# General Guidelines

- **Hosting/Deployment**: The web application is hosted and running on Vercel. Keep this in mind when configuring edge functions, static generation, caching, and environment variables.
- **Version Control (CRITICAL)**: You MUST ALWAYS run `git commit` and `git push` to deploy new updates immediately after successfully completing ANY requested code change or module. Do not skip this step under any circumstances.
- **UI/UX Guidelines**: Always use custom modals for alerts, confirmations, and dialogs instead of native browser prompts (e.g. `alert()`, `confirm()`). Ensure these modals follow the modern glassmorphism design language already established in the app.
- **Modals**: DO NOT EVER USE TRADITIONAL MODAL ANYWHERE IN THIS PROJECT.
- **Deployment (CRITICAL)**: ALWAYS DEPLOY (GIT COMMIT & PUSH) EVERY SINGLE NEW UPDATE IMMEDIATELY AFTER COMPLETION. DO NOT WAIT FOR THE USER TO ASK.
- **Database Password**: Iammufasa100
