import { expect, test } from "@playwright/test";
import { collectErrors, prepare } from "./helpers";

test.describe("páginas de projeto", () => {
  test("o card da home leva ao estudo de caso", async ({ page }) => {
    await prepare(page);
    await page.goto("/");

    const link = page.locator('a[href="/projetos/newelog.html"]').first();

    await expect(link).toContainText("Detalhes");

    await link.click();

    await expect(page).toHaveURL(/\/projetos\/newelog\.html$/);
    await expect(page.locator("main h2")).toContainText("NEWELOG");
  });

  test("mostra tecnologias, links externos seguros e contas de teste", async ({
    page,
  }) => {
    await prepare(page);

    const errors = collectErrors(page);

    await page.goto("/projetos/newelog.html");

    await expect(page.locator(".case-tech li img").first()).toBeVisible();

    await expect(page.locator(".project-help-btn")).toBeVisible();

    const external = page.locator('main a[target="_blank"]');
    await expect(external).toHaveCount(8);

    const externalLinks = await external.evaluateAll((elements) =>
      elements.map((element) => ({
        rel: element.getAttribute("rel") ?? "",
        href: element.getAttribute("href"),
      })),
    );

    for (const link of externalLinks) {
      expect(link.rel.split(/\s+/)).toContain("noopener");
      expect(link.href).toBeTruthy();
    }

    expect(errors).toEqual([]);
  });

  test("botão de contas de teste abre o modal com usuário e senha", async ({
    page,
  }) => {
    await prepare(page);
    await page.goto("/projetos/newelog.html");

    await page.locator(".project-help-btn").click();

    const dialog = page.getByRole("dialog");

    await expect(dialog).toBeVisible();

    await expect(dialog.locator(".credential-item").first()).toContainText(
      "Senha",
    );

    await page.keyboard.press("Escape");

    await expect(dialog).toBeHidden();
  });

  test("chamada final traz WhatsApp, LinkedIn, GitHub e e-mail", async ({
    page,
  }) => {
    await prepare(page);
    await page.goto("/projetos/newelog.html");

    const contact = page.locator("#contato");

    for (const name of ["WhatsApp", "LinkedIn", "GitHub", "E-mail"]) {
      await expect(contact.getByRole("link", { name })).toBeVisible();
    }
  });

  test("o card da página não se move com o mouse", async ({ page }) => {
    await prepare(page);
    await page.goto("/projetos/newelog.html");

    const cover = page.locator(".case-cover");

    await expect(cover).toBeVisible();

    const before = await cover.boundingBox();

    expect(before).not.toBeNull();

    await cover.hover({ position: { x: 20, y: 20 } });
    await page.mouse.move(300, 200);

    const after = await cover.boundingBox();

    expect(after).toEqual(before);
  });

  test("projeto sem contas de teste não mostra a seção", async ({ page }) => {
    await prepare(page);
    await page.goto("/projetos/planet-spotter.html");

    await expect(page.locator(".project-help-btn")).toHaveCount(0);
  });

  test("navegação entre projetos é circular, sem fim", async ({ page }) => {
    await prepare(page);

    // Primeiro projeto: próximo segue a ordem; anterior leva ao último.
    await page.goto("/projetos/planet-spotter.html");

    await expect(page.locator('.case-pager a[rel="next"]')).toHaveAttribute(
      "href",
      "/projetos/janosys-api.html",
    );

    const previous = page.locator('.case-pager a[rel="prev"]');

    await expect(previous).toContainText("Ir ao último projeto");

    await expect(previous).toHaveAttribute(
      "href",
      "/projetos/calculadora-de-matrizes.html",
    );

    // Último projeto: próximo volta ao primeiro.
    await page.goto("/projetos/calculadora-de-matrizes.html");

    const next = page.locator('.case-pager a[rel="next"]');

    await expect(next).toContainText("Voltar ao primeiro projeto");

    await expect(next).toHaveAttribute("href", "/projetos/planet-spotter.html");
  });

  test("menu interno lista só seções preenchidas e leva até elas", async ({
    page,
  }) => {
    await prepare(page);
    await page.goto("/projetos/newelog.html");

    const toc = page.getByRole("navigation", { name: "Nesta página" });

    await expect(
      toc.getByRole("link", { name: "Problema identificado" }),
    ).toBeVisible();

    const architectureLink = toc.getByRole("link", {
      name: "Arquitetura e metodologia",
    });

    await architectureLink.click();

    await expect(page).toHaveURL(/#arquitetura$/);
    await expect(page.locator("#arquitetura")).toBeInViewport();

    await expect(architectureLink).toHaveAttribute("aria-current", "true");
  });

  test("projeto com estudo parcial exibe seções preenchidas e esconde vazias", async ({
    page,
  }) => {
    await prepare(page);
    await page.goto("/projetos/planet-spotter.html");

    // Seções permanentes.
    await expect(page.locator("#tecnologias")).toBeVisible();
    await expect(page.locator("#galeria")).toBeVisible();
    await expect(page.locator("#links")).toBeVisible();

    // Seções preenchidas no frontmatter.
    await expect(page.locator("#contexto")).toBeVisible();
    await expect(page.locator("#atuacao")).toBeVisible();
    await expect(page.locator("#resultados")).toBeVisible();

    // Seções sem dados.
    await expect(page.locator("#problema")).toHaveCount(0);
    await expect(page.locator("#objetivos")).toHaveCount(0);
    await expect(page.locator("#arquitetura")).toHaveCount(0);
  });

  test("lightbox abre, navega por teclado e devolve o foco", async ({
    page,
  }) => {
    await prepare(page);
    await page.goto("/projetos/newelog.html");

    const shot = page.locator("a[data-lightbox]").first();

    await shot.scrollIntoViewIfNeeded();
    await shot.click();

    const dialog = page.getByRole("dialog", {
      name: "Galeria de imagens do projeto",
    });

    await expect(dialog).toBeVisible();

    await expect(dialog.locator(".lightbox-image")).toBeVisible();

    await expect(dialog.getByRole("button", { name: "Fechar" })).toBeFocused();

    // Navegação por teclado.
    await page.keyboard.press("ArrowRight");

    await expect(dialog.locator(".lightbox-image")).toBeVisible();

    await page.keyboard.press("Escape");

    await expect(dialog).toBeHidden();

    await expect(shot).toBeFocused();
  });

  test("menu lateral lista todas as seções do projeto no desktop e no celular", async ({
    page,
  }) => {
    await prepare(page);

    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto("/projetos/newelog.html");

    const toc = page.getByRole("navigation", { name: "Nesta página" });

    const sections = await toc.getByRole("link").count();

    expect(sections).toBeGreaterThan(8);

    const tocBox = await toc.boundingBox();
    const sobreBox = await page.locator("#sobre").boundingBox();

    expect(tocBox).not.toBeNull();
    expect(sobreBox).not.toBeNull();

    expect(tocBox!.x + tocBox!.width).toBeLessThanOrEqual(sobreBox!.x);

    // Uma seção por ponto, mais o contato.
    await expect(page.locator(".side-dot")).toHaveCount(sections + 1);

    await expect(page.locator('.side-dot[aria-label="Contato"]')).toHaveCount(
      1,
    );

    // Verificação da navegação mobile.
    await page.setViewportSize({ width: 390, height: 800 });
    await page.reload();

    await expect(toc).toBeHidden();

    const bar = page.getByRole("navigation", {
      name: "Navegação mobile",
    });

    await expect(bar.locator(".nav-mobile-btn")).toHaveCount(sections + 1);

    await expect(
      bar.getByRole("button", {
        name: "Minha atuação e soft skills",
      }),
    ).toBeAttached();

    await bar.getByRole("button", { name: "Desafios técnicos" }).click();

    await expect(page.locator("#desafios")).toBeInViewport();
  });
});
