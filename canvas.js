const canvas = document.querySelector("canvas");

canvas.width = 1920;
canvas.height = 1080;

drawTestCard(canvas);

if (location.hash != "#static") {
	startCanvasScroll(canvas, 24000 / 1001, 6);
}
