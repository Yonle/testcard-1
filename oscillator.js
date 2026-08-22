const AudioTest = (() => {
  let ctx = null;
  let master = null;
  let running = false;
  let surroundMerger = null;

  const PHASE_1 = 80;
  const PHASE_2 = 56;
  const CYCLE_LENGTH = PHASE_1 + PHASE_2;

  /*
   * Create exactly ONE oscillator for ONE second.
   *
   * Because every oscillator is independently started and stopped,
   * the waveform is forcibly interrupted every second.
   */
  function oneSecond(start, frequency, gainValue, pan = 0) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const panner = ctx.createStereoPanner();

    osc.type = "sine";

    osc.frequency.setValueAtTime(frequency, start);

    gain.gain.setValueAtTime(gainValue, start);

    panner.pan.setValueAtTime(pan, start);

    osc.connect(gain);
    gain.connect(panner);
    panner.connect(master);

    /*
     * HARD boundary.
     *
     * No fade.
     * No ramp.
     * No envelope.
     */
    osc.start(start);
    osc.stop(start + 1.0);
  }

  /*
   * Multiple frequencies, but still clipped every second.
   */
  function oneSecondMulti(start, frequencies, gainValue, pan = 0) {
    for (const frequency of frequencies) {
      oneSecond(start, frequency, gainValue, pan);
    }
  }

  /*
   * 5.1 channel layout:
   *
   *   0 = Front Left
   *   1 = Front Right
   *   2 = Center
   *   3 = LFE
   *   4 = Surround Left
   *   5 = Surround Right
   *
   * Each oscillator is routed directly into one
   * discrete channel of the 5.1 output.
   */
  function oneSecond5_1(start, frequency, gainValue, channel) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(frequency, start);
    gain.gain.setValueAtTime(gainValue, start);

    osc.connect(gain);
    gain.connect(surroundMerger, 0, channel);

    osc.start(start);
    osc.stop(start + 1);
  }

  function phase1(start) {
    const normalGain = 0.18;
    const loudGain = 0.8;

    /*
     * 0 - 32 seconds
     *
     * 5.1 channel test:
     *
     * FL → FR → FC → LFE → SL → SR
     * repeated.
     */
    const channels = [
      0, // FL
      1, // FR
      2, // FC
      3, // LFE
      4, // SL
      5, // SR
    ];

    for (let i = 0; i < 32; i++) {
      oneSecond5_1(start + i, 1000, normalGain, channels[i % channels.length]);
    }

    /*
     * 32 - 48: LOUD 1 kHz
     */
    for (let i = 32; i < 48; i++) {
      oneSecond(start + i, 1000, loudGain, 0);
    }

    /*
     * 48 - 64: LOUD 2 kHz
     */
    for (let i = 48; i < 64; i++) {
      oneSecond(start + i, 2000, loudGain, 0);
    }

    /*
     * 64 - 80: LOUD 1 kHz
     */
    for (let i = 64; i < 80; i++) {
      oneSecond(start + i, 1000, loudGain, 0);
    }
  }
  function phase2(start) {
    const gain = 0.35;

    /*
     * 0 - 32:
     * 100 + 250 + 500 Hz
     *
     * Every second is independently restarted.
     */
    for (let i = 0; i < 32; i++) {
      oneSecondMulti(start + i, [100, 250, 500], gain, 0);
    }

    /*
     * 32 - 40:
     * 100 + 200 Hz
     */
    for (let i = 32; i < 40; i++) {
      oneSecondMulti(start + i, [100, 200], gain, 0);
    }

    /*
     * 40 - 56:
     * Back to 100 + 250 + 500 Hz
     */
    for (let i = 40; i < 56; i++) {
      oneSecondMulti(start + i, [100, 250, 500], gain, 0);
    }
  }

  function scheduleCycle(start) {
    phase1(start);
    phase2(start + PHASE_1);
  }

  function startScheduler() {
    const scheduleAhead = 0.1;

    let nextCycle = ctx.currentTime + scheduleAhead;

    function scheduler() {
      if (!running) return;

      scheduleCycle(nextCycle);

      nextCycle += CYCLE_LENGTH;

      /*
       * JavaScript timer only handles scheduling the
       * NEXT 110-second batch.
       *
       * It does NOT control the actual audio timing.
       */
      const delay = Math.max(
        10,
        (nextCycle - ctx.currentTime - scheduleAhead) * 1000,
      );

      setTimeout(scheduler, delay);
    }

    scheduler();
  }

  async function start() {
    if (running) return;

    running = true;

    ctx = new AudioContext({
      latencyHint: "interactive",
    });

    await ctx.resume();

    // Only set the destination to 6 channels if the hardware/browser
    // actually supports it. Otherwise keep the 6-channel bus internal
    // and let the browser downmix to the available output.
    if (ctx.destination.maxChannelCount >= 6) {
      ctx.destination.channelCount = 6;
      ctx.destination.channelCountMode = "explicit";
      ctx.destination.channelInterpretation = "discrete";
    }

    // Internal 6-channel bus.
    // oneSecond5_1() still routes to FL/FR/FC/LFE/SL/SR here.
    surroundMerger = ctx.createChannelMerger(6);
    surroundMerger.channelInterpretation = "discrete";

    master = ctx.createGain();
    master.gain.setValueAtTime(1.0, ctx.currentTime);

    surroundMerger.connect(master);
    master.connect(ctx.destination);

    startScheduler();
  }

  function stop() {
    running = false;

    if (ctx) {
      ctx.close();
      ctx = null;
      master = null;
    }
  }

  return {
    start,
    stop,
  };
})();

// Browser autoplay fallback.
window.addEventListener(
  "click",
  () => {
    AudioTest.start();
  },
  { once: true },
);

AudioTest.start();
