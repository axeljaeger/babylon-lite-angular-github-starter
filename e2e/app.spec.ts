import { expect, type Page, test } from '@playwright/test';

/** Looks at the middle of the screen, because the camera orbits the center of the sphere. */
async function sphereColor(page: Page) {
  const screenshot = (await page.screenshot()).toString('base64');
  const [r, g, b] = await page.evaluate(async (url) => {
    const image = await createImageBitmap(await (await fetch(url)).blob());
    const context = new OffscreenCanvas(1, 1).getContext('2d');
    context?.drawImage(image, -image.width * 0.5, -image.height * 0.5);
    return Array.from(context?.getImageData(0, 0, 1, 1).data ?? []);
  }, `data:image/png;base64,${screenshot}`);

  if (r > 2 * Math.max(g, b)) return 'red';
  if (g > 2 * Math.max(r, b)) return 'green';
  if (b > 2 * Math.max(r, g)) return 'blue';
  return `rgb(${r}, ${g}, ${b})`;
}

test('shows the 3D scene and changes the color of the sphere', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });

  await page.goto('/');
  await expect.poll(() => sphereColor(page)).toBe('red');

  await page.getByText('B', { exact: true }).click();
  await expect.poll(() => sphereColor(page)).toBe('blue');

  expect(errors).toEqual([]);
});
