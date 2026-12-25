# FinSight AI - Branching Strategy

## Branch Types

- main: Stable and protected branch
- feature/*: New feature development
- bugfix/*: Defect fixes
- hotfix/*: Urgent fixes
- release/*: Release preparation, when needed

## Development Rules

1. Never push changes directly to main.
2. Create a feature branch from latest main.
3. Link changes to a GitHub issue.
4. Run automated tests.
5. Raise a pull request.
6. Ensure all required CI checks pass.
7. Merge approved changes.
8. Delete completed feature branches.

## Branch Protection

- Pull requests are mandatory.
- CI status checks are mandatory.
- Force pushes are prohibited.
- Main branch deletion is prohibited.
- Review conversations must be resolved.