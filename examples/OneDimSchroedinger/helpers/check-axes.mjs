import assert from 'node:assert/strict';
import { Axis, AxisLine, SharedPotential, PlotPort } from './build/js/solver.mjs';

const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-6, a + ' differs from ' + b);
const origins = axes => axes.labels.filter(label => label.kind === 'origin');

function checkArrowhead(length, width) {
  near(length, 15.2 * .85);
  near(2 * Math.atan2(width / 2, length) * 180 / Math.PI, 26);
}

export async function checkArrowClearance(plot) {
  const gaps=await plot.locator('.axes path.head').evaluateAll(heads=>heads.flatMap(head=>{
    const axis=head.parentElement, ticks=[...axis.querySelectorAll('line:not(.shaft)')];
    if (!ticks.length) return [];
    // In the head's coordinates the tip is at zero and the shaft points right.
    const toHead=head.getCTM().inverse().multiply(axis.getCTM());
    const back=head.getBBox().x, headStroke=parseFloat(getComputedStyle(head).strokeWidth);
    const ends=ticks.map(tick=>{
      const start=new DOMPoint(tick.x1.baseVal.value,tick.y1.baseVal.value).matrixTransform(toHead);
      const end=new DOMPoint(tick.x2.baseVal.value,tick.y2.baseVal.value).matrixTransform(toHead);
      return Math.max(start.x,end.x)+parseFloat(getComputedStyle(tick).strokeWidth)/2;
    });
    return [{axis:axis.dataset.axis,length:-back,gap:back-headStroke/2-Math.max(...ends)}];
  }));
  assert.ok(gaps.length>0,'Expected a headed axis with ticks');
  for (const {axis,length,gap} of gaps)
    assert.ok(gap>=length/2-.001,axis+' axis has only '+gap+' px of clear shaft behind its arrowhead');
}

function checkGrid({ axes, area, fadeArea, gridLines }) {
  const x = axes.x.ticks.filter(t => Math.abs(t.y2 - t.y1 - 8) < 1e-6 && Math.abs(t.x1 - axes.y.shaft.x1) > 1e-6);
  const y = axes.y.ticks.filter(t => Math.abs(t.x1 - t.x2 - 8) < 1e-6 && Math.abs(t.y1 - axes.x.shaft.y1) > 1e-6);
  assert.ok(x.length && y.length);
  assert.deepEqual(gridLines.map(l => [l.x1, l.y1, l.x2, l.y2]), [
    ...x.map(t => [t.x1, fadeArea.top, t.x1, fadeArea.bottom]),
    ...y.map(t => [fadeArea.left, t.y1, fadeArea.right, t.y1]),
  ]);
  for (const [edge, shaft] of [['left',axes.y.shaft.x1],['right',axes.y.shaft.x1],
                                ['top',axes.x.shaft.y1],['bottom',axes.x.shaft.y1]]) {
    const extension = Math.abs(area[edge]-fadeArea[edge]);
    if (Math.abs(area[edge]-shaft) < 1e-6) near(extension,0);
    else assert.ok(extension > 0 && extension <= 18);
  }
}

