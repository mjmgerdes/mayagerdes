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
  const icon = await page.locator('link[rel="icon"][type="image/svg+xml"]').getAttribute("href");
  assert.equal(icon, "/favicon-blue.svg?v=4");
  await page
    .locator(".brand img")
    .first()
    .evaluate((img) => img.decode());
  for (const img of await page.locator(".brand img").all()) {
    assert.equal(await img.getAttribute("src"), icon);
  }
  assert.equal(await page.locator("audio, .recordings, #record-slot").count(), 0);
  return page;
}

async function checkBounds(page) {
  const overflow = await page.evaluate(() => {
    const nodes = document.querySelectorAll(
      ".intro-actions, .nav-bar, .section-row, .project article, .experience-controls, .footer-line, .resume-section, dialog, .slide-nav",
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
    const strip = page.locator("dialog .proof-strip button");
    assert.equal(await strip.count(), count);
    await strip.nth(1).click();
    assert.equal(
      await screen.getAttribute("href"),
      await strip.nth(1).locator("img").getAttribute("src"),
    );
    assert.equal(await strip.nth(1).getAttribute("aria-pressed"), "true");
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
  const thumb = preview.locator(".proof-strip > span").nth(1);
  await thumb.hover();
  const image = await thumb.locator("img").getAttribute("src");
  assert.equal(await preview.locator(".interface").getAttribute("src"), image);
  await thumb.click();
  assert.equal(await page.locator("dialog .project-screen").getAttribute("href"), image);
  await button(page, "Close").click();
  await page.mouse.move(1, 1);
  await page.waitForFunction((el) => {
    return (
      getComputedStyle(el.querySelector(".interface")).opacity === "0" &&
      getComputedStyle(el.querySelector(".project-mark")).opacity === "1"
    );
  }, cover);
}

async function checkProjects(page, all) {
  if (all) {
    const row = page.locator('[data-project="Gordon"] .preview');
    await row.focus();
    const enlarged = button(page, "Enlarge Gordon");
    await enlarged.waitFor();
    await enlarged.click();
    await page.getByRole("dialog", { name: "Gordon" }).waitFor();
    await page.keyboard.press("Escape");
    await page.locator('[data-project="NeurTalk"]').hover();
    await button(page, "Enlarge NeurTalk").waitFor();
  }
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

async function checkDepth(page, reduced = false) {
  const measure = () =>
    page.evaluate(() => {
      const top = (selector) => document.querySelector(selector).getBoundingClientRect().top;
      return {
        prints: top('.print[data-layer="0"]') - top('.print[data-layer="2"]'),
        glass: top(".featured .cover-art") - top(".featured"),
      };
    });
  const before = await measure();
  await page.evaluate(() => scrollTo({ top: 220, behavior: "instant" }));
  await page.waitForTimeout(320);
  const after = await measure();
  if (reduced) {
    assert.ok(
      Math.abs(after.prints - before.prints) < 1 && Math.abs(after.glass - before.glass) < 1,
    );
  } else {
    assert.ok(after.prints > before.prints + 8, "The prints should separate on scroll");
    assert.ok(after.glass > before.glass + 2, "The glass should move behind the mark");
  }
  await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
  await page.waitForTimeout(320);
  assert.ok(Math.abs((await measure()).prints - before.prints) < 1, "Prints should return to rest");
}

async function checkArtwork(page, width) {
  const art = page.locator(".cortex canvas");
  const plate = page.locator(".thesis");
  const paper = plate.locator(".plate-paper");
  await plate.evaluate((el) =>
    scrollBy({ top: el.getBoundingClientRect().top - innerHeight * 0.85, behavior: "instant" }),
  );
  await page.waitForTimeout(520);
  const inset = await paper.evaluate((el) => getComputedStyle(el).clipPath);
  await plate.evaluate((el) => el.scrollIntoView({ behavior: "instant" }));
  const rotation = page.getByRole("slider", { name: "Rotate cerebral cortex" });
  await rotation.waitFor();
  await paper.locator("img").evaluate((img) => img.decode());
  await page.waitForTimeout(700);
  await capture(page, "cortex-" + width);
  // Sample rendered pixels, not just the canvas bounds. WebGL clears its buffer after a frame.
  const sample = async () => {
    const pixels = await art.screenshot();
    return page.evaluate(async (data) => {
      const img = new Image();
      img.src = "data:image/png;base64," + data;
      await img.decode();
      const ctx = document.createElement("canvas").getContext("2d");
      ctx.drawImage(img, 0, 0, 110, 90);
      const rgba = ctx.getImageData(0, 0, 110, 90).data;
      let ink = 0,
        edge = 0,
        sum = 0;
      for (let i = 0; i < rgba.length; i += 4) {
        if (rgba[i] < 90 || rgba[i + 2] < 180) continue;
        ink++;
        sum += i;
        const x = (i / 4) % 110;
        const y = Math.floor(i / 440);
        if (!x || x === 109 || !y || y === 89) edge++;
      }
      return { ink, edge, sum };
    }, pixels.toString("base64"));
  };
  const before = await sample();
  assert.ok(before.ink > 1500 && before.edge === 0, JSON.stringify(before));
  assert.notEqual(await paper.evaluate((el) => getComputedStyle(el).clipPath), inset);
  const depth = () =>
    plate.evaluate((el) => {
      const offset = (selector) =>
        el.querySelector(selector).getBoundingClientRect().top - el.getBoundingClientRect().top;
      return offset(".plate-paper img") - offset(".cortex-print");
    });
  const initialDepth = await depth();
  const startAngle = await rotation.inputValue();
  await page.evaluate(() => scrollBy({ top: 110, behavior: "instant" }));
  await page.waitForTimeout(520);
  assert.notEqual(startAngle, await rotation.inputValue(), "The model should follow the scroll");
  assert.ok((await depth()) > initialDepth + 5, "The shoreline should lag behind the print");
  await rotation.press("End");
  await page.waitForTimeout(750);
  assert.equal(await rotation.inputValue(), "180");
  const after = await sample();
  assert.ok(
    after.ink > 1500 && after.edge === 0 && after.sum !== before.sum,
    JSON.stringify(after),
  );
  const box = await art.boundingBox();
  await page.mouse.move(box.x + box.width * 0.78, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width * 0.24, box.y + box.height / 2, { steps: 6 });
  await page.mouse.up();
  assert.ok(Number(await rotation.inputValue()) < 60);
  const chosenAngle = await rotation.inputValue();
  await page.evaluate(() => scrollBy({ top: -110, behavior: "instant" }));
  await page.waitForTimeout(420);
  assert.equal(await rotation.inputValue(), chosenAngle, "Manual rotation takes priority");
}

async function checkCities(page, mobile) {
  for (const [city, src] of [
    ["Ann Arbor", "michigan-stadium"],
    ["New York", "yankees-game"],
  ]) {
    const place = button(page, city);
    if (mobile) await place.tap();
    else await place.hover();
    await page.locator('.city-print img[src*="' + src + '"]').evaluate((el) => el.decode());
    if (mobile) await button(page, "Return to photo stack").tap();
    else await page.mouse.move(2, 2);
    await page.locator(".city-print").waitFor({ state: "detached" });
    assert.match(
      await page.locator('.print[aria-hidden="false"] img').getAttribute("src"),
      /maya-gerdes-headshot/,
    );
  }
}

async function checkStack(page) {
  for (const [index, preview] of ["praxigen", "cortex", "michigan"].entries()) {
    await page.locator(".intro-line a").nth(index).hover();
    await page.locator(`.print[data-preview="${preview}"] img`).evaluate((el) => el.decode());
  }
  await page.mouse.move(1, 1);
  await page.waitForFunction(() => !document.querySelector(".city-print"));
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

async function checkAbout(page, width) {
  const bio = await page.locator(".about-copy").innerText();
  assert.match(
    await page.locator(".about-copy h3").innerText(),
    /I study neuroscience, business, and entrepreneurship at the University of Michigan/,
  );
  for (const topic of ["CRISPR lab", "Michigan Blockchain", "MCombinator", "Praxigen", "EEG"]) {
    assert.ok(bio.includes(topic), "Missing from About: " + topic);
  }
  assert.match(bio, /scope of human consciousness/);
  const snapshots = page.locator(".snapshot");
  const sources = ["laptops", "spacesuit", "lab-bench"];
  assert.deepEqual(
    await snapshots
      .locator("img")
      .evaluateAll((images) => images.map((el) => el.src.split("/").pop())),
    sources.map((name) => name + ".webp"),
  );
  const offset = () =>
    snapshots.evaluateAll(
      ([wide, suit]) => suit.getBoundingClientRect().top - wide.getBoundingClientRect().top,
    );
  const before = await offset();
  await page.evaluate(() => scrollBy({ top: 180, behavior: "instant" }));
  await page.waitForTimeout(220);
  const reduced = await page.evaluate(() => matchMedia("(prefers-reduced-motion: reduce)").matches);
  const travel = before - (await offset());
  assert.ok(
    reduced ? Math.abs(travel) < 1 : travel > 2,
    "About parallax should respect reduced motion",
  );
  await page.evaluate(() => scrollBy({ top: -180, behavior: "instant" }));
  await page.waitForTimeout(300);
  await checkBounds(page);
  await capture(page, "about-" + width);
  const link = button(page, "space exploration");
  await link.focus();
  await page.locator(".snapshot[data-lit=true] img[src*='spacesuit']").waitFor();
  await page.keyboard.press("Enter");
  await page.locator('.viewed-photo img[src*="spacesuit"]').evaluate((img) => img.decode());
  await page.keyboard.press("ArrowRight");
  await page.locator('.viewed-photo img[src*="lab-bench"]').evaluate((img) => img.decode());
  await page.keyboard.press("Escape");
  assert.ok(await link.evaluate((el) => el === document.activeElement));
  await snapshots.first().click();
  await page.locator('.viewed-photo img[src*="laptops"]').evaluate((img) => img.decode());
  await button(page, "Close").click();
}

async function checkMason(container, photo = false) {
  const drawing = container.locator(".align-mason");
  const shown = drawing.locator("img:visible");
  const expected = photo ? "mason-reference.JPG" : "mason-drawing.webp";
  await drawing.locator(`img[src$="${expected}"]`).waitFor({ state: "visible" });
  assert.equal(await shown.count(), 1, "Only the selected face should be visible");
  assert.equal(await drawing.getAttribute("aria-pressed"), String(photo));
  await shown.evaluate((img) => img.decode());
}

async function checkArchive(page, width) {
  const frames = page.locator(".personal-feed figure");
  const all = await frames.evaluateAll((figures) =>
    figures.map((el) => el.querySelector("img").src),
  );
  assert.equal(all.length, 48);
  assert.equal(new Set(all).size, all.length);
  for (const src of [
    "builder-event-stage",
    "cardboard",
    "spacesuit",
    "laptops",
    "manhattan",
    "worktable",
    "meeting-room",
    "campus",
    "michigan-stadium",
    "eye-study",
    "lab-bench",
  ]) {
    assert.ok(
      all.some((url) => url.endsWith("/" + src + ".webp")),
      "Missing archive shot: " + src,
    );
  }
  await frames.locator("img").evaluateAll((images) =>
    Promise.all(
      images.map((img) => {
        img.loading = "eager";
        return img.decode();
      }),
    ),
  );
  await checkMason(page.locator(".personal-feed"));
  const filters = page.locator(".archive-filters button");
  const seen = [];
  for (const filter of (await filters.all()).slice(1)) {
    await filter.click();
    assert.equal(await filter.getAttribute("aria-pressed"), "true");
    const sources = await frames.evaluateAll((figures) =>
      figures.map((el) => el.querySelector("img").src),
    );
    assert.ok(sources.length > 1);
    seen.push(...sources);
    await checkBounds(page);
    if ((await filter.innerText()) === "Work") {
      await frames.first().locator("button").click();
      await page.keyboard.press("ArrowLeft");
      assert.equal(
        await page.locator(".viewed-photo img").evaluate((el) => el.src),
        sources.at(-1),
      );
      await page.waitForTimeout(350);
      await capture(page, "viewer-" + width);
      await button(page, "Close").click();
    }
  }
  assert.deepEqual(seen.sort(), all.sort(), "Filters should cover the whole archive");
  await filters.first().click();
  assert.equal(await frames.count(), all.length);
}

async function checkPersonal(page, width) {
  const row = page.locator(".personal-strip");
  const next = button(page, "Next collection item");
  const slider = page.getByRole("slider", { name: "Gallery position" });
  const settled = (position) =>
    page.waitForFunction((position) => {
      const strip = document.querySelector(".personal-strip");
      const percent = Number(document.querySelector(".reel-position input").value);
      if (strip.classList.contains("scrubbing")) return false;
      if (position === "middle") return percent > 0 && percent < 100;
      return position === "end"
        ? percent === 100 && strip.scrollLeft + strip.clientWidth === strip.scrollWidth
        : percent === 0 && strip.scrollLeft === 0;
    }, position);
  assert.equal(await row.locator("figure").count(), 8);
  assert.equal(await row.locator("figcaption").count(), 0);
  await capture(page, "personal-" + width);
  assert.ok(
    await row.evaluate((el) => el.scrollHeight === el.clientHeight),
    "Gallery must fit vertically",
  );
  if (width === 1440) {
    const { x, y, width } = await row.locator(".photo-button").nth(1).boundingBox();
    await page.mouse.move(x + width / 2, y + 100);
    await page.mouse.down();
    await page.mouse.move(x - width / 2, y + 100, { steps: 12 });
    await page.mouse.up();
    await settled("middle");
    assert.equal(await page.getByRole("dialog").count(), 0, "Dragging shouldn't open the photo");
  }
  if (width === 390) {
    const box = await slider.boundingBox();
    await slider.tap({ position: { x: box.width - 1, y: box.height / 2 } });
  } else {
    await slider.press("End");
  }
  await settled("end");
  await page.locator(".personal-controls .pager button:last-child:disabled").waitFor();
  await slider.press("Home");
  await settled("start");
  await next.click();
  await page.waitForFunction(() => document.querySelector(".personal-strip").scrollLeft > 10);
  const drawing = row.locator(".personal-image-flip");
  await drawing.scrollIntoViewIfNeeded();
  await checkMason(row);
  await drawing.focus();
  await page.keyboard.press("Enter");
  await checkMason(row, true);
  await page.waitForTimeout(720);
  const bounds = await drawing.boundingBox();
  assert.ok(bounds.x >= 0 && bounds.x + bounds.width <= width, "Focused drawing must be visible");
  await capture(page, "drawing-" + width);
  await drawing.click();
  await checkMason(row);
  await row.locator(".photo-button").first().click();
  await page.locator(".viewed-photo img").evaluate((el) => el.decode());
  await button(page, "Next photo").click();
  await page.waitForFunction(() =>
    document.querySelector(".viewed-photo img")?.src.includes("softball"),
  );
  await button(page, "Next photo").click();
  await checkMason(page.locator(".photo-viewer"));
  assert.equal(await page.locator(".photo-viewer h3, .photo-viewer p").count(), 0);
  await button(page, "Close").click();
  for (const title of ["Clair de Lune", "Guitar with Dad"]) {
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
    const facts = (await page.locator(".about-facts").innerText()).replace(/\s+/g, " ");
    assert.match(facts, /Minors: Ross Business and Entrepreneurship/);
    assert.ok(
      facts.includes(
        "Consciousness + genetics + philosophy + frontier tech + entrepreneurship + " +
          "pickleball + AI + investing + space exploration + music",
      ),
    );
    await checkBounds(page);
    await page
      .locator(".prints img")
      .evaluateAll((images) => Promise.all(images.map((el) => el.decode())));
    await capture(page, `intro-${width}-${height}`);
    if (width === 390 || (width === 1440 && height === 900)) {
      await checkDepth(page);
      await checkCities(page, width === 390);
    }
    if (width === 1440 && height === 900) await checkStack(page);
    await visitSection(page, "work");
    await page.waitForFunction(() => document.querySelector(".project").style.opacity === "1");
    if (width === 390) {
      await page.waitForFunction(() => {
        const screens = document.querySelectorAll(".featured .interface");
        return (
          getComputedStyle(screens[0]).opacity === "1" &&
          getComputedStyle(screens[1]).opacity === "0"
        );
      });
    }
    await capture(page, `work-${width}-${height}`);
    await button(page, "List view").click();
    await page.locator(".projects.list").waitFor();
    await page.waitForTimeout(500);
    await checkBounds(page);
    await button(page, "Grid view").click();
    if ((width === 1440 && height === 900) || width === 390) {
      await page.waitForTimeout(500);
      await checkProjects(page, width === 1440);
      await checkArtwork(page, width);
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
      await checkAbout(page, width);
      await visitSection(page, "personal");
      await checkPersonal(page, width);
    }
    await page.close();
    console.log("PASS", width, height);
  }

  const reduced = await open(1280, 800, "/", "reduce");
  await checkDepth(reduced, true);
  assert.equal(
    await reduced.locator(".plate-paper").evaluate((el) => getComputedStyle(el).clipPath),
    "none",
  );
  assert.equal(
    await reduced.locator(".intro h1 em").evaluate((el) => getComputedStyle(el).transform),
    "none",
  );
  await reduced.locator(".site-nav .brand").hover();
  assert.equal(
    await reduced
      .locator(".site-nav .brand img")
      .evaluate((img) => getComputedStyle(img).transform),
    "none",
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
  await visitSection(reduced, "about");
  await checkAbout(reduced, 1280);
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
        await checkArchive(page, width);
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
