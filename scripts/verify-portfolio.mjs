import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { chromium } from "playwright-core";

const base = (process.env.BASE_URL || "http://localhost:4174").replace(/\/$/, "");
const output = process.env.SCREENSHOT_DIR || "/tmp/portfolio-ui-check";
const names = [
  "Praxigen",
  "Relage",
  "Praxess",
  "NeurTalk",
  "Startup CRM",
  "Gordon",
  "grndwork",
  "ForeverData",
];
const errors = [];
await mkdir(output, { recursive: true });
const browser = await chromium.launch({ channel: "chrome", headless: true });
const button = (page, name) => page.getByRole("button", { name, exact: true });
const capture = (page, name) => page.screenshot({ path: `${output}/${name}.png` });

async function open(width, height, path = "/", reducedMotion = "no-preference") {
  const page = await browser.newPage({
    viewport: { width, height },
    reducedMotion,
    isMobile: width <= 500,
    hasTouch: width <= 500,
  });
  page.setDefaultTimeout(10000);
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("response", (response) => {
    if (response.status() >= 400) errors.push(`${response.status()} ${response.url()}`);
  });
  await page.goto(base + path, { waitUntil: "domcontentloaded" });
  await page.locator("h1").waitFor();
  await page.evaluate(() => document.fonts.ready);
  await page.waitForFunction(
    () =>
      !document.querySelector(".intro") ||
      document.querySelector(".intro-actions").style.opacity === "1" ||
      matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  // External SVG references can resolve to an empty mark even when the file loads.
  await page.waitForFunction(() => {
    const icon = document.querySelector('link[rel="icon"]').getAttribute("href");
    const prints = document.querySelectorAll(".brand use");
    return (
      prints.length > 0 &&
      Array.from(prints).every(
        (print) => print.getBBox().width > 0 && print.getAttribute("href").split("#")[0] === icon,
      )
    );
  });
  return page;
}

async function checkBounds(page) {
  const overflow = await page.evaluate(() => {
    const nodes = document.querySelectorAll(
      ".intro-actions, .nav-bar, .section-row, .project article, .experience-controls, .footer-line, .resume-section, dialog",
    );
    return Array.from(nodes)
      .filter((el) => el.scrollWidth > el.clientWidth + 9)
      .map((el) => el.className || el.tagName);
  });
  assert.deepEqual(overflow, [], "Elements exceed their containers");
  assert.equal(
    await page.evaluate(() => document.documentElement.scrollWidth > innerWidth),
    false,
    "Page overflows horizontally",
  );
}

async function visitSection(page, id) {
  const menu = button(page, "Open navigation");
  if (await menu.isVisible()) await menu.click();
  await page.locator(`.nav-links a[href="#${id}"]`).click();
  await page.waitForURL("**/#" + id);
  await page.waitForFunction((id) => {
    const rect = document.getElementById(id).getBoundingClientRect();
    const offset = document.querySelector(".site-nav").getBoundingClientRect().bottom;
    return (
      Math.abs(rect.top - offset) < 2 ||
      (rect.top > offset && window.innerHeight + scrollY >= document.body.scrollHeight - 1)
    );
  }, id);
  // Verify the resting position, including any smooth scroll after a hash change.
  await page.waitForTimeout(200);
  const top = await page.locator("#" + id).evaluate((el) => el.getBoundingClientRect().top);
  const nav = await page.locator(".site-nav").boundingBox();
  assert.ok(top >= nav.height - 2 && top < page.viewportSize().height, id + " hidden by header");
}

async function checkScreens(page, count) {
  const screen = page.locator("dialog .project-screen");
  const seen = new Set();
  for (let i = 0; i < count; i++) {
    const src = await screen.getAttribute("href");
    await screen.locator("img").evaluate((el) => el.decode());
    seen.add(src);
    if (i + 1 < count) {
      if (i % 2) await page.keyboard.press("ArrowRight");
      else await button(page, "Next screen").click();
    }
  }
  assert.equal(seen.size, count);
  if (count === 3) assert.ok(seen.has("/projects/relage-setup.webp"));
  if (count > 1) {
    await button(page, "Next screen").click();
    assert.equal(await screen.getAttribute("href"), Array.from(seen)[0]);
    await page.keyboard.press("ArrowLeft");
    assert.equal(await screen.getAttribute("href"), Array.from(seen).at(-1));
  }
}

async function checkCover(page, preview) {
  await preview
    .locator("img")
    .evaluateAll((images) => Promise.all(images.map((el) => el.decode())));
  const cover = await preview.locator(".featured").elementHandle();
  await preview.hover();
  await page.waitForFunction((el) => {
    return (
      getComputedStyle(el.querySelector(".interface")).opacity === "1" &&
      getComputedStyle(el.querySelector(".project-mark")).opacity === "0"
    );
  }, cover);
  const hint = await preview.locator(".open-hint").boundingBox();
  const screen = await preview.locator(".interface").boundingBox();
  assert.ok(screen.x + screen.width < hint.x, "Plus icon overlaps the product screen");
  await page.mouse.move(1, 1);
  await page.waitForFunction((el) => {
    return (
      getComputedStyle(el.querySelector(".interface")).opacity === "0" &&
      getComputedStyle(el.querySelector(".project-mark")).opacity === "1"
    );
  }, cover);
}

async function checkProjects(page, all) {
  const previews = page.locator(".preview");
  for (const [i, name] of names.entries()) {
    if (!all && i > 1) break;
    const preview = previews.nth(i);
    await preview.scrollIntoViewIfNeeded();
    await preview.locator(".interface").evaluate((el) => el.decode());
    const href = await page
      .getByRole("link", { name: new RegExp("^Open " + name + "(:|$)") })
      .getAttribute("href");
    if (name === "ForeverData") assert.equal(href, "/projects/foreverdata-interface.webp");
    else assert.match(href, /^https:\/\//);
    if (all && i < 2) await checkCover(page, preview);
    if (all) await preview.click();
    else await preview.tap();
    const dialog = page.getByRole("dialog", { name, exact: true });
    await dialog.waitFor();
    assert.equal(await dialog.locator("header a").getAttribute("href"), href);
    await checkScreens(page, [8, 3][i] ?? 1);
    await checkBounds(page);
    await page.keyboard.press("Escape");
    await dialog.waitFor({ state: "detached" });
    assert.ok(
      await preview.evaluate((el) => el === document.activeElement),
      name + " did not restore focus",
    );
  }
}

async function checkStack(page) {
  const stack = button(page, "Show next photo");
  const src = () => page.locator('.print[aria-hidden="false"] img').getAttribute("src");
  assert.match(await src(), /maya-gerdes-headshot/);
  await stack.click();
  await page.waitForTimeout(500);
  assert.match(await src(), /kayak/);
  const { x, y, width } = await stack.boundingBox();
  await page.mouse.move(x + width * 0.6, y + 90);
  await page.mouse.down();
  await page.mouse.move(x + width * 0.25, y + 90, { steps: 14 });
  await page.mouse.up();
  await page.waitForTimeout(500);
  assert.match(await src(), /softball-helmet/, "A drag must advance exactly one photo");
}

async function checkPersonal(page, width) {
  const row = page.locator(".personal-strip");
  const next = button(page, "Next collection item");
  assert.equal(await row.locator("figure").count(), 8);
  await next.click();
  await page.waitForFunction(() => document.querySelector(".personal-strip").scrollLeft > 10);
  const drawing = row.locator(".personal-image-flip");
  await drawing.scrollIntoViewIfNeeded();
  await drawing.focus();
  await page.keyboard.press("Enter");
  assert.equal(await drawing.getAttribute("aria-pressed"), "true");
  await page.waitForTimeout(720);
  const bounds = await drawing.boundingBox();
  assert.ok(bounds.x >= 0 && bounds.x + bounds.width <= width, "Focused drawing must be visible");
  await capture(page, "drawing-" + width);
  await drawing.click();
  assert.equal(await drawing.getAttribute("aria-pressed"), "false");
  await row.locator(".photo-button").first().click();
  await page.locator(".viewed-photo img").evaluate((el) => el.decode());
  await button(page, "Next photo").click();
  await page.waitForFunction(() =>
    document.querySelector(".viewed-photo img")?.src.includes("softball"),
  );
  await button(page, "Close").click();
  for (const title of ["Clair de Lune at fifteen.", "Music by the lake."]) {
    await button(page, "Play " + title).click();
    await page.waitForFunction(() => document.querySelector("dialog video")?.currentTime > 0);
    await page.keyboard.press("Escape");
    assert.equal(await page.locator("video").count(), 0);
  }
}

try {
  for (const [width, height] of [
    [1920, 1080],
    [1440, 900],
    [1440, 650],
    [1024, 768],
    [901, 650],
    [768, 1024],
    [621, 820],
    [390, 844],
    [320, 740],
  ]) {
    const page = await open(width, height);
    assert.deepEqual(await page.locator(".project h3").allTextContents(), names);
    assert.match(await page.locator(".intro-line").innerText(), /University of Michigan/);
    assert.match(
      await page.locator(".about-facts").innerText(),
      /Genetics \+ consciousness \+ tech/,
    );
    await checkBounds(page);
    await page
      .locator(".prints img")
      .evaluateAll((images) => Promise.all(images.map((el) => el.decode())));
    await capture(page, `intro-${width}-${height}`);
    if (width === 1440 && height === 900) await checkStack(page);
    await visitSection(page, "work");
    await page.waitForFunction(() => document.querySelector(".project").style.opacity === "1");
    await capture(page, `work-${width}-${height}`);
    await button(page, "List view").click();
    await page.locator(".projects.list").waitFor();
    await checkBounds(page);
    await button(page, "Grid view").click();
    if ((width === 1440 && height === 900) || width === 390) {
      await checkProjects(page, width === 1440);
      await visitSection(page, "experience");
      await page.getByRole("tab", { name: "Work", exact: true }).focus();
      for (const [key, label] of [
        ["ArrowRight", "Research"],
        ["ArrowRight", "Clubs"],
        ["End", "Honors + Awards"],
        ["Home", "Work"],
      ]) {
        await page.keyboard.press(key);
        assert.equal(await page.getByRole("tab", { selected: true }).innerText(), label);
        await page.waitForTimeout(360);
        await page
          .locator(".logo-mark img")
          .evaluateAll((images) => Promise.all(images.map((el) => el.decode())));
      }
      await visitSection(page, "about");
      await visitSection(page, "personal");
      await checkPersonal(page, width);
    }
    await page.close();
    console.log("PASS", width, height);
  }

  const reduced = await open(1280, 800, "/", "reduce");
  await reduced.locator(".site-nav .brand").hover();
  assert.ok(
    await reduced
      .locator(".site-nav .brand use")
      .evaluateAll((prints) =>
        prints.every((print) => getComputedStyle(print).transform === "none"),
      ),
    "The logo should stay still with reduced motion",
  );
  await button(reduced, "Show next photo").click();
  await visitSection(reduced, "experience");
  await visitSection(reduced, "work");
  await button(reduced, "List view").focus();
  await reduced.keyboard.press("Tab");
  await reduced.waitForFunction(
    () => getComputedStyle(document.querySelector(".featured .interface")).opacity === "1",
  );
  await reduced.keyboard.press("Enter");
  await checkScreens(reduced, 8);
  await reduced.keyboard.press("Escape");
  await visitSection(reduced, "personal");
  await checkPersonal(reduced, 1280);
  await reduced.close();
  console.log("PASS reduced motion");

  for (const path of ["/me", "/resume"]) {
    for (const width of [390, 1280]) {
      const page = await open(width, 844, path);
      await checkBounds(page);
      if (width === 390) {
        await button(page, "Open navigation").click();
        await page.keyboard.press("Escape");
        assert.equal(await button(page, "Open navigation").getAttribute("aria-expanded"), "false");
      }
      if (path === "/me") {
        assert.equal(await page.locator(".personal-feed figure").count(), 41);
        await page.locator(".personal-feed .photo-button").first().click();
        await page.keyboard.press("ArrowRight");
        await page.locator(".viewed-photo img").evaluate((el) => el.decode());
        await button(page, "Close").click();
      } else {
        const url = await page.locator(".resume-download").getAttribute("href");
        const response = await page.request.get(base + url);
        assert.equal((await response.body()).subarray(0, 5).toString(), "%PDF-");
      }
      await capture(page, path.slice(1) + "-" + width);
      await page.close();
      console.log("PASS", path, width);
    }
  }
  assert.deepEqual(errors, [], "Browser errors");
  console.log("All checks passed. Screenshots:", output);
} finally {
  await browser.close();
}
