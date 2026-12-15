let handPose;
let faceMesh;
let video;
let hands = [];
let faces = [];

let appleImage;
let basketImage;
let hatImage;
let mustacheImage;

let apples = [];
let basketApples = [];
let collectedCount = 0;
let lastAppleX = -100;
let lastAppleY = -100;

// HandPose and FaceMesh both use the same webcam video.
// HandPose: https://docs.ml5js.org/#/reference/handpose
// FaceMesh: https://docs.ml5js.org/#/reference/facemesh
// Images and video: class notes 13_imagesVideo.docx
async function setup() {
  createCanvas(windowWidth, windowHeight);

  // ScratchIO's Farming Set (CC0): https://opengameart.org/content/farming-set-pixel-art
  appleImage = await loadImage("media/farming/apple.png");
  basketImage = await loadImage("media/farming/crate.png");
  hatImage = await loadImage("media/farming/hat.png");
  // Moustache (SVG Repo License): https://www.svgrepo.com/svg/28037/moustache
  mustacheImage = await loadImage("media/farming/mustache-28037.png");

  video = createCapture(VIDEO);
  video.size(width, height);
  video.hide();

  handPose = await ml5.handPose();
  faceMesh = await ml5.faceMesh({ maxFaces: 1 });
  handPose.detectStart(video, gotHands);
  faceMesh.detectStart(video, gotFaces);
}

function draw() {
  background(25);

  // The HandPose example in note 14 flips the camera and the drawings together.
  // https://editor.p5js.org/melodyloveless/sketches/foDbwZ2th
  push();
  translate(width, 0);
  scale(-1, 1);
  image(video, 0, 0, width, height);
  drawFaceCostume();
  pickApples();
  pop();

  // Draw the score after pop() so the letters are not mirrored.
  noStroke();
  fill(25, 25, 25, 185);
  rect(16, 16, 150, 44, 8);
  fill(255);
  textSize(22);
  text("Score: " + collectedCount, 30, 46);
}

// From Week 7, example/sketch.js. Follow the browser window size.
function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  video.size(width, height);
}

function pickApples() {
  let rightHandFound = false;
  let leftHandFound = false;
  let basketX = 0;
  let basketY = 0;

  for (let i = 0; i < hands.length; i++) {
    let fingerX = hands[i].index_finger_tip.x;
    let fingerY = hands[i].index_finger_tip.y;

    if (hands[i].handedness === "Right") {
      rightHandFound = true;

      if (dist(fingerX, fingerY, lastAppleX, lastAppleY) > 30) {
        apples.push(new Apple(fingerX, fingerY));
        lastAppleX = fingerX;
        lastAppleY = fingerY;
      }
    }

    if (hands[i].handedness === "Left") {
      leftHandFound = true;
      basketX = fingerX;
      basketY = fingerY;
    }
  }

  if (rightHandFound === false) {
    lastAppleX = -100;
    lastAppleY = -100;
  }

  if (leftHandFound === true) {
    let remainingApples = [];
    for (let i = 0; i < apples.length; i++) {
      if (dist(apples[i].x, apples[i].y, basketX, basketY) < 40) {
        collectedCount++;
        // Count every apple, but only show every fifth one in the basket.
        if (collectedCount % 5 === 0 && basketApples.length < 12) {
          addToBasket(apples[i]);
        }
      } else {
        remainingApples.push(apples[i]);
      }
    }
    apples = remainingApples;
  }

  for (let i = 0; i < apples.length; i++) {
    apples[i].display();
  }

  if (leftHandFound === true) {
    drawBasket(basketX, basketY);
  }
}

function gotHands(results) {
  hands = results;
}

function gotFaces(results) {
  faces = results;
}

// The Emoji Mask example in note 14 uses faceOval to size a mask.
// https://editor.p5js.org/melodyloveless/sketches/_gfucZyyL
function drawFaceCostume() {
  if (faces.length === 0) {
    return;
  }

  let oval = faces[0].faceOval;
  // This ml5 example shows how to read lips.centerX, lips.y and lips.width.
  // I use them to place the mustache and match its size to the mouth.
  // https://editor.p5js.org/ml5/sketches/F9jRILxn2
  let lips = faces[0].lips;
  let hatWidth = oval.width * 1.5;
  let hatHeight = hatWidth * hatImage.height / hatImage.width;
  image(hatImage, oval.centerX - hatWidth / 2, oval.y - hatHeight * 0.75,
    hatWidth, hatHeight);

  // Center the mustache above the upper lip.
  let mustacheSize = lips.width * 1.45;
  image(mustacheImage, lips.centerX - mustacheSize / 2,
    lips.y - mustacheSize * 0.58, mustacheSize, mustacheSize);
}

class Apple {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.size = random(32, 40);
  }

  display() {
    let halfSize = this.size / 2;
    image(appleImage, this.x - halfSize, this.y - halfSize, this.size, this.size);
  }
}

function addToBasket(apple) {
  // Difficulty: at first I could only line the apples up in two or three
  // straight rows. That looked mechanical, not like real apples in a basket.
  // It took me a while to fix. In the end I stacked them like a small pile
  // that gets narrower toward the top, with a little random offset.
  // Fill each row from the middle out: 5 on the bottom, then 4, then 3.
  let positions = [0, -16, 16, -32, 32, -8, 8, -24, 24, 0, -16, 16];
  let i = basketApples.length;
  let rowY = -4;
  if (i >= 9) {
    rowY = -30;
  } else if (i >= 5) {
    rowY = -17;
  }

  // Each basket apple represents five catches. Only its position varies.
  apple.x = positions[i] + random(-2, 2);
  apple.y = rowY + random(-2, 2);
  apple.size = 22;
  basketApples.push(apple);
}

function drawBasket(x, y) {
  // Move the pile with the basket and draw the wooden front last.
  push();
  translate(x, y);
  for (let i = 0; i < basketApples.length; i++) {
    basketApples[i].display();
  }
  image(basketImage, -44, -36, 88, 88);
  pop();
}
