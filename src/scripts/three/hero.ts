import { createStage, type Stage } from './core';
import { buildJisho } from './jisho';

export interface HeroApi {
  act(action: string): void;
  setScreen(el: HTMLElement | null): void;
}

const views = {
  jisho: { camPos: [4.3, 5.3, 11.7] as [number, number, number], target: [0, 1.6, -0.2] as [number, number, number], fitWidth: 9.6, fitHeight: 7.8 },
};

async function fontsReady() {
  await Promise.all(
    ['700 12px "Instrument Sans"', '16px "RT Pixel", DotGothic16', '400 20px "Archivo Variable"'].map((f) =>
      document.fonts.load(f).catch(() => {}),
    ),
  );
}

export async function mountHero(container: HTMLElement, skin: string, api: HeroApi) {
  await fontsReady();
  let stage: Stage | null = null;
  let built: { dispose(): void } | null = null;

  function build(s: string) {
    built?.dispose();
    stage?.dispose();
    const v = views.jisho;
    stage = createStage(container, { ...v, groundY: -0.95 });
    stage.onPick = (action) => api.act(action);
    const scr = document.createElement('div');
    scr.className = 'screen';
    scr.dataset.screen = '';
    scr.dataset.theme = 'jisho';
    built = buildJisho(stage, scr);
    api.setScreen(scr);
  }
  build(skin);

  return {
    setSkin: (s: string) => build(s),
    resetView: () => stage?.resetView(),
    dispose() {
      built?.dispose();
      stage?.dispose();
      api.setScreen(null);
    },
  };
}
