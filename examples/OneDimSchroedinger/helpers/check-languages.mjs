import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

async function checkPageLayout(page) {
  const viewport = page.viewportSize();
  for (const width of [320, 760, 1600]) {
    await page.setViewportSize({width, height:viewport.height});
    const layout = await page.evaluate(() => {
      const rect = node => node.getBoundingClientRect();
      const main = document.querySelector('main'), style = getComputedStyle(main);
      const left = rect(main).left + parseFloat(style.paddingLeft);
      const right = rect(main).right - parseFloat(style.paddingRight);
      const title = rect(document.querySelector('h1')), theme = rect(document.querySelector('#theme'));
      const language = rect(document.querySelector('#language')), intro = rect(document.querySelector('#introduction'));
      const plot = rect(document.querySelector('#packets').shadowRoot.querySelector('figure'));
      const near = (a,b) => Math.abs(a-b) < 1;
      return {
        heading:near(title.left,left) && near(title.top,theme.top) && title.right < theme.left,
        dropdowns:theme.bottom < language.top && near(theme.right,right) && near(language.right,right),
        introduction:intro.top >= Math.max(title.bottom,language.bottom) && near(intro.left,left) && near(intro.right,right),
        widget:near(plot.left,left) && near(plot.right,right)
      };
    });
    for (const [part,fits] of Object.entries(layout)) assert.ok(fits, part+' layout at '+width+'px');
  }
  await page.setViewportSize(viewport);
}

