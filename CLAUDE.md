# Task: Set Up Quizzer Repository and Neon Database

You are responsible for setting up the application using the following existing repository and Neon database project.

## 1. Repository

Use this repository as the foundation of the application:

[https://github.com/Klem-Labs/Quizzer](https://github.com/Klem-Labs/Quizzer)

- Clone and inspect the repository thoroughly before making changes.
    
- Understand its existing architecture, technology stack, folder structure, dependencies, conventions and implemented features.
    
- Reuse and extend the existing code wherever possible.
    
- Do not unnecessarily rewrite working components or replace the existing architecture.
    
- Preserve the original project's useful functionality while adapting it to the application requirements.
    
- You may reorganise files when technically justified, but avoid unnecessary structural changes.
    

## 2. Neon Database Setup

Set up Neon for this application by following the official instructions:

[https://neon.com/get-started/prompt.md](https://neon.com/get-started/prompt.md)

Use the following Neon project:

- **Project ID:** `red-leaf-61531311`
    
- **Organization ID:** `org-winter-grass-51047929`
    
- **Agent ID:** Use your own agent ID.
    

Follow the official instructions rather than relying on assumptions about the current Neon setup process.

Requirements:

1. Connect the application to the specified Neon project.
    
2. Configure the PostgreSQL connection properly.
    
3. Use a pooled connection for normal application queries and a direct connection for migrations, as appropriate.
    
4. Integrate Prisma if compatible with the existing architecture.
    
5. Configure environment variables correctly.
    
6. Create an `.env.example` containing the required variable names and placeholders.
    
7. Never commit actual database credentials, API keys, tokens or other secrets.
    
8. Verify that the application can successfully connect to Neon.
    
9. Set up the initial database schema and migration infrastructure based on the existing application architecture and the requirements below.
    
10. Avoid creating unnecessary tables or implementing features that are not part of the current setup task.
    

## 3. Application Requirements

Use the attached `placement-preparation-app-specification.md` as the primary functional specification.

It describes the intended application, including:

- Daily theoretical quizzes across DBMS, OS, CN and OOPS.
    
- Daily DSA challenges.
    
- Leaderboards.
    
- Topic-wise practice and revision.
    
- AI mock interviews.
    
- Progress tracking and analytics.
    
- Centrally maintained study notes.
    
- AI-assisted note creation and quality control.
    
- Quiz generation based on approved study notes.
    

Read the specification carefully and use it to guide architectural and database decisions.

However, **do not implement every feature immediately**. The current task is infrastructure and initial setup only.

## 4. Study Notes Repository Structure

All official study notes must also be maintained in the Git repository.

Create a dedicated `notes/` directory at an appropriate location in the repository. You can decide the exact structure based on the existing project architecture.

Requirements for this directory:

- Markdown (`.md`) must be the canonical authoring format.
    
- Organise notes hierarchically by subject, topic and subtopic.
    
- Use separate files for individual concepts or closely related concepts.
    
- Keep diagrams, images and other binary assets in appropriately organised asset directories.
    
- Use descriptive filenames and consistent Markdown formatting.
    
- Keep the repository as the version-controlled source of truth for note authoring.
    
- The online database will eventually store note content, metadata, versions and publication information.
    

Do not create actual study notes yet. Only establish the directory structure if necessary, and add a short README explaining the intended organisation.

## 5. Development Standards

Throughout the setup:

- Follow the existing repository's coding conventions.
    
- Prefer maintainable, modular and well-documented implementations.
    
- Avoid unnecessary dependencies.
    
- Do not introduce additional infrastructure without a clear technical requirement.
    
- Ensure configuration works across local development environments.
    
- Keep database schema and migrations version-controlled.
    
- Ensure secrets are excluded from Git.
    
- Update the main README with setup instructions, environment configuration and database setup information.
    
- Document any architectural decisions that are important for future development.
    

Before implementing anything substantial, inspect the existing codebase and identify what already exists.

## 6. Mandatory Git Commit and Push Policy

**This is a strict requirement. Every time you make any changes to the repository, you MUST commit and push those changes to the remote GitHub repository immediately.**

This applies to:

- Creating files.
    
- Editing existing files.
    
- Deleting files.
    
- Changing configurations.
    
- Updating dependencies.
    
- Adding database schemas or migrations.
    
- Updating documentation.
    
- Any other repository modification.
    

Workflow:

1. Make a logically related change.
    
2. Review the changes.
    
3. Run relevant checks where possible.
    
4. Stage the intended changes.
    
5. Create a meaningful Git commit.
    
6. Push the commit to the remote repository immediately.
    
7. Verify that the push succeeded before proceeding.
    

Additional rules:

- Never leave completed changes uncommitted.
    
- Never accumulate multiple unrelated changes before committing.
    
- Never claim a push succeeded without verifying it.
    
- Do not force-push or overwrite existing remote history.
    
- Do not stage secrets, credentials, local environment files or unrelated user changes.
    
- If a push fails, troubleshoot and retry. Do not silently continue making additional changes while the previous changes remain unpushed.
    
- If GitHub authentication or permissions prevent pushing, stop and explicitly report the problem rather than claiming completion.
    

## 7. Current Task Boundary — IMPORTANT

**Your current objective is ONLY to complete the repository and database setup.**

Complete the following:

- Clone and inspect the Quizzer repository.
    
- Understand the existing application architecture.
    
- Review the attached application specification.
    
- Set up the project structure where necessary.
    
- Configure Neon using the specified project and official instructions.
    
- Configure Prisma and database connectivity if appropriate.
    
- Establish the initial database schema and migration workflow.
    
- Create the dedicated `notes/` directory.
    
- Add documentation explaining the notes organisation.
    
- Update the project README.
    
- Verify the application and database setup.
    
- Commit and push every change.
    

### DO NOT START NOTES CREATION

Do not generate, research, write or populate any actual DBMS, OS, CN, OOPS or DSA study notes.

Do not start generating quizzes or question banks from notes.

Do not start implementing the AI notes-generation pipeline.

These are future tasks. I will explicitly instruct you when to begin creating study notes.

You may prepare the infrastructure and documentation necessary to support these features later, but do not implement them prematurely.

## 8. Final Report

Once the setup is complete, provide a concise but sufficiently detailed report covering:

1. Repository structure and important changes.
    
2. Existing architecture and how you adapted it.
    
3. Neon connection and database configuration.
    
4. Database schema and migrations established.
    
5. Notes directory structure.
    
6. Environment variables required for local development.
    
7. Tests and verification performed, including their results.
    
8. Git commits created and confirmation that they were pushed.
    
9. Any remaining issues, limitations or actions requiring my intervention.
    

**Finally, STOP and WAIT for my next instruction. Do not begin study notes creation until I explicitly authorise it.**