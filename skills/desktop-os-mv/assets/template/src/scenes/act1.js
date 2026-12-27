// Act 1 (0–3s) — dark charcoal geek desktop: real CLI window, warm amber spectrum, clay pixel crowd.
(() => {
  const D = window.DESKTOP_WORLD, OS = window.OSChrome, PM = window.PixelMascot, FX = window.DesktopFX;
  function desk(c, t) {
    FX.drawDesktopWallpaper(c, 1280, 720, t, { theme: 'lamplit_night', camX: t * 18 });
    const { main: m, cards, dock } = OS.layoutDesktop(1280, 720);
    const clock = D.storyClock(t), pb = OS.playbackState(12, t);
    OS.drawMenuBar(c, { app: 'workspace', time: clock.text24, date: '10月15日 周三', battery: 0.72 });
    const runDone = t > 0.95;
    OS.drawTerminal(c, m.x, m.y, m.w, m.h, {
      title: 'workspace — zsh — 120×40', t, fontSize: 15, lineH: 25, pad: 18, accent: '#E8B25C',
      statusLeft: '▸▸ accept edits on (shift+tab to cycle)', statusRight: 'Context left: 42%',
      lines: [
        { kind: 'banner', at: -2, title: 'workspace', sub: 'night session · 4 tracks · stereo', path: '~/studio/night-notes', tag: '● live', color: 'clay', emotion: 'deadpan', h: 64 },
        { kind: 'tool', at: 0.04, text: 'Bash(desk glow --amber)', right: runDone ? '0.6s' : '', status: runDone ? 'ok' : undefined, busy: !runDone },
        { kind: 'toolsub', at: 0.22, text: runDone ? '声音已就绪 · 120 BPM' : '正在运行', busy: !runDone },
        { kind: 'dim', at: 0.42, text: '12 tracks · stereo · 22:48' },
      ],
      stageDraw(cc, r) {
        const cx = r.x + r.w / 2;
        const specH = 86, specY = r.y + r.h - specH - 4;
        D.rect(cc, r.x, specY - 16, r.w, 1, 0, 'rgba(255,255,255,0.08)');
        window.DesktopType.drawLyricRuns(cc, {
          t, x: cx, y: r.y + r.h * 0.30, maxWidth: r.w - 24, carrier: 'opening',
          alpha: 1 - D.ease(D.seg(t, 2.52, 2.7)), beat: { bpm: 120, amp: 0.03 },
          runs: [
            { text: '凌晨', style: 'editorial_serif', font: 'serif', size: 76, weight: 600, fill: '#F6EEDC', at: -0.3 },
            { text: '的', style: 'editorial_serif', font: 'serif', size: 46, weight: 600, fill: '#C9C0AE', dy: 10, at: -0.12 },
            { text: '桌面', style: 'cutout_paper', font: 'sans', size: 70, weight: 700, rot: -0.02, at: 0.10 },
          ],
        });
        const { bars } = OS.drawSpectrum(cc, r.x, specY, r.w, specH, { t, bpm: 120, count: 44, gap: 4, step: 6 });
        PM.drawCrowd(cc, bars.filter((_, i) => i % 6 === 2), { t, lift: 6, px: 4, bob: false, shadow: false, emotion: 'deadpan', bpm: 120, stagger: 0.05, colors: ['clay', 'clay', 'ochre', 'clay', 'slate'] });
        D.label(cc, '01 / LIVE', r.x + 4, specY - 32, 12, 'rgba(232,178,92,0.75)', 'left');
        D.label(cc, 'L + R', r.x + r.w - 4, specY - 32, 12, 'rgba(156,148,134,0.8)', 'right');
      },
    });
    const args = i => [c, ...['x', 'y', 'w', 'h'].map(k => cards[i][k])];
    OS.drawMusicWidget(...args(0), { title: '夜航电台', artist: 'STUDIO MIX · 120 BPM', accent: '#E07A5F', t, bpm: 120, progress: pb.progress, label: pb.label });
    OS.drawWeatherWidget(...args(1), { city: '窗边', temp: '18°', hi: '18°', lo: '12°', cond: 'sunny', t });
    OS.drawClockWidget(...args(2), { ...clock, t, accent: '#E07A4F' });
    OS.drawPhotoWidget(...args(3), {
      caption: '22:48 · 夕光采样', t,
      drawInner(cc, x, y, w, h) { cc.save(); cc.translate(x, y); FX.drawDesktopWallpaper(cc, w, h, t, { theme: 'twilight_dusk', camX: t * 24, minimal: true }); cc.restore(); },
    });
    OS.drawDock(c, { ...dock, t, active: 2, bounceIdx: 3, bounceK: (t * 2.4) % 1 });

    // photo widget expands into the full-screen dusk sea → Act 2
    if (t > 2.56) {
      OS.drawCardMorph(c, cards[3], { x: 0, y: 0, w: 1280, h: 720 }, D.seg(t, 2.56, 2.98), (cc, r) => {
        cc.translate(r.x, r.y); FX.drawDesktopWallpaper(cc, r.w, r.h, t, { theme: 'twilight_dusk', camX: t * 24 });
      }, { linear: true, radius: 16, endRadius: 0 });
    }
  }
  D.drawDesktopStage = desk;
  window.DesktopOSTimeline.shots([[0, desk, { plate: 'desk', focus: 'spectrum', shotSize: 'wide' }]]);
})();