export async function checkLanguages(browser) {
  const context = await browser.newContext({ locale: 'de-AT', viewport: { width: 1100, height: 850 } });
  try {
    await context.setOffline(true);
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.goto(new URL('../OneDimSchroedinger.html', import.meta.url).href);
    await page.waitForSelector('potential-selector [role=tab][aria-selected=true]');
    const selector=page.locator('potential-selector'), description=selector.locator('#description');
    const disclosure=selector.locator('details.potential-guide > summary');
    assert.equal(await disclosure.innerText(),'Zu diesem Potential');
    assert.equal(await page.locator('#states').count(),0);
    assert.ok(await description.locator('p').first().isVisible());
    await disclosure.press('Enter');
    assert.ok(await description.locator('p').first().isHidden());
    await page.locator('potential-selector [role=tab][value=well]').click();
    assert.ok(await description.locator('p').first().isHidden());
    await page.locator('#language').selectOption('ru');
    assert.equal(await disclosure.innerText(),'Об этом потенциале');
    assert.ok(await description.locator('p').first().isHidden());
    await page.locator('#language').selectOption('auto');
    await disclosure.press('Enter');
    await description.locator('p').first().waitFor();
    const lang = () => page.locator('html').getAttribute('lang');
    assert.equal(await lang(), 'de');
    assert.equal(await page.locator('#language').inputValue(), 'auto');
    const titles = { en: '1D Schrödinger Equation', de: '1D-Schrödinger-Gleichung',
      ru: 'Уравнение Шрёдингера (1D)' };
    const presetOrder = ['freehand', 'well', 'wall', 'box', 'oscillator', 'coulomb', 'yukawa', 'morse', 'mie'];
    const footer = page.locator('main > footer');
    for (const language of ['en', 'de', 'ru']) {
      await page.locator('#language').selectOption(language);
      assert.equal(await disclosure.innerText(),{en:'About this potential',de:'Zu diesem Potential',ru:'Об этом потенциале'}[language]);
      assert.equal(await page.title(), titles[language]);
      assert.equal(await page.getByRole('heading', { level: 1 }).innerText(), titles[language]);
      const authorName = language === 'ru' ? 'Анны Алексеевой' : 'Anna Alekseeva';
      assert.equal(await footer.getByRole('link', { name: authorName, exact: true }).getAttribute('href'), 'https://anna-alekseeva.com/');
      const profile = footer.getByRole('link', { name: 'aneta-a (GitHub)', exact: true });
      assert.equal(await profile.getAttribute('href'), 'https://github.com/aneta-a');
      assert.equal(await profile.textContent(), 'aneta-a');
      await checkPageLayout(page);
      const groupName = language === 'ru' ? 'Потенциал' : 'Potential';
      const presets = selector.getByRole('tablist', { name: groupName, exact: true });
      assert.equal(await presets.getAttribute('lang'),language);
      assert.deepEqual(await presets.getByRole('tab').evaluateAll(tabs => tabs.map(tab => tab.value)), presetOrder);
      assert.doesNotMatch(await presets.innerText(), /potential|потенциал/iu);
      const expected = language === 'ru' ? {
        wall:'Бесконечная стенка', oscillator:'Осциллятор', coulomb:'Кулона', mie:'Леннарда-Джонса(-Ми)'
      } : { mie:'Lennard-Jones(-Mie)' };
      for (const [kind,name] of Object.entries(expected)) {
        assert.equal(await presets.getByRole('tab',{name,exact:true}).getAttribute('value'),kind);
      }
      const copy = await readFile(new URL('../locales/' + language + '.html', import.meta.url), 'utf8');
      for (const kind of presetOrder) {
        await page.locator('potential-selector [role=tab][value=' + kind + ']').click();
        const visible = await presets.evaluate(strip => {
          const box=strip.getBoundingClientRect();
          const tab=strip.querySelector('[aria-selected=true]').getBoundingClientRect();
          return tab.left>=box.left-1 && tab.right<=box.right+1;
        });
        assert.ok(visible, language + '/' + kind + ' selected tab fits in its row');
        const matches = await page.evaluate(({ copy, kind }) => {
          const templates = document.createElement('template');
          templates.innerHTML = copy;
          function prose(node) {
            const clone = node.cloneNode(true);
            for (const equation of clone.querySelectorAll('[data-equation]')) equation.remove();
            for (const source of clone.querySelectorAll('annotation[encoding="application/x-tex"]')) {
              source.closest('math').replaceWith('\\(' + source.textContent + '\\)');
            }
            return clone.textContent.trim().replace(/\s+/g, ' ');
          }
          const description = document.querySelector('potential-selector').shadowRoot.getElementById('description');
          return [['intro', document.getElementById('introduction')], [kind, description]].every(([id, target]) =>
            prose(templates.content.querySelector('#' + id).content) === prose(target));
        }, { copy, kind });
        assert.ok(matches, language + '/' + kind);
        assert.ok(await description.locator('p').first().isVisible());
        assert.equal(await page.locator('#description math[data-equation]').count(), kind === 'freehand' ? 0 : 1);
        assert.equal(await page.locator('#introduction math[data-equation]').count(), 1);
      }
      const [languageName, themeName, ...themes] = {
        en: ['Language', 'Color theme', 'Crisp dark theme', 'Crisp light theme', 'Pastel dark theme', 'Pastel light theme'],
        de: ['Sprache', 'Farbschema', 'Kontrastreiches dunkles Farbschema', 'Kontrastreiches helles Farbschema',
          'Dunkles Pastellfarbschema', 'Helles Pastellfarbschema'],
        ru: ['Язык', 'Цветовая тема', 'Контрастная тёмная тема', 'Контрастная светлая тема',
          'Пастельная тёмная тема', 'Пастельная светлая тема']
      }[language];
      const preferences = page.locator('.preferences');
      assert.equal(await preferences.getByRole('combobox', { name: languageName, exact: true }).getAttribute('id'), 'language');
      const themeMenu = preferences.getByRole('combobox', { name: themeName, exact: true });
      assert.deepEqual(await themeMenu.locator('option').allTextContents(), themes);
      for (const widget of await page.locator('schroedinger-widget').all()) {
        assert.equal(await widget.getAttribute('lang'), language);
        assert.deepEqual(await widget.locator('svg [data-label=title] math annotation').allTextContents(),
          ['x,\\ \\mathrm{Å}', 'V(x),\\ \\mathrm{eV}']);
      }
      assert.equal(await page.locator('#custom-energy summary').textContent(),
        { en: 'Also show a custom energy solution', de: 'Auch eine Lösung bei frei gewählter Energie zeigen', ru: 'Также показать решение с выбранной энергией' }[language]);
      const [bound,escapesRight,escapesLeft,scattering]={
        en:['Bound states','Trial escaping right',
          'Trial escaping left','Scattering state'],
        de:['Gebundene Zustände','Nach rechts divergierende Lösung',
          'Nach links divergierende Lösung','Streuzustand'],
        ru:['Связанные состояния','Решение с уходом вправо',
          'Решение с уходом влево','Состояние рассеяния']
      }[language];
      const plot=page.locator('#primary'), selected=plot.locator('.legend .selected');
      await plot.evaluate(p=>{p.selectPotential('well');p.energy=-3;p.removeAttribute('from-right');});
      assert.equal(await plot.locator('.legend .eigen').textContent(),bound);
      assert.equal(await selected.textContent(),escapesRight);
      await page.locator('#custom-energy button[name=direction]').click();
      assert.equal(await selected.textContent(),escapesLeft);
      await plot.evaluate(p=>{p.energy=1;});
      assert.equal(await selected.textContent(),scattering);
    }
    await page.locator('#theme').selectOption('teal-dark');
    await page.evaluate(() => localStorage.setItem('schroedinger.grid', 'off'));
    await page.reload();
    await page.waitForSelector('potential-selector [role=tab][aria-selected=true]');
    assert.equal(await lang(), 'ru');
    assert.equal(await page.locator('#language').inputValue(), 'ru');
    assert.equal(await page.locator('html').getAttribute('data-theme'), 'teal-dark');
    assert.equal(await page.locator('#theme').inputValue(), 'teal-dark');
    const primary = page.locator('#primary');
    await primary.locator('.grid line').first().waitFor({ state: 'attached' });
    const knot = primary.locator('[data-handle=knot-1]');
    const count = () => primary.locator('[data-handle^="knot-"]').count();
    const before = await count();
    await knot.click({ button: 'right' });
    const remove = primary.getByRole('button', { name: 'Удалить', exact: true });
    assert.equal(await remove.isVisible(), true);
    assert.equal(await count(), before);
    await page.keyboard.press('Escape');
    assert.equal(await remove.isVisible(), false);
    await knot.focus(); await page.keyboard.press('Shift+F10'); await remove.click();
    assert.equal(await count(), before - 1);
    const setBrowser = tags => page.evaluate(tags => {
      Object.defineProperty(navigator, 'languages', { configurable: true, value: tags });
      window.dispatchEvent(new Event('languagechange'));
    }, tags);
    await setBrowser(['fr-FR', 'en-GB']);
    assert.equal(await lang(), 'ru');
    await page.locator('#language').selectOption('auto');
    assert.equal(await lang(), 'en');
    await setBrowser(['fr-FR', 'ru-RU']);
    assert.equal(await lang(), 'ru');
    await setBrowser(['fr-FR']);
    assert.equal(await lang(), 'en');
    assert.deepEqual(errors, []);
    console.log('Verified original and extended potential descriptions in three languages, plot labels, remembered preferences and browser-language fallback.');
  } finally { await context.close(); }
}
