function startCanvasScroll(canvas, speed = 30) {
    const ctx = canvas.getContext("2d");

    const W = canvas.width;
    const H = canvas.height;

    // Snapshot the current canvas content.
    const buffer = document.createElement("canvas");
    buffer.width = W;
    buffer.height = H;

    const bufferCtx = buffer.getContext("2d");
    bufferCtx.drawImage(canvas, 0, 0);

    let offsetX = 0;
    let offsetY = 0;

    let lastTime = performance.now();

    function frame(now) {
        const delta = (now - lastTime) / 1000;
        lastTime = now;

        // Move toward the TOP-RIGHT.
        offsetX += speed * delta;
        offsetY -= speed * delta;

        // Wrap horizontally.
        offsetX %= W;

        // Wrap vertically.
        offsetY %= H;

        ctx.clearRect(0, 0, W, H);

        // Draw the 3x3 wrapped copies.
        //
        // This guarantees the canvas is completely covered
        // regardless of the current offset.

        for (let x = -W; x <= W; x += W) {
            for (let y = -H; y <= H; y += H) {
                ctx.drawImage(
                    buffer,
                    offsetX + x,
                    offsetY + y
                );
            }
        }

        requestAnimationFrame(frame);
    }

    requestAnimationFrame(frame);
}
