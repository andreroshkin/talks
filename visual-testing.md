# Screenshot testing

Visual regression tests render the DMS Storybook stories in Chromium and compare them directly with the Figma PNG files from `src/ui-kit/design-frames/authentication/auth-page/`.

## Run

Storybook normally runs in `dms_storybook`. Run all mapped login screenshots with:

```bash
docker exec dms_storybook bash -c 'cd src/ui-kit && npm run test:visual:login'
```

The Docker image installs Alpine Chromium at `/usr/bin/chromium-browser`. Override it with `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH` when the tests run in another environment.

The runner starts Storybook itself when it is not already available. Failed comparisons produce the actual screenshot, pixel diff and trace in `src/ui-kit/test-results/visual/`. An HTML report is written to `src/ui-kit/playwright-report/visual/`.

## Manual GitHub Actions runs

GitHub provides two independent manual workflows under **Actions**:

- **E2E Tests** runs application end-to-end tests;
- **Visual Tests** runs Storybook-to-Figma comparisons.

Open the required workflow, select **Run workflow**, choose a module, and start the run. Select `all` to run the complete suite. Neither workflow is triggered by pull requests or pushes, so these runs do not automatically add checks to a pull request.

The e2e workflow requires the repository secret `DMS_WEB_PROXY_TOKEN`. Configure it as a fine-grained personal access token with `Contents: Read` access to the private `andreroshkin/dms-web-proxy` repository.

Test failures keep the workflow run red. The HTML report, traces, failure screenshots, actual visual renders, and pixel diffs that were produced are uploaded even after a failure and retained for 14 days.

## References

The story-to-Figma mapping lives in `src/ui-kit/tests/visual/auth-reference-map.ts`. Each test case must map one deterministic story to one PNG.

Figma files are source-controlled design references and are read directly by the test. Agents must not replace or rewrite them to make a failed comparison pass.

The auth frames are `750x1600`, rendered as a `375x800` viewport with device scale factor `2`. Fonts are bundled locally through `@fontsource/inter` so screenshot output does not depend on Google Fonts or network timing.

## Scaling rules

Screenshot dimensions are physical pixels, while Playwright viewport dimensions are CSS pixels:

```text
PNG width  = viewport width  × deviceScaleFactor
PNG height = viewport height × deviceScaleFactor
```

The current auth profile is therefore:

```text
Figma reference:   750 × 1600 physical pixels
Playwright viewport: 375 × 800 CSS pixels
deviceScaleFactor: 2
browser zoom:      100%
fullPage:          false
```

The visual suites also use these named profiles at DPR `2`:

| Profile        | Figma reference | Playwright viewport | Usage                                                |
| -------------- | --------------: | ------------------: | ---------------------------------------------------- |
| `mobile-812`   |      `750×1624` |           `375×812` | Mobile appeals screens                               |
| `mobile-865`   |      `750×1730` |           `375×865` | Mobile consulting schedule                           |
| `mobile-918`   |      `750×1836` |           `375×918` | Mobile consulting confirmation                       |
| `desktop-800`  |     `2560×1600` |          `1280×800` | Desktop appeals, authentication and services screens |
| `desktop-812`  |     `2560×1624` |          `1280×812` | Other desktop appeals screens                        |
| `desktop-876`  |     `2560×1752` |          `1280×876` | Filled booking step 2                                |
| `desktop-889`  |     `2560×1778` |          `1280×889` | Default booking step 3                               |
| `desktop-918`  |     `2560×1836` |          `1280×918` | Desktop consulting confirmation                      |
| `tablet-1173`  |     `1536×2346` |          `768×1173` | Full tablet main page                                |
| `desktop-1173` |     `2560×2346` |         `1280×1173` | Full desktop main page                               |

Shared profile names and dimensions are declared in `tests/visual/visual-runner.ts`; main-page full-height profiles live in `tests/visual/dms-main.visual.spec.ts`. Module references live below `design-frames/`, and desktop authentication pairs use the `authentication/auth-page/desktop/` subdirectory.

## Figma frame inventory

The local inventory is stored in `src/ui-kit/design-frames/manifest.json`. It records the Figma file and canvas IDs, the last checked Figma version, and the SHA-256 hash, byte size, and dimensions of every downloaded PNG. The access token is never stored in the repository.

Run the zero-network audit first:

```bash
cd src/ui-kit
npm run figma:frames:audit
```

The audit verifies local files against the manifest and reports the exact private-booking download backlog without calling Figma. Refresh the checksum baseline only after reviewing intentional local changes:

```bash
npm run figma:frames:snapshot
```

Remote operations require `FIGMA_ACCESS_TOKEN`. Keep them separate because this Figma file has a restrictive read quota:

```bash
FIGMA_ACCESS_TOKEN=... npm run figma:frames:remote-check
FIGMA_ACCESS_TOKEN=... npm run figma:frames:sync-private
```

`remote-check` makes one metadata request for the nine tracked canvas roots and records the Figma file version. If the version is unchanged, the existing exported baseline remains current. `sync-private` makes no request when every target exists; otherwise it exports missing nodes in batches of 20, downloads the returned temporary URLs sequentially, updates the manifest after every batch, and waits 60 seconds before the next API request. On HTTP 429 the retry time is written to the manifest, and both remote commands refuse to call Figma again before that time. `FIGMA_EXPORT_BATCH_SIZE` and `FIGMA_EXPORT_DELAY_MS` can override the conservative defaults when the Figma account has a known quota.

Storybook exposes the full local manifest under `Design/Инвентаризация макетов`. Each module has a lazy-loaded gallery that assigns every PNG to the closest page or step component and links to the nearest implemented product story when one exists. These links are candidates unless the exact state is also listed in the module's visual reference map. Private personal-doctor and psychologist frames have a more precise component-oriented catalog under `Booking/Личный врач и психолог/Макеты для сопоставления`.

Agents must follow these rules:

1. Check the exact PNG dimensions before adding a reference.
2. Select or create an explicit viewport profile whose dimensions produce the reference dimensions exactly at the configured DPR.
3. Keep browser zoom at `100%`. Do not use CSS `zoom`, `transform: scale(...)`, image resizing or reference cropping to make a comparison pass.
4. Keep fullscreen story roots at `width: 100%`. A fixed width that differs from the logical viewport creates clipping or unused space.
5. Require exact width and height equality before pixel comparison. A threshold only covers rasterization differences; it must never hide a dimension mismatch.
6. Treat different frame heights independently. For example, at DPR `2`, `750×1624` corresponds to `375×812`, not the auth viewport `375×800`.
7. Determine whether a tall reference represents a taller viewport or a full-page capture before enabling `fullPage`. Do not infer this from file dimensions alone.
8. Ignore host OS display scaling: headless output is controlled by Playwright's viewport, DPR and browser zoom.
9. Add every new viewport/DPR combination as a named Playwright profile and document it here.

Never set the viewport to the physical Figma dimensions while retaining DPR `2`. A `750×1600` viewport at DPR `2` produces a `1500×3200` screenshot and changes the responsive layout.
