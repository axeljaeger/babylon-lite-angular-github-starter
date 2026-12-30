import { Component, signal } from '@angular/core';
import { BabylonCanvas } from './babylon-canvas';
import { type ColorPreset, Sidebar } from './sidebar/sidebar';

@Component({
  selector: 'app-root',
  imports: [BabylonCanvas, Sidebar],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  protected readonly color = signal<ColorPreset>('red');
}
