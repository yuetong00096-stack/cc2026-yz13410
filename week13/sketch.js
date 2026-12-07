let classifier;
let video;
let label = "No Hand";
let confidence = 0;

let eyesOpen;
let eyesHalf;
let eyesClosed;

// I learned how to use the model link from this IDM tutorial:
// https://idmnyu.github.io/p5-fundamentals/ai/teachable-machine/
// I trained this image model with a hand at different distances from the camera:
// "No Hand": no hand is visible to the camera.
// "Far": a hand is visible away from the camera lens.
// "Covered": a hand is very close and covers the camera.
// https://teachablemachine.withgoogle.com/models/fTnXaoLEW/
let modelURL = "https://teachablemachine.withgoogle.com/models/fTnXaoLEW/";

// Load the images and model before drawing starts
async function setup() {
  createCanvas(windowWidth, windowHeight);

  eyesOpen = await loadImage("media/eyes_open.png");
  eyesHalf = await loadImage("media/eyes_half.png");
  eyesClosed = await loadImage("media/eyes_closed.png");

  video = createCapture(VIDEO);
  video.size(320, 240);
  video.hide();

  // I learned imageClassifier and classifyStart from this ml5.js guide:
  // https://docs.ml5js.org/#/reference/image-classifier-tm
  classifier = await ml5.imageClassifier(modelURL + "model.json");
  classifier.classifyStart(video, gotResult);
}

function draw() {
  background("black");

  let currentImage = eyesOpen;

  if (label === "Far") {
    currentImage = eyesHalf;
  } else if (label === "Covered") {
    currentImage = eyesClosed;
  }

  // Fit the eye image inside the canvas without stretching it.
  // Start with the canvas width. If the image is too tall, use the canvas height.
  // Then draw the image in the center.
  let imageWidth = width;
  let imageHeight = width * eyesOpen.height / eyesOpen.width;

  if (imageHeight > height) {
    imageHeight = height;
    imageWidth = height * eyesOpen.width / eyesOpen.height;
  }

  image(currentImage, (width - imageWidth) / 2, (height - imageHeight) / 2, imageWidth, imageHeight);

  // Show the live camera and the model's answer
  image(video, 20, height - 170, 200, 150);
  noFill();
  stroke("#86A8E7");
  strokeWeight(2);
  rect(20, height - 170, 200, 150);

  noStroke();
  fill("white");
  textSize(14);
  text("Model: " + label, 240, height - 140);
  text("Confidence: " + confidence, 240, height - 115);

  textSize(16);
  text("How to play", 240, height - 90);
  textSize(14);
  text("Show your hand to the camera to make the cat's eyes half close.", 240, height - 65);
  text("Bring your hand closer and cover the lens to make the cat close its eyes.", 240, height - 45);
  text("Move your hand out of the camera's view to open its eyes again.", 240, height - 25);
}

// I learned that the result has a label and confidence from this IDM tutorial
// https://idmnyu.github.io/p5-fundamentals/ai/teachable-machine/
function gotResult(results) {
  if (results.length > 0) {
    label = results[0].label;
    confidence = results[0].confidence;
  }
}
