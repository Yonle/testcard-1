function drawTestCard(canvas) {
    if (canvas.width !== 1920 || canvas.height !== 1080) {
        throw new Error("Canvas must be exactly 1920x1080");
    }

    const ctx = canvas.getContext("2d", {
        alpha: false
    });

    const W = 1920;
    const H = 1080;

    ctx.clearRect(0, 0, W, H);

    function rect(x, y, w, h, color) {
        ctx.fillStyle = color;
        ctx.fillRect(x, y, w, h);
    }

    function colorBars(y, h) {
        const colors = [
            "#ffffff",
            "#ffff00",
            "#00ffff",
            "#00ff00",
            "#ff00ff",
            "#ff0000",
            "#0000ff"
        ];

        const barW = W / colors.length;

        for (let i = 0; i < colors.length; i++) {
            rect(
                Math.floor(i * barW),
                y,
                Math.ceil(barW),
                h,
                colors[i]
            );
        }
    }

    function gradientBars(y, h) {
        const gradients = [
            ["#000000", "#ffffff"],
            ["#ff0000", "#000000"],
            ["#00ff00", "#000000"],
            ["#0000ff", "#000000"],
            ["#00ffff", "#000000"],
            ["#ff00ff", "#000000"],
            ["#ffff00", "#000000"],
            ["#ffffff", "#000000"]
        ];

        const barH = h / gradients.length;

        for (let i = 0; i < gradients.length; i++) {
            const yy = y + i * barH;

            const g = ctx.createLinearGradient(
                0, yy,
                W, yy
            );

            g.addColorStop(0, gradients[i][0]);
            g.addColorStop(1, gradients[i][1]);

            ctx.fillStyle = g;

            ctx.fillRect(
                0,
                Math.floor(yy),
                W,
                Math.ceil(barH)
            );
        }
    }

    // ------------------------------------------------------------
    // Layout
    // ------------------------------------------------------------

    colorBars(0, 80);
    gradientBars(80, 100);

    // ------------------------------------------------------------
    // BIG SHARPNESS FRAME
    // ------------------------------------------------------------

    const sx = 60;
    const sy = 195;
    const sw = W - 120;
    const sh = 690;

    rect(sx, sy, sw, sh, "#808080");

    // Outer frame
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 4;
    ctx.strokeRect(sx, sy, sw, sh);

    ctx.strokeStyle = "#000000";
    ctx.lineWidth = 2;
    ctx.strokeRect(
        sx + 8,
        sy + 8,
        sw - 16,
        sh - 16
    );

    // ------------------------------------------------------------
    // DIAGONAL SHARPNESS RAMP
    //
    // Frequency increases as Y increases.
    // ------------------------------------------------------------

    function drawDiagonalSharpnessRamp(x, y, w, h) {
        ctx.save();

        ctx.beginPath();
        ctx.rect(x, y, w, h);
        ctx.clip();

        /*
         * At the top:
         *
         *   //////////////////
         *    //////////////////
         *
         * At the bottom:
         *
         * /////////////////////
         *  ////////////////////
         * /////////////////////
         *
         * The spacing becomes progressively smaller.
         */

        const topSpacing = 32;
        const bottomSpacing = 2;

        for (let yy = 0; yy < h; yy++) {
            const t = yy / (h - 1);

            // Exponential-ish frequency ramp.
            // Keeps the upper portion readable while
            // making the bottom become VERY high frequency.
            const spacing =
                topSpacing *
                Math.pow(bottomSpacing / topSpacing, t);

            const period = spacing * 2;

            // Diagonal slope.
            const slope = 0.75;

            for (let xx = 0; xx < w; xx++) {
                const phase =
                    (xx + yy * slope) / period;

                const line =
                    Math.floor(phase) & 1;

                ctx.fillStyle =
                    line
                        ? "#000000"
                        : "#ffffff";

                ctx.fillRect(
                    x + xx,
                    y + yy,
                    1,
                    1
                );
            }
        }

        ctx.restore();
    }

    drawDiagonalSharpnessRamp(
        sx + 40,
        sy + 45,
        sw - 80,
        sh - 90
    );

    // ------------------------------------------------------------
    // Center reference line
    // ------------------------------------------------------------

    const cx = W / 2;

    ctx.strokeStyle = "#ff0000";
    ctx.lineWidth = 1;

    ctx.beginPath();
    ctx.moveTo(cx, sy);
    ctx.lineTo(cx, sy + sh);
    ctx.stroke();

    // ------------------------------------------------------------
    // Frequency labels
    // ------------------------------------------------------------

    ctx.textAlign = "left";
    ctx.textBaseline = "middle";

    ctx.font = "bold 18px monospace";

    const labels = [
        ["LOW FREQUENCY", 25],
        ["MEDIUM", 220],
        ["HIGH", 450],
        ["VERY HIGH", 620]
    ];

    for (const [text, yy] of labels) {
        // Small black background
        const width = ctx.measureText(text).width + 14;

        rect(
            sx + 15,
            sy + yy - 12,
            width,
            24,
            "#000000"
        );

        ctx.fillStyle = "#ffffff";
        ctx.fillText(
            text,
            sx + 22,
            sy + yy
        );
    }

    // ------------------------------------------------------------
    // Center marker
    // ------------------------------------------------------------

    ctx.textAlign = "center";

    ctx.font = "bold 24px monospace";

    rect(
        cx - 150,
        sy + 12,
        300,
        32,
        "#000000"
    );

    ctx.fillStyle = "#ffffff";

    ctx.fillText(
        "DIAGONAL SHARPNESS",
        cx,
        sy + 28
    );

    // ------------------------------------------------------------
    // Bottom gradient + color bars
    // ------------------------------------------------------------

    gradientBars(900, 100);
    colorBars(1000, 80);
}
