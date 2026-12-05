import assert from 'node:assert/strict';
import { SharedPotential, QuantumPort, PhaseViewport } from './build/js/solver.mjs';

function camera(home, dx, dy) {
  const view = new PhaseViewport();
  view.domain(home.x[0],home.x.at(-1),home.y[0],home.y.at(-1),true);
  view.navigate(.5,.5,-dx,-dy,1);
  return view;
}
function relative(a,b,tolerance) {
  assert.ok(Number.isFinite(a) && Math.abs(a-b) <= tolerance*Math.abs(b)+1e-300, a+' differs from '+b);
}

export function checkWignerWindow() {
  const model=new SharedPotential(), port=new QuantumPort(model);
  model.select('oscillator');
  port.configure('coherent',8,2,false);
  const t=port.duration/8, home=port.scene('heatmap',t), view=camera(home,.4,-.23);
  const f=port.heatmapWindow(view,t);
  assert.ok(f.x.at(-1)>=view.xmax && f.y[0]<=view.ymin);
  const length=(2*3.80998212/model.mass/(.06241509*model.spring))**.25;
  const centreK=-Math.sqrt(2*(port.energy-model.levels[0])/(.06241509*model.spring))/length**2;
  for(const [i,j] of [[f.x.length-2,1],[9,9]]) {
    const rho=Math.exp(-((f.x[i]/length)**2))/(Math.sqrt(Math.PI)*length);
    const phi=length*Math.exp(-(((f.y[j]-centreK)*length)**2))/Math.sqrt(Math.PI);
    relative(f.marginalX[i],rho,1e-9); relative(f.marginalY[j],phi,1e-9);
    relative(f.z[j*f.x.length+i],rho*phi,1e-9);
  }
  assert.equal(port.heatmapWindow(view,t),f);

  model.select('well');
  port.configure('selected',18,0,false);
  const scattering=port.scene('heatmap',0), lead=camera(scattering,1.15,0);
  const beyond=port.heatmapWindow(lead,0);
  assert.ok(beyond.x[0]>scattering.x.at(-1) && scattering.marginalX.at(-1)>.001);
  for (const density of beyond.marginalX) relative(density,scattering.marginalX.at(-1),.003);
  assert.ok(beyond.z.some(w=>w>.01) && beyond.z.every(Number.isFinite));
  const trace0=port.realTrace(0,beyond.x), trace90=port.realTrace(Math.PI/(2*port.energy),beyond.x);
  for(let i=0;i<beyond.x.length;i+=9) relative(trace0[i]**2+trace90[i]**2,beyond.marginalX[i],.003);

  for (const kind of ['coherent','custom']) {
    if (kind === 'custom') assert.ok(port.addChannel(1,0));
    port.configure(kind,model.levels[0],0,false);
    const bound=port.scene('heatmap',0), tail=port.heatmapWindow(camera(bound,2.4,0),0);
    const decay=Math.sqrt((model.height-model.levels[0])*model.mass/3.80998212);
    const i=Math.floor(tail.x.length/2);
    relative(tail.marginalX[i+1]/tail.marginalX[i],Math.exp(-2*decay*(tail.x[i+1]-tail.x[i])),.003);
    relative(tail.marginalY[Math.floor(tail.y.length/2)],bound.marginalY[Math.floor(bound.y.length/2)],.02);
  }

  model.select('box');
  port.configure('selected',0,1,false);
  const box=port.scene('heatmap',0);
  const outside=port.heatmapWindow(camera(box,1.3,0),0);
  assert.ok(outside.x[0]>model.width && outside.z.every(v=>v===0) && outside.marginalX.every(v=>v===0));
  const momentum=port.heatmapWindow(camera(box,0,1.1),0);
  assert.ok(momentum.y[0]>box.y.at(-1));
  // Fourier transform of the first sine eigenfunction of a box.
  const a=Math.PI/model.width;
  for(let j=2;j<momentum.y.length;j+=5) {
    const k=momentum.y[j];
    const expected=a*a*(2+2*Math.cos(k*model.width))/(Math.PI*model.width*(a*a-k*k)**2);
    relative(momentum.marginalY[j],expected,.025);
  }

  model.select('freehand');
  port.configure('packet',8,0,false);
  const packet=port.scene('heatmap',0);
  const patch=port.heatmapWindow(camera(packet,.17,0),0);
  const exterior=patch.x.findIndex(x=>x>packet.x.at(-1));
  assert.ok(exterior>0 && patch.marginalX[exterior]>0,'Gaussian launch continues onto the enlarged open lead');
  const later=port.heatmapWindow(camera(packet,.17,0),.15);
  assert.ok(later.z.every(Number.isFinite) && later.marginalX[exterior]>0);
  const rewind=port.heatmapWindow(camera(packet,.17,0),0);
  relative(rewind.marginalX[exterior],patch.marginalX[exterior],1e-9);
  console.log('Verified Wigner continuation against the analytic Gaussian, transmitted lead, box Fourier tail and replayed packet.');
}
