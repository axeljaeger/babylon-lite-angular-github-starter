import {
  Directive,
  ElementRef,
  effect,
  inject,
  input,
  type OnDestroy,
  type OnInit,
  signal,
} from '@angular/core';
import {
  addToScene,
  attachFreeControl,
  createEngine,
  createFreeCamera,
  createGround,
  createHemisphericLight,
  createSceneContext,
  createSphere,
  createStandardMaterial,
  disposeEngine,
  disposeScene,
  type EngineContext,
  markMaterialUboDirty,
  onBeforeRender,
  registerScene,
  type SceneContext,
  startEngine,
  stopEngine,
} from '@babylonjs/lite';
import type { ColorPreset } from './sidebar/sidebar';

const initialCameraPosition = { x: 0, y: 5, z: -10 };
const initialCameraTarget = { x: 0, y: 0, z: 0 };

const colorLookup: Record<ColorPreset, [number, number, number]> = {
  red: [1, 0, 0],
  green: [0, 1, 0],
  blue: [0, 0, 1],
};

/** Shows the 3D scene in a canvas. */
@Directive({
  selector: 'canvas[babylonCanvas]',
  exportAs: 'babylonCanvas',
})
export class BabylonCanvas implements OnInit, OnDestroy {
  private readonly canvas =
    inject<ElementRef<HTMLCanvasElement>>(ElementRef).nativeElement;

  public readonly color = input.required<ColorPreset>();

  private readonly _fps = signal(0);
  public readonly fps = this._fps.asReadonly();

  private readonly _error = signal<string | null>(null);
  public readonly error = this._error.asReadonly();

  private engine?: EngineContext;
  private scene?: SceneContext;
  private readonly sphereMaterial = createStandardMaterial();
  private detachCameraControl?: () => void;
  private destroyed = false;

  constructor() {
    effect(() => {
      this.sphereMaterial.diffuseColor = colorLookup[this.color()];
      markMaterialUboDirty(this.sphereMaterial);
    });
  }

  async ngOnInit(): Promise<void> {
    if (!navigator.gpu) {
      this._error.set('Babylon Lite requires a browser with WebGPU support.');
      return;
    }

    try {
      await this.createScene();
    } catch (error) {
      // Starting takes a moment. Errors do not matter if the canvas is gone by then.
      if (this.destroyed) return;
      console.error('Babylon Lite initialization failed.', error);
      this._error.set('Babylon Lite could not be initialized.');
    }
  }

  ngOnDestroy(): void {
    this.destroyed = true;
    this.detachCameraControl?.();
    if (this.engine) stopEngine(this.engine);
    if (this.scene) disposeScene(this.scene);
    if (this.engine) disposeEngine(this.engine);
  }

  public resetCamera(): void {
    if (!this.scene) return;
    // The camera remembers its direction internally, so a new one is the reliable way to reset it
    this.detachCameraControl?.();
    const camera = createFreeCamera(initialCameraPosition, initialCameraTarget);
    this.scene.camera = camera;
    this.detachCameraControl = attachFreeControl(
      camera,
      this.canvas,
      this.scene,
    );
  }

  private async createScene(): Promise<void> {
    const engine = await createEngine(this.canvas);
    // ngOnDestroy could not dispose the engine, because it did not exist yet
    if (this.destroyed) {
      disposeEngine(engine);
      return;
    }
    const scene = createSceneContext(engine);
    this.engine = engine;
    this.scene = scene;

    this.resetCamera();

    const light = createHemisphericLight([0, 1, 0]);
    light.intensity = 0.7;

    const sphere = createSphere(engine, { diameter: 2, segments: 32 });
    sphere.position.y = 1;
    sphere.material = this.sphereMaterial;

    const ground = createGround(engine, { width: 6, height: 6 });
    ground.material = createStandardMaterial();

    for (const object of [sphere, ground, light]) {
      addToScene(scene, object);
    }

    this.countFrames(scene);

    await registerScene(scene);
    if (this.destroyed) return;
    // Also resizes the canvas, so no ResizeObserver is needed
    await startEngine(engine);
  }

  private countFrames(scene: SceneContext): void {
    let frames = 0;
    let start = performance.now();
    onBeforeRender(scene, () => {
      frames++;
      const elapsed = performance.now() - start;
      if (elapsed < 1000) return;
      this._fps.set(Math.round((frames * 1000) / elapsed));
      frames = 0;
      start = performance.now();
    });
  }
}
