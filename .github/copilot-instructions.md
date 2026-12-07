# GitHub Copilot Instructions

## Commit message conventions

All commits created or suggested for this repository MUST follow Conventional Commits.

Use this exact format:

`type(scope): subject`

### Allowed types

- `feat`: new functionality.
- `fix`: bug or security fix.
- `perf`: performance improvement.
- `refactor`: code restructuring without behavior change.
- `docs`: documentation changes.
- `test`: tests.
- `build`: build system or packaging changes.
- `ci`: CI/CD and GitHub Actions changes.
- `chore`: maintenance tasks.
- `style`: formatting or stylistic changes without logic changes.
- `revert`: revert a previous commit.

### Allowed scopes

Use only these scopes:

`portfolio`, `projects`, `ui`, `components`, `terminal`, `github`, `seo`, `accessibility`, `performance`, `content`, `i18n`, `tests`, `config`, `ci`, `dependencies`, `images`, `readme`, `release`.

Choose the most specific applicable scope. Never invent a new scope.

### Subject rules

- Write the subject in English.
- Keep it concise and descriptive.
- Use lowercase after the colon, unless a proper noun or technical identifier requires otherwise.
- Do not use Markdown formatting in commit messages.
- Do not use a generic subject such as `update`, `fix issue`, or `changes`.
- Do not leave the type, scope, or subject empty.
- Do not put the entire description, a pull request title, or an explanation in the subject.
- Do not include `Co-authored-by`, `Signed-off-by`, or other trailers in the subject.

### Examples

Valid:

- `fix(security): sanitize URLs to prevent unsafe redirects`
- `perf(performance): reduce main-thread work on the home page`
- `feat(projects): add project filtering`
- `ci(config): update workflow permissions`
- `docs(readme): clarify local development setup`
- `test(components): cover navigation interactions`

Invalid:

- `Potential fix for pull request finding`
- `Update portfolio`
- `Fix: improve security`
- `fix: update code`
- `perf(unknown-scope): optimize rendering`

### Mandatory behavior for Copilot Autofix

When proposing or creating a commit for a CodeQL, Dependabot, or other automated fix:

1. Follow the Conventional Commits format above.
2. Select an allowed scope that best describes the files and behavior changed.
3. Use `fix(security)` only if `security` is an allowed scope; otherwise use the most relevant existing scope, such as `config`, `components`, or `portfolio`.
4. Never use a natural-language sentence as the entire commit subject.
5. Before finalizing, verify that the complete commit message satisfies the repository's Commitlint rules.
6. If the commit message cannot be controlled by the current automation, explicitly tell the user instead of silently creating a non-compliant commit.
