# Babylon Lite Angular Github Starter

Starter project that integrates Babylon Lite into an Angular application.

[![Open in GitHub Codespaces](https://github.com/codespaces/badge.svg)](https://github.com/codespaces/new?repo=axeljaeger/babylon-lite-angular-github-starter)

This project was generated using [Angular CLI](https://github.com/angular/angular-cli) version 22.0.5.

The example scene was ported from `@babylonjs/core` to [`@babylonjs/lite`](https://www.npmjs.com/package/@babylonjs/lite) and now uses Lite's functional lifecycle (`createEngine`, `createSceneContext`, `registerScene`, `startEngine`) together with tree-shakable mesh and material factories.

## Development server

To start a local development server, run:

```bash
ng serve
```

Once the server is running, open your browser and navigate to `http://localhost:4200/`. The application will automatically reload whenever you modify any of the source files.

## Code scaffolding

Angular CLI includes powerful code scaffolding tools. To generate a new component, run:

```bash
ng generate component component-name
```

For a complete list of available schematics (such as `components`, `directives`, or `pipes`), run:

```bash
ng generate --help
```

## Building

To build the project run:

```bash
ng build
```

This will compile your project and store the build artifacts in the `dist/` directory. By default, the production build optimizes your application for performance and speed.

## Analyzing the bundle size

```bash
npm run build:analyze
```

This builds the project with source maps and writes a report made with [Sonda](https://sonda.dev/) to `dist/bundle-report.html`. For every pull request, `.github/workflows/bundle-report.yml` creates the same report with [bundle-report-action](https://github.com/axeljaeger/bundle-report-action). A comment on the pull request shows the sizes, the changes compared to the target branch and a link to the report. The report is also in the **Artifacts** tab of the pull request, once you enable **Pull Request Artifacts** in the feature preview of your GitHub account.

## Running unit tests

```bash
ng test
```

## Running the browser test

`npm run test:e2e` builds the app, opens it in a real browser and checks that the 3D scene appears. Before the first run, install the browser with `npx playwright install chromium`. Babylon Lite needs WebGPU, which the test renders in software, so it needs no graphics card. The same test runs for every pull request and before every deployment.

## Automatic dependency updates

[Dependabot](https://github.com/dependabot) creates pull requests for outdated dependencies. In your own project, updates are not merged automatically. To let `.github/workflows/pull-request.yml` merge minor and patch updates as soon as all workflows succeed, open **Settings** → **Secrets and variables** → **Actions** → **Variables** and create the variable `DEPENDABOT_AUTO_MERGE` with the value `true`.

## Deployment to GitHub Pages

Every push to the default branch is tested, built and published by `.github/workflows/publish-to-pages.yml`. To enable it, open **Settings** → **Pages** in your repository and select **GitHub Actions** as the source.

The workflow uses the repository name as base path, so a project created from this template needs no change. If you publish to a custom domain or to a `<user>.github.io` repository, set `--base-href "/"` in the workflow.

