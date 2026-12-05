import { expect, test } from "./base";

const filas = (page: import("@playwright/test").Page) =>
  page.locator("#resultados-listado + * > article");

test.describe("Paginación de listados", () => {
  test("categoría grande: 24 por página, conteo, URL y Atrás", async ({ page }) => {
    await page.goto("/categoria/abarrotes");
    await expect(filas(page)).toHaveCount(24);
    await expect(page.locator("#resultados-listado")).toContainText(/Mostrando 1–24 de \d+ productos/);

    const nav = page.getByRole("navigation", { name: "Paginación" });
    await expect(nav.getByRole("link", { name: "Ir a la página 1" })).toHaveAttribute("aria-current", "page");
    await nav.getByRole("link", { name: "Ir a la página 2" }).click();
    await page.waitForURL("**/categoria/abarrotes?page=2");
    await expect(page.locator("#resultados-listado")).toContainText("Mostrando 25–48");
    await expect(filas(page)).toHaveCount(24);
    await expect(page).toHaveTitle(/Abarrotes — Página 2/);
    await expect(page.locator("#resultados-listado")).toBeFocused();

    await page.goBack();
    await page.waitForURL(/\/categoria\/abarrotes$/);
    await expect(page.locator("#resultados-listado")).toContainText("Mostrando 1–24");
  });

  test("la página 1 se enlaza sin ?page= y el pie siempre se alcanza", async ({ page }) => {
    await page.goto("/categoria/abarrotes?page=3");
    const nav = page.getByRole("navigation", { name: "Paginación" });
    await expect(nav.getByRole("link", { name: "Ir a la página 1" })).toHaveAttribute(
      "href",
      "/categoria/abarrotes",
    );
    await page.getByRole("contentinfo").scrollIntoViewIfNeeded();
    await expect(page.getByRole("contentinfo")).toBeInViewport();
  });

  test("page inválida se corrige: abc y 0 → 1; fuera de rango → última", async ({ page }) => {
    for (const malo of ["abc", "0", "2.5", "-1"]) {
      await page.goto(`/categoria/abarrotes?page=${malo}`);
      await expect(page.locator("#resultados-listado")).toContainText("Mostrando 1–24");
    }
    await page.goto("/categoria/abarrotes?page=99999");
    await page.waitForURL(/\/categoria\/abarrotes\?page=\d+$/);
    const estado = page.locator("#resultados-listado");
    const m = /Página (\d+) de (\d+)/.exec(await estado.innerText());
    expect(m && m[1] === m[2]).toBeTruthy();
    await expect(
      page.getByRole("navigation", { name: "Paginación" }).getByRole("link", { name: /Siguiente/ }),
    ).toHaveCount(0);
  });

  test("operable con teclado: Siguiente avanza y deja el foco en los resultados", async ({ page }) => {
    await page.goto("/categoria/abarrotes");
    await page.waitForLoadState("networkidle");
    const siguiente = page.getByRole("navigation", { name: "Paginación" }).getByRole("link", { name: /Siguiente/ });
    await siguiente.focus();
    await page.keyboard.press("Enter");
    await page.waitForURL("**/categoria/abarrotes?page=2");
    await expect(page.locator("#resultados-listado")).toBeFocused();
  });

  test("la búsqueda conserva q al paginar", async ({ page }) => {
    await page.goto("/buscar?q=a");
    const nav = page.getByRole("navigation", { name: "Paginación" });
    await nav.getByRole("link", { name: "Ir a la página 2" }).click();
    await page.waitForURL(/\/buscar\?q=a&page=2/);
    await expect(filas(page).first()).toBeVisible();
  });

  test("ofertas: nunca más de 24 tarjetas", async ({ page }) => {
    await page.goto("/ofertas");
    expect(await filas(page).count()).toBeLessThanOrEqual(24);
  });

  test("móvil 375 px: paginador compacto sin desbordar", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto("/categoria/abarrotes?page=18");
    const nav = page.getByRole("navigation", { name: "Paginación" });
    await expect(nav).toContainText("Página 18 de");
    await expect(nav.getByRole("link", { name: "Ir a la página 17" })).toBeHidden();
    const ancho = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(ancho).toBeLessThanOrEqual(375);
  });
});
