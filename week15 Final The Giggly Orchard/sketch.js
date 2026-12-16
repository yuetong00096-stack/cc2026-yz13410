// The Giggly Orchard 
// I keep the screen layouts in ui.js.
// The functions for choosing an outfit, adding props and drawing them on my face are in costume.js.

let handPose, faceMesh, video;
let hands = [];
let faces = [];
let dressMusic, wrongSound, winSound;
let hatImages = [];
let mustacheImages = [];
let basketImage, scrollImage;
let appleImage, badAppleImage, tomatoImage, mushroomImage, kiwiImage;
let glassesImage, pigNoseImage, sweatImage, poopImage;

// I let the player read the rules before starting the first countdown.
let stage = "title";
let stageStart = 0;
let gameReady = false;
let currentTarget = "apple";
const ROUND_SECONDS = 25;
const BREAK_SECONDS = 3;

let chosenHat = 0;
let chosenMustache = 0;
let score = 0;
let oopsUntil = 0;
// I count correct catches separately so losing points does not empty the crate.
let correctCount = 0;

// Once a prop appears, I keep it on for the rest of the game.
let availableProps = [];
let hasPigNose = false;
let hasPoop = false;
let hasSweat = false;
let hasGlasses = false;

// I keep the items on screen and the little ones in the crate in separate arrays.
let items = [];
let basketItems = [];
let lastX = -100;
let lastY = -100;

// Mustache movement (note 09)
let mustacheX = 0;
let mustacheY = 0;

// HandPose: https://docs.ml5js.org/#/reference/handpose
// FaceMesh: https://docs.ml5js.org/#/reference/facemesh
async function setup() {
  createCanvas(1280, 720);

  // ScratchIO's Farming Set (CC0): https://opengameart.org/content/farming-set-pixel-art
  basketImage = await loadImage("media/farming/crate.png");
  // Mustaches from SVG Repo, in the same order as 4, 5 and 6.
  // https://www.svgrepo.com/svg/28037/moustache
  mustacheImages[0] = await loadImage("media/dressup/mustache.png");
  // https://www.svgrepo.com/svg/147335/moustache
  mustacheImages[1] = await loadImage("media/dressup/mustache2.png");
  // https://www.svgrepo.com/svg/121536/moustache
  mustacheImages[2] = await loadImage("media/dressup/mustache3.png");

  // I drew these three hats in Pixilart.
  hatImages[0] = await loadImage("media/dressup/hat1.png");
  hatImages[1] = await loadImage("media/dressup/hat2.png");
  hatImages[2] = await loadImage("media/dressup/hat3.png");

  appleImage = await loadImage("media/farming/apple.png");
  badAppleImage = await loadImage("media/farming/bad-apple.png");
  tomatoImage = await loadImage("media/farming/tomato.png");
  mushroomImage = await loadImage("media/farming/mushroom.png");
  kiwiImage = await loadImage("media/farming/kiwi.png");

  glassesImage = await loadImage("media/dressup/glasses.png");
  pigNoseImage = await loadImage("media/dressup/nose.png");
  sweatImage = await loadImage("media/dressup/sweat.png");
  poopImage = await loadImage("media/dressup/poop.png");

  scrollImage = await loadImage("media/award/scroll.png");

  video = createCapture(VIDEO);
  video.size(width, height);
  video.hide();

  // I use the same camera for both models so the props and hands line up.
  handPose = await ml5.handPose();
  faceMesh = await ml5.faceMesh();
  handPose.detectStart(video, gotHands);
  faceMesh.detectStart(video, gotFaces);

  // I used the same sound controls as in my Week 9 sketch.
  // Zane Little Music: https://opengameart.org/content/flowerbed-fields-loop
  dressMusic = await loadSound("media/sound/quiet.wav");
  dressMusic.loop();
  // Aeva: https://opengameart.org/content/boing
  wrongSound = await loadSound("media/sound/wrong.wav");
  // Fupi: https://opengameart.org/content/win-jingle
  winSound = await loadSound("media/sound/win.wav");
  gameReady = true;
}

function draw() {
  // I reset the text to center each frame since some screens use left or right alignment.
  textAlign(CENTER, CENTER);
  if (stage === "title") {
    drawTitle();
  } else {
    // I draw everything I want to mirror between push() and pop():
    // the camera, my outfit, the fruit and the basket.
    // https://p5js.org/reference/p5/scale/
    push();
    translate(width, 0);
    scale(-1, 1);
    image(video, 0, 0, width, height);
    // I draw the outfit over the video so the hat and mustache flip with my face.
    drawFaceCostume();

    // I calculate the seconds left here and show them later in drawPlayInfo().
    let timeLeft = 0;
    if (stage === "play") {
      let secondsPassed = int((millis() - stageStart) / 1000);
      timeLeft = ROUND_SECONDS - secondsPassed;
      // I only let players grow and pick fruit while the clock is running.
      if (timeLeft > 0) {
        pickItems();
      } else if (currentTarget === "apple") {
        // After apples, I give players a countdown before tomatoes.
        currentTarget = "tomato";
        startBreak();
      } else {
        stage = "award";
        winSound.play();
      }
    }
    // I undo the flip before drawing the UI so the text reads the right way.
    pop();

    if (stage === "dress") drawDressStage();
    if (stage === "rules") drawRules();
    if (stage === "play") drawPlayInfo(timeLeft);
    if (stage === "break") drawBreakStage();
    if (stage === "award") drawAwardStage();
  }
}