export function checkAxisScales() {
  const size=15.2*.85, inset=size/2;
  const shaft=new AxisLine(1,2,81,62), axis=new Axis(shaft,[]);
  near(axis.shaft.x2,81-.8*inset); near(axis.shaft.y2,62-.6*inset);
  near(axis.stem.x2,axis.shaft.x2-.8*size/4); near(axis.stem.y2,axis.shaft.y2-.6*size/4);
  const closeTick=new AxisLine(90,0,90,6), end=new AxisLine(0,0,100,0);
  const headed=new Axis(end,[closeTick]), plain=new Axis(end,[closeTick],true,false);
  near(headed.ticks[0].x1,90); near(headed.ticks[0].y2-headed.ticks[0].y1,6);
  assert.ok(headed.ticks[0].y1 > (headed.shaft.x2-90)*Math.tan(13*Math.PI/180)+1);
  assert.equal(plain.shaft,end); assert.equal(plain.stem,end); assert.equal(plain.ticks[0],closeTick);
  const plot = new PlotPort(new SharedPotential());
  checkGrid(plot.frame(0));
  // Exercise each of AxisScale.as's subdivision patterns from the zero tick.
  for (const [width, major, pattern] of [
    [340, 2, [8, 4, 6, 4, 8]],
    [620, 1, [8, 4, 4, 4, 4, 6, 4, 4, 4, 4, 8]],
    [900, .5, [8, 4, 6, 4, 6, 4, 6, 4, 6, 4, 8]],
  ]) {
    plot.resize(width, 360);
    const frame = plot.frame(0);
    checkGrid(frame);
    const { axes, area } = frame;
    const i = axes.x.ticks.findIndex(t => Math.abs(t.x1 - axes.y.shaft.x1) < 1e-6);
    const ticks = axes.x.ticks.slice(i, i + pattern.length);
    assert.deepEqual(ticks.map(t => t.y2 - t.y1), pattern);
    near((ticks.at(-1).x1 - ticks[0].x1) * (plot.xmax - plot.xmin) / area.width, major);
    assert.ok(axes.x.ticks.every(t => t.x1 >= area.left - 1e-7 && t.x1 < area.right));
    assert.ok(axes.y.ticks.every(t => t.x2 < t.x1 && t.y1 === t.y2));
  }
  plot.navigate(.35, .6, -.2, .4, .45);
  checkGrid(plot.frame(0));
  plot.resetWindow();
  plot.setLanguage('de');
  assert.ok(plot.frame(0).axes.labels.some(l => l.text === '-1,5'));
  plot.setLanguage('en');

  // Pan past each boundary, then into both diagonally opposite quadrants.
  for (const [du, dv] of [[-2, 0], [2, 0], [0, -2], [0, 2], [-2, -2], [2, 2]]) {
    plot.resetWindow();
    plot.navigate(.5, .5, du, dv, 1);
    const frame = plot.frame(0);
    checkGrid(frame);
    const { axes, area } = frame;
    const x = Math.max(plot.xmin, Math.min(0, plot.xmax));
    const y = Math.max(plot.ymin, Math.min(0, plot.ymax));
    near(axes.y.shaft.x1, area.left + (x - plot.xmin) * area.width / (plot.xmax - plot.xmin));
    near(axes.x.shaft.y1, area.bottom - (y - plot.ymin) * area.height / (plot.ymax - plot.ymin));
    near(axes.x.shaft.x1, area.left - 8); near(axes.x.shaft.x2, area.right + 30 - inset);
    near(axes.y.shaft.y1, area.bottom + 8); near(axes.y.shaft.y2, area.top - 30 + inset);
    assert.equal(origins(axes).length, 0, 'An edge-pinned crossing has no origin label');
  }
  plot.resetWindow();
  plot.navigate(.5, .5, (plot.xmin - .001) / (plot.xmax - plot.xmin), -2, 1);
  assert.ok(plot.xmin > 0 && plot.ymin > 0);
  assert.ok(origins(plot.frame(0).axes).every(l => Number(l.text) !== 0));
}

