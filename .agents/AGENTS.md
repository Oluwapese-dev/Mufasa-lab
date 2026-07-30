# General Guidelines

- **Hosting/Deployment**: The web application is hosted and running on Vercel. Keep this in mind when configuring edge functions, static generation, caching, and environment variables.
- **Version Control**: Always commit and deploy (push) updates to GitHub after completing a set of tasks or a module.
- **UI/UX Guidelines**: Always use custom modals for alerts, confirmations, and dialogs instead of native browser prompts (e.g. `alert()`, `confirm()`). Ensure these modals follow the modern glassmorphism design language already established in the app.