// I save the hand positions here. The face results go to gotFaces() in costume.js.
function gotHands(results) {
  hands = results;
}

// I use the same countdown before both rounds.
function startBreak() {
  stage = "break";
  stageStart = millis();
}

// I clear the old items but keep the score, props and crate.
function startRound() {
  items = [];
  lastX = -100;
  lastY = -100;
  stage = "play";
  stageStart = millis();
}

function pickItems() {
  let basketFound = false;
  let basketX = 0;
  let basketY = 0;

  // I use point 8 (the index fingertip) on both hands.
  // HandPose gives each hand a handedness label, so I can give it a different job.
  for (let i = 0; i < hands.length; i++) {
    let hand = hands[i];
    let finger = hand.keypoints[8];

    if (hand.handedness === "Right") {
      // I leave a gap so a still finger only makes one item.
      let distance = dist(finger.x, finger.y, lastX, lastY);
      if (distance > 96) {
        let item = new Item(finger.x, finger.y);
        items.push(item);
        lastX = finger.x;
        lastY = finger.y;
      }
    }
    if (hand.handedness === "Left") {
      basketFound = true;
      basketX = finger.x;
      basketY = finger.y;
    }
  }

  // I only draw and keep the items I missed.
  let remaining = [];
  for (let i = 0; i < items.length; i++) {
    let item = items[i];
    if (basketFound && dist(item.x, item.y, basketX, basketY) < 30) {
      catchItem(item);
    } else {
      item.display();
      remaining.push(item);
    }
  }
  items = remaining;
  if (basketFound) drawBasket(basketX, basketY);
}

// Only the fruit shown in the corner earns a point.
function catchItem(item) {
  if (item.type === currentTarget) {
    score = score + 1;
    correctCount = correctCount + 1;
    // I add one item to the crate for every two correct catches.
    if (correctCount % 2 === 0 && basketItems.length < 12) {
      addToBasket(item);
    }
  } else {
    if (score > 0) score = score - 1;
    oopsUntil = millis() + 1000;
    addRandomProp();
    if (wrongSound.isPlaying() === false) {
      wrongSound.play();
    }
  }
}

// I keep the outfit and clear the score and props for a new game.
function goToDress() {
  if (winSound.isPlaying()) winSound.pause();
  stage = "dress";
  dressMusic.play();
  currentTarget = "apple";
  score = 0;
  correctCount = 0;
  basketItems = [];
  availableProps = ["nose", "poop", "sweat", "glasses"];
  hasPigNose = false;
  hasPoop = false;
  hasSweat = false;
  hasGlasses = false;
}

// Click to move on. During a round, only the hands control the game.
function mousePressed() {
  if (stage === "title" || stage === "award") {
    // I wait for setup to finish before starting the game.
    if (gameReady === true) goToDress();
  } else if (stage === "dress") {
    if (dressMusic.isPlaying()) dressMusic.pause();
    stage = "rules";
  } else if (stage === "rules") {
    startBreak();
  }
}

// I calculate the height from the original image so the props keep their shape.
function drawCentered(img, x, y, imgWidth) {
  let imgHeight = imgWidth * img.height / img.width;
  image(img, x - imgWidth / 2, y - imgHeight / 2, imgWidth, imgHeight);
}

// I use one class for all the items because they all need a position, size and image.
class Item {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.size = 60;

    // I pick the type once so the fruit stays the same on screen.
    let randomNumber = int(random(8));
    this.type = currentTarget; // 0, 1, 2 or 3
    if (randomNumber === 4) this.type = "badApple";
    if (randomNumber === 5) this.type = "mushroom";
    if (randomNumber === 6) this.type = "kiwi";
    if (randomNumber === 7) {
      if (currentTarget === "apple") {
        this.type = "tomato";
      } else {
        this.type = "apple";
      }
    }

    // Each item keeps its image when it goes into the basket.
    if (this.type === "apple") this.img = appleImage;
    if (this.type === "tomato") this.img = tomatoImage;
    if (this.type === "badApple") this.img = badAppleImage;
    if (this.type === "mushroom") this.img = mushroomImage;
    if (this.type === "kiwi") this.img = kiwiImage;
  }

  display() {
    drawCentered(this.img, this.x, this.y, this.size);
  }
}

function addToBasket(item) {
  // I planned three rows with 5, 4 and 3 spots, starting at the bottom.
  // I chose the positions by hand so each row fills from the middle out.
  let xPositions = [
    0, -22, 22, -44, 44,
    -11, 11, -33, 33,
    0, -22, 22
  ];
  let yPositions = [
    -5, -5, -5, -5, -5,
    -23, -23, -23, -23,
    -41, -41, -41
  ];
  let i = basketItems.length;

  // I shift each item just once so the pile looks uneven without shaking.
  item.x = xPositions[i] + random(-2, 2);
  item.y = yPositions[i] + random(-2, 2);
  item.size = 30;
  basketItems.push(item);
}

// I draw the crate last so its front covers the bottom of the pile.
function drawBasket(x, y) {
  push();
  translate(x, y);
  for (let i = 0; i < basketItems.length; i++) {
    basketItems[i].display();
  }
  image(basketImage, -60, -49, 120, 120);
  pop();
}