// A symmetric vector path can still give unequal coverage to opposite wings.
// Read back the live plot at fractional layout positions and different device scales.
async function checkArrowPixels(browser, url) {
  for (const [ratio,width] of [[1,635.75],[1.25,743.25],[2,635.75]]) {
    const page=await browser.newPage({deviceScaleFactor:ratio,viewport:{width:840,height:440}});
    try {
      await page.context().setOffline(true);
      await page.goto(url);
      await page.evaluate(width=>{
        const widget=document.createElement('schroedinger-widget');
        document.body.replaceChildren(widget);
        widget.style.cssText='position:fixed;left:19.25px;top:13.375px;width:'+width+'px;--schroedinger-axis:black';
        const style=document.createElement('style');
        style.textContent='svg{background:white!important} svg > :not(.axes),.axes [data-label],.axes line:not(.shaft){visibility:hidden}';
        widget.shadowRoot.append(style);
      },width);
      const heads=page.locator('schroedinger-widget .head');
      await heads.first().waitFor();
      await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
      const geometry=await heads.evaluateAll(paths=>paths.map(path=>{
        const m=path.getScreenCTM();
        return {x:m.e,y:m.f,length:path.getBBox().width*Math.hypot(m.a,m.b),horizontal:path.parentNode.dataset.axis==='x'};
      }));
      assert.equal(geometry.length,2);
      const image=(await page.screenshot({scale:'device'})).toString('base64');
      const samples=await page.evaluate(async({geometry,image,ratio})=>{
        const bitmap=new Image();
        bitmap.src='data:image/png;base64,'+image;
        await bitmap.decode();
        const canvas=document.createElement('canvas');
        canvas.width=bitmap.width;canvas.height=bitmap.height;
        const ctx=canvas.getContext('2d');
        ctx.drawImage(bitmap,0,0);
        const pixels=ctx.getImageData(0,0,canvas.width,canvas.height).data;
        return geometry.map(({x,y,length,horizontal})=>{
          const tip=(horizontal?x:y)*ratio, centre=(horizontal?y:x)*ratio;
          const sign=horizontal?-1:1, radius=Math.ceil(6*ratio);
          const ink=(along,across)=>{
            const index=horizontal?across*canvas.width+along:along*canvas.width+across;
            return 255-pixels[4*index];
          };
          // Use the painted shaft as reference, including its subpixel coverage.
          let mass=0, moment=0;
          const stem=Math.floor(tip+sign*(length+3)*ratio);
          for(let j=Math.floor(centre)-radius;j<=Math.ceil(centre)+radius;j++){
            const density=ink(stem,j);mass+=density;moment+=density*(j+.5);
          }
          const painted=moment/mass, mirror=Math.round(2*painted);
          let difference=0,total=0;
          for(let t=0;t<Math.floor(length*ratio);t++){
            const along=Math.floor(tip+sign*t), depth=sign*(along+.5-tip)/(length*ratio);
            if(depth<.14 || depth>.96)continue;
            for(let j=Math.floor(painted)-radius;j<mirror/2-.5;j++){
              const a=ink(along,j),b=ink(along,mirror-1-j);
              difference+=Math.abs(a-b);total+=a+b;
            }
          }
          return {pixelError:Math.abs(painted-mirror/2),wingError:difference/total};
        });
      },{geometry,image,ratio});
      for(const sample of samples){
        assert.ok(sample.pixelError<.08 && sample.wingError<.14,
          'Arrow pixel symmetry at scale '+ratio+' and width '+width+': '+JSON.stringify(sample));
      }
    } finally { await page.close(); }
  }
}

