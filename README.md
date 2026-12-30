# babylon-lite-angular-github-starter

A modern starter template combining Babylon Lite for 3D rendering with Angular for the user interface.

[![Open in GitHub Codespaces](https://github.com/codespaces/badge.svg)](https://github.com/codespaces/new?repo=axeljaeger/babylon-lite-angular-github-starter)

[![Checked with Biome](https://img.shields.io/badge/Checked_with-Biome-60a5fa?style=flat&logo=biome)](https://biomejs.dev)

## Features

- 🎮 **Babylon Lite 3D Rendering** - The small WebGPU version of Babylon.js
- 🅰️ **Angular 22** - Standalone components and signals
- 🧪 **Unit Tests** - Vitest, started by the Angular CLI
- 📘 **TypeScript** - Full type safety and IntelliSense support
- 🎨 **Modern UI** - Styled overlay components that interact with the 3D scene
- 🔧 **Biome** - Fast formatting and linting
- 📦 **GitHub Pages Ready** - Automatic deployment workflow included

## What's Included

This starter demonstrates:

- Full-screen 3D canvas with Babylon Lite
- Interactive Angular components overlaying the 3D scene
- Control panel to manipulate the scene
- FPS counter displaying real-time frame rate
- Sphere color changing (red, green, blue)
- Camera reset functionality
- Proper TypeScript typing throughout
- A directive that connects Babylon Lite with Angular signals

## Getting Started

### Prerequisites

- Node.js 22.22.3+, 24.15+ or 26+ (24 recommended)
- npm or yarn
- A browser with WebGPU support

### Installation

1. **Use this template** to create a new repository (or clone it):

   ```bash
   git clone https://github.com/axeljaeger/babylon-lite-angular-github-starter.git
   cd babylon-lite-angular-github-starter
   ```

2. **Install dependencies**:

   ```bash
   npm install
   ```

3. **Start the development server**:

   ```bash
   npm start
   ```

4. **Open your browser** and navigate to `http://localhost:4200`

The dev server is only reachable from your own machine. To open the app on another device in a network you trust, run `npm start -- --host`.

## Development Commands

- `npm start` - Start the development server with hot reload
- `npm run build` - Build for production
- `npm run build:analyze` - Build and write a [Sonda](https://sonda.dev/) bundle size report to `dist/bundle-report.html`. Every pull request gets the same report from [bundle-report-action](https://github.com/axeljaeger/bundle-report-action), linked in a comment that also shows how the sizes change. It is also in the **Artifacts** tab, once you enable **Pull Request Artifacts** in the feature preview of your GitHub account
- `npm test` - Run the unit tests
- `npm run test:e2e` - Build the app, open it in a real browser and check that the 3D scene appears. WebGPU is rendered in software for this, so no graphics card is needed. Install the browser once with `npx playwright install chromium`. The same test runs for every pull request and before every deployment.
- `npm run lint` - Run Biome linter
- `npm run format` - Check the formatting with Biome
- `npm run format:fix` - Format code with Biome
- `npx ng generate component <name>` - Create a component. `npx ng generate --help` lists everything else that Angular can create

## Project Structure

```
babylon-lite-angular-github-starter/
├── .github/
│   └── workflows/
│       ├── biome.yml             # Linting and formatting
│       ├── browser-test.yml      # Checks the 3D scene in a real browser
│       ├── bundle-report.yml     # Bundle size report for pull requests
│       ├── publish-to-pages.yml  # GitHub Pages deployment workflow
│       └── pull-request.yml      # Browser test and automatic dependency updates
├── .devcontainer/
│   └── devcontainer.json       # Dev container configuration
├── .vscode/
│   └── extensions.json         # Recommended VS Code extensions
├── e2e/
│   └── app.spec.ts            # Browser test
├── src/
│   ├── app/
│   │   ├── sidebar/           # Control panel component
│   │   ├── babylon-canvas.ts  # Babylon Lite engine, scene and render loop
│   │   ├── app.ts             # Root component - holds the state
│   │   ├── app.html           # Template of the root component - contains the canvas
│   │   ├── app.config.ts      # Application configuration
│   │   └── app.routes.ts      # Routes, empty for now
│   ├── index.html             # HTML entry point
│   ├── main.ts                # Entry point - starts the app
│   └── styles.css             # Global styles
├── public/
│   └── favicon.ico
├── package.json                # Dependencies and scripts
├── tsconfig.json               # TypeScript configuration
├── angular.json                # Angular CLI configuration
├── playwright.config.ts        # Browser test configuration
├── biome.json                  # Biome configuration
└── README.md                   # Documentation
```

## How It Works

### Babylon Lite Scene

The 3D scene lives in the directive `src/app/babylon-canvas.ts`. It includes:

- An ArcRotateCamera that orbits the sphere
- HemisphericLight for illumination
- A sphere with a material
- A ground plane

### Integration Pattern

```html
<canvas babylonCanvas #babylon="babylonCanvas" [color]="color()"></canvas>
<details sidebar open [(color)]="color" [fps]="babylon.fps()" (resetCamera)="babylon.resetCamera()"></details>
```

`Sidebar` knows nothing about Babylon Lite and only works with inputs and outputs.

### Why It Is Built This Way

- **A directive instead of a component**: The scene needs no template of its own, it only adds behavior to a `<canvas>`. That is what directives are for, and the canvas stays a normal element that you can style and place as you like.
- **`exportAs`**: The template variable `#babylon` gives access to `fps` and `resetCamera()`, so the root component needs no `viewChild`.
- **`input()` for the color, `model()` in the sidebar**: The scene only reads the color. The sidebar also changes it, so it needs two-way binding.
- **Signals only for the UI**: Babylon Lite has its own render loop, so the camera and the material are normal fields. Only `color`, `fps` and `error` are signals. An `effect` applies the color to the material.
- **Starting is asynchronous**: Babylon Lite needs WebGPU, which takes a moment to start. The directive checks whether the canvas still exists by then. Without WebGPU, `error` contains a message that the root component shows.

## Deployment to GitHub Pages

The repository includes a GitHub Actions workflow that automatically builds and deploys your project to GitHub Pages on every push to the default branch.

### Setup

1. Go to your repository **Settings** → **Pages**
2. Under "Source", select **GitHub Actions**
3. Push to your default branch, and the workflow will automatically deploy

The workflow file is located at `.github/workflows/publish-to-pages.yml`

The workflow uses the repository name as base path. If you publish to a custom domain or to a `<user>.github.io` repository, set `--base-href "/"` in the workflow.

## Customization

### Adopting the Template

In your own project:

1. Update the `name` field in `package.json`
2. Update the title in `src/index.html`
3. Update the repository link in `src/app/sidebar/sidebar.html`
4. If you rename the project in `angular.json`, also change the path `dist/babylon-lite-angular-github-starter` in `angular.json`, `publish-to-pages.yml` and `bundle-report.yml`

### Adding More Components

```bash
npx ng generate component greeting
```

### Modifying the 3D Scene

Edit `src/app/babylon-canvas.ts` to add more objects, lights, or change the scene setup. The [Babylon Lite package](https://www.npmjs.com/package/@babylonjs/lite) describes its functions.

## Automatic Dependency Upgrades

[Dependabot](https://github.com/dependabot) creates pull requests for outdated dependencies. In your own project, updates are not merged automatically. To let `.github/workflows/pull-request.yml` merge minor and patch updates as soon as all workflows succeed, open **Settings** → **Secrets and variables** → **Actions** → **Variables** and create the variable `DEPENDABOT_AUTO_MERGE` with the value `true`.

## Technologies Used

- [Babylon Lite](https://www.npmjs.com/package/@babylonjs/lite) - 3D rendering engine for WebGPU
- [Angular](https://angular.dev/) - UI framework
- [TypeScript](https://www.typescriptlang.org/) - Type safety
- [Biome](https://biomejs.dev/) - Linting and formatting

## Related Work

- [babylonjs-angular-github-starter](https://github.com/axeljaeger/babylonjs-angular-github-starter) - BabylonJS + Angular
- [babylonjs-react-github-starter](https://github.com/axeljaeger/babylonjs-react-github-starter) - BabylonJS + React
- [babylonjs-svelte-github-starter](https://github.com/axeljaeger/babylonjs-svelte-github-starter) - BabylonJS + Svelte
- [babylonjs-lit-github-starter](https://github.com/axeljaeger/babylonjs-lit-github-starter) - BabylonJS + Lit
- [babylonjs-vite-ts-github-starter](https://github.com/axeljaeger/babylonjs-vite-ts-github-starter) - BabylonJS + Vite + TypeScript
- [BabylonJS Playground](https://playground.babylonjs.com/) - Online BabylonJS editor

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Contributing

Contributions are welcome! Feel free to submit issues or pull requests.
