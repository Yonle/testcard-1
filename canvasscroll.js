function startCanvasScroll(canvas, fps = 24000 / 1001, pixelsPerFrame = 6) {
    const ctx = canvas.getContext("2d");

    const W = canvas.width;
    const H = canvas.height;

    // Snapshot the current canvas content.
    const buffer = document.createElement("canvas");
    buffer.width = W;
    buffer.height = H;

    const bufferCtx = buffer.getContext("2d");
    bufferCtx.drawImage(canvas, 0, 0);

    // Convert pixels/frame → pixels/second.
    const speed = pixelsPerFrame * fps;

    let offsetX = 0;
    let offsetY = 0;
    let lastTime = performance.now();

    function frame(now) {
        // Real elapsed time in seconds.
        const delta = Math.min((now - lastTime) / 1000, 0.1);
        lastTime = now;

        // Move toward the top-right.
        offsetX += speed * delta;
        offsetY -= speed * delta;

        // Wrap into a positive range.
        if (offsetX >= W) {
            offsetX -= W;
        }

        if (offsetY <= -H) {
            offsetY += H;
        }

        ctx.clearRect(0, 0, W, H);

        // Draw wrapped copies.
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