export async function checkAxesUI(page, widget, compare) {
  const svg = widget.locator('svg');
  const box = () => svg.evaluate(el => [el.viewBox.baseVal.width, el.getBoundingClientRect().width]);
  const count = node => node.locator('g[data-axis=x] line').count();
  const origin = svg.locator('[data-label=origin] math annotation');
  async function resized(width) {
    await widget.evaluate((el, width) => { el.style.width = width; }, width);
    await page.waitForFunction(() => {
      const s = document.querySelector('#primary').shadowRoot.querySelector('svg');
      return Math.abs(s.viewBox.baseVal.width - s.getBoundingClientRect().width) < .02;
    });
  }
  const oldWidth = await widget.evaluate(el => el.style.width);
  await resized('795px');
  near(...await box());
  assert.deepEqual(await svg.locator('[data-label=title] math annotation').allTextContents(),
    ['x,\\ \\mathrm{Å}', 'V(x),\\ \\mathrm{eV}']);
  assert.deepEqual(await origin.allTextContents(), ['0.0']);
  const svgHeads = await svg.locator('.head').evaluateAll(paths => paths.map(path => {
    const { width, height } = path.getBBox(); // Local coordinates point to the right for both axes.
    return [width, height];
  }));
  assert.equal(svgHeads.length, 2);
  for (const [length, width] of svgHeads) checkArrowhead(length, width);
  const controlCount = await count(compare);
  const expanded = await count(svg);
  await resized('344px');
  assert.ok(await count(svg) < expanded);
  assert.equal(await count(compare), controlCount);
  await resized('795px');

  // Pinch about the crossing until the negative tick number fills the original
  // lower-left label slot. Measure both typeset numbers using their MathML boxes.
  for (let i = 0; i < 3; i++) {
    await svg.evaluate(el => {
      const x = el.querySelector('g[data-axis=y] .shaft').x1.baseVal.value;
      const y = el.querySelector('g[data-axis=x] .shaft').y1.baseVal.value;
      const p = new DOMPoint(x, y).matrixTransform(el.getScreenCTM());
      el.dispatchEvent(new WheelEvent('wheel', {buttons:1,clientX:p.x, clientY:p.y, deltaY:-600, ctrlKey:true, cancelable:true}));
    });
    await page.evaluate(() => new Promise(requestAnimationFrame));
  }
  assert.equal(await origin.count(), 0);
  assert.ok(await svg.evaluate(el => {
    const ticks = [...el.querySelectorAll('[data-axis=x][data-label=tick]')];
    const left = ticks.filter(t => Number(t.querySelector('annotation').textContent) < 0).at(-1);
    const candidate = left.cloneNode(true);
    candidate.querySelector('div').style.textAlign = 'end';
    const anchor = el.querySelector('g[data-axis=y] .shaft').x1.baseVal.value - 11;
    candidate.setAttribute('x', anchor - left.width.baseVal.value);
    const digits = candidate.querySelector('mn');
    digits.textContent = Number(0).toFixed(digits.textContent.split('.')[1].length);
    left.parentNode.append(candidate);
    const a = candidate.querySelector('math').getBoundingClientRect(), b = left.querySelector('math').getBoundingClientRect();
    candidate.remove();
    return a.x < b.x + b.width && b.x < a.x + a.width;
  }));
  await widget.evaluate(el => el.resetView());
  assert.equal(await origin.count(), 1);
  await page.locator('potential-selector [role=tab][value=coulomb]').click();
  assert.equal(await origin.count(), 0, 'Coulomb levels cover the space for zero');
  const tikz = await widget.evaluate(el => el.toTikz());
  const tikzHeads = tikz.split('\n').filter(line => line.startsWith('\\filldraw[axis,fill=inkaxis,line width=0.85\\pgflinewidth]'));
  assert.equal(tikzHeads.length, 2);
  for (const path of tikzHeads) {
    const points = [...path.matchAll(/\(([^,()]+),([^()]+)\)/g)].map(([, x, y]) => [Number(x), Number(y)]);
    const [tip, left] = points, right = points.at(-1);
    const length = Math.hypot(tip[0] - (left[0] + right[0]) / 2, tip[1] - (left[1] + right[1]) / 2);
    checkArrowhead(length, Math.hypot(left[0] - right[0], left[1] - right[1]));
    const middle = [0,1].map(i=>(left[i]+3*points[2][i]+3*points[3][i]+right[i])/8);
    near(Math.hypot(middle[0]-tip[0],middle[1]-tip[1]),length/2);
  }
  assert.ok(tikz.includes('\\pgfsetfading{\\plotEdgeMask}') && tikz.includes('[transparency group]'));
  assert.ok(tikz.indexOf('\\filldraw[axis') > tikz.indexOf('\\end{scope}'));
  assert.ok(tikz.includes('\\(x,\\ \\mbox{\\AA}\\)') && tikz.includes('\\(V(x),\\ \\mathrm{eV}\\)'));
  assert.doesNotMatch(tikz, /\\\(0(?:\.0+)?\\\)/);
  await page.locator('potential-selector [role=tab][value=freehand]').click();
  await resized(oldWidth);
  await checkArrowPixels(page.context().browser(),page.url());
  console.log('Verified tick scales, arrow placement and raster symmetry at three pixel densities, TikZ geometry and crowded origin labels.');
}
