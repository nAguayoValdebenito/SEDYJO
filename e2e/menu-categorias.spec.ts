import { expect, test } from "./base";

const API = "http://localhost:3199";

/** Categorías con productos, tal como las entrega la API (la lista cambia con el negocio). */
async function categoriasDeLaApi(request: import("@playwright/test").APIRequestContext) {
  const respuesta = await request.get(`${API}/api/v1/categories`);
  const cuerpo = (await respuesta.json()) as { name: string; count: number }[] | { data: { name: string; count: number }[] };
  const lista = Array.isArray(cuerpo) ? cuerpo : cuerpo.data;
  return lista.filter((c) => c.count > 0).map((c) => c.name);
}

const abrir = (page: import("@playwright/test").Page) =>
  page.getByRole("button", { name: "Menú de categorías" });

test.describe("Menú de categorías", () => {
  for (const tam of [
    { width: 1440, height: 900 },
    { width: 1024, height: 768 },
  ]) {
    test(`escritorio ${tam.width}×${tam.height}: cabe en la ventana y llega a todas las categorías`, async ({
      page,
      request,
    }) => {
      await page.setViewportSize(tam);
      await page.goto("/");
      await page.waitForLoadState("networkidle");
      await abrir(page).click();
      const panel = page.locator("#menu-categorias");
      await expect(panel).toBeVisible();

      const caja = await panel.boundingBox();
      expect(caja).not.toBeNull();
      expect(caja!.y + caja!.height).toBeLessThanOrEqual(tam.height);

      const grupos = page.getByRole("navigation", { name: "Grupos de categorías" }).getByRole("button");
      const nombres = new Set<string>();
      for (let i = 0; i < (await grupos.count()); i++) {
        await grupos.nth(i).click();
        const enlaces = panel.getByRole("region").locator("a[href^='/categoria/']");
        for (const texto of await enlaces.allInnerTexts()) nombres.add(texto.split("\n")[0]!.trim());
      }
      const esperadas = await categoriasDeLaApi(request);
      expect([...nombres].sort()).toEqual([...esperadas].sort());
    });
  }

  test("escritorio: teclado (flechas, derecha, Escape devuelve el foco)", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    const boton = abrir(page);
    await boton.focus();
    await page.keyboard.press("ArrowDown");
    const grupos = page.getByRole("navigation", { name: "Grupos de categorías" }).getByRole("button");
    await expect(grupos.first()).toBeFocused();
    await expect(boton).toHaveAttribute("aria-expanded", "true");

    await page.keyboard.press("ArrowDown");
    await expect(grupos.nth(1)).toBeFocused();
    await expect(grupos.nth(1)).toHaveAttribute("aria-expanded", "true");
    await page.keyboard.press("ArrowRight");
    await expect(page.locator("#menu-categorias").getByRole("region").getByRole("link").first()).toBeFocused();
    await page.keyboard.press("ArrowLeft");
    await expect(grupos.nth(1)).toBeFocused();

    await page.keyboard.press("Escape");
    await expect(boton).toBeFocused();
    await expect(boton).toHaveAttribute("aria-expanded", "false");
    await expect(page.locator("#menu-categorias")).toBeHidden();
  });

  test("escritorio: navegar cierra el menú y marca la categoría actual", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    await abrir(page).click();
    await page.locator("#menu-categorias").getByRole("link", { name: /^Abarrotes/ }).click();
    await page.waitForURL("**/categoria/abarrotes");
    await expect(page.locator("#menu-categorias")).toBeHidden();
    await abrir(page).click();
    await expect(
      page.locator("#menu-categorias").getByRole("link", { name: /^Abarrotes/ }),
    ).toHaveAttribute("aria-current", "page");
  });

  test("móvil 375 px: dos niveles, todas las categorías alcanzables y Escape cierra", async ({
    page,
    request,
  }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    const boton = abrir(page);
    await boton.click();
    const cajon = page.getByRole("dialog", { name: "Categorías" });
    await expect(cajon).toBeVisible();

    const nombresDeGrupo = await cajon.locator("ul button").allInnerTexts();
    expect(nombresDeGrupo.length).toBeGreaterThan(1);

    const nombres = new Set<string>();
    for (const grupo of nombresDeGrupo) {
      await cajon.getByRole("button", { name: grupo.trim() }).click();
      const enlaces = cajon.locator("a[href^='/categoria/']:not([href*='#'])");
      for (const texto of await enlaces.allInnerTexts()) nombres.add(texto.split("\n")[0]!.trim());
      await cajon.getByRole("button", { name: "Volver" }).click();
    }
    const esperadas = await categoriasDeLaApi(request);
    expect([...nombres].sort()).toEqual([...esperadas].sort());

    await page.keyboard.press("Escape");
    await expect(cajon).toBeHidden();
    await expect(boton).toBeFocused();
  });
});
