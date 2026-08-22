## moving testcard

a lightweight moving testcard.

![the frame pattern](testcard_pattern.png)

crazy pattern, i know.

it's mostly designed for seeing how much compression artifacts one could get.
this is designed for 1920x1080p60.

it can be used for OBS browser plugin (however you must explicitly set the custom FPS of the scene to `60`, otherwise it won't play nicely).

https://yonle.github.io/testcard-1/

## how it works?

it initially [generate the testcard](testcard.js), before then we just shift the result in `<canvas>` by making it go from bottom to top right.

given that we use `<canvas>`, the processing it takes shouldn't be much as the testcard is only drawn once before then it's just moving stuff.

and yes. it also has it's own design of oscillator 1 khz tone, which you will need an autoplay to be toggled on so it works.
