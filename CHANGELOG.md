# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added

- Professional repository infrastructure: `LICENSE`, `CONTRIBUTING.md`,
  `SECURITY.md`, `CODEOWNERS`, issue/PR templates, and Dependabot.
- Prettier configuration and Husky + lint-staged pre-commit hooks.
- Multi-stage `Dockerfile`, `docker-compose.yml`, and `.dockerignore`.
- `release.yml` workflow that publishes a GitHub Release on version tags.
- CodeQL static analysis workflow.
- `docs/ARCHITECTURE.md` and `docs/API.md`.
- `.env.local.example` documenting all supported environment variables.

### Changed

- Tidied the repository root: dev notes moved to `docs/archive/`, PDF test
  fixtures moved to `tests/fixtures/`.
- CI now enforces a code-coverage threshold and writes a coverage summary.

## [0.1.0] - 2025-10-17

### Added

- Initial public version of Brain Battle: AI study notes, quiz generation,
  real-time multiplayer rooms, clans/classrooms, gamification, and anti-cheat.

[Unreleased]: https://github.com/shilojeyaraj/Brain-Battle/compare/v0.1.0...HEAD
[0.1.0]: https://github.com/shilojeyaraj/Brain-Battle/releases/tag/v0.1.0
