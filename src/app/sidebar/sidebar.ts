import { Component, input, model, output } from '@angular/core';
import { FormsModule } from '@angular/forms';

export type ColorPreset = 'red' | 'green' | 'blue';

@Component({
  selector: 'details[sidebar]',
  templateUrl: './sidebar.html',
  styleUrl: './sidebar.css',
  imports: [FormsModule],
})
export class Sidebar {
  public readonly fps = input(0);
  public readonly color = model.required<ColorPreset>();
  public readonly resetCamera = output();
}
