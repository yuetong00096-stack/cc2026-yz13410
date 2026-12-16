// I wanted my game to have several stages, each with its own screen.
// As I added more screens, sketch.js got messy and hard to follow.
// I moved the UI functions into this file.
// In sketch.js, draw() checks the current stage and calls the function
// for that screen. I linked the three JS files with script tags in index.html.
// I reviewed textAlign() to line up instructions on the left and scores on the right.
// I also reviewed how === checks both value and type.
// https://p5js.org/tutorials/conditionals-and-interactivity/
//
// https://p5js.org/tutorials/creating-styling-html/
// https://p5js.org/tutorials/organizing-code-with-functions/

function drawTitle() {
  background(0);
  noStroke();
  fill(255);
  textSize(48);
  text("The Giggly Orchard", 640, 336);
  textSize(18);
  text("Click to start", 640, 396);
}

// I wanted the text over the camera to look consistent across screens.
// I use one dark bubble and change its position and size each time.
function drawBubble(posX, posY, bubbleWidth, bubbleHeight) {
  rectMode(CENTER);
  noStroke();
  fill(38, 24, 18, 235);
  rect(posX, posY, bubbleWidth, bubbleHeight, 12);

  // I use white, size 20 for the text that comes after the bubble.
  fill(255);
  textSize(20);
}

// I use the same yellow and size for the rules and countdown headings.
function drawHeading(message, x, y) {
  push();
  fill(255, 224, 118);
  textSize(28);
  text(message, x, y);
  pop();
}

// I keep the center clear so I can see how the hat and mustache look together.
function drawDressStage() {
  drawBubble(640, 44, 568, 48);
  text("Hats  1 2 3", 444, 44);
  text("Mustaches  4 5 6", 822, 44);
  text("Click to continue", 640, 44);

  // Each row shows one hat and one mustache with their keys.
  for (let i = 0; i < 3; i++) {
    let y = 250 + i * 110;
    fill(255, 248, 225);
    rect(96, y, 132, 92, 12);
    rect(1184, y, 132, 92, 12);
    drawCentered(hatImages[i], 96, y - 11, 98);
    drawCentered(mustacheImages[i], 1184, y - 11, 98);
    fill(38, 24, 18);
    textSize(18);
    text(i + 1, 96, y + 31);
    text(i + 4, 1184, y + 31);
  }
}

// I show the controls once per game so there is time to read them.
function drawRules() {
  push();
  translate(640, 360);
  drawBubble(0, 0, 680, 425);
  drawHeading("You’re the farmer today.", 0, -168);
  drawCentered(appleImage, -246, -105, 50);
  drawCentered(basketImage, -246, -35, 64);
  textAlign(LEFT, CENTER);
  text("Move your left index finger in front of the camera", -195, -118);
  text("to grow apples and other fruits and veggies.", -195, -92);
  text("Your right index finger moves the basket.", -195, -48);
  text("Slide it over what you want to pick.", -195, -22);

  textAlign(CENTER, CENTER);
  text("Pick as you go, or grow a whole bunch first and then pick.", 0, 26);
  text("Apples first, then tomatoes. You get " + ROUND_SECONDS + " seconds per round.", 0, 70);
  text("Pick the right fruit and you get a point.", 0, 108);
  text("A wrong pick costs you a point. You might get a pig nose, too.", 0, 134);
  text("Click to start", 0, 178);
  pop();
}

// I outline the text so it stays readable over the camera.
function drawOops() {
  push();
  textSize(80);
  stroke(38, 24, 18);
  strokeWeight(7);
  fill(255, 224, 118);
  text("OOPS! −1", 640, 360);
  pop();
}

// I keep the target, timer and score together in the top left.
function drawPlayInfo(timeLeft) {
  drawBubble(156, 44, 280, 56);
  if (currentTarget === "apple") {
    drawCentered(appleImage, 50, 44, 40);
  } else {
    drawCentered(tomatoImage, 50, 44, 40);
  }
  text("Time: " + timeLeft, 128, 44);
  text("Score: " + score, 234, 44);
  if (millis() < oopsUntil) drawOops();
}

// Show the target before the player starts picking.
function drawBreakStage() {
  let secondsPassed = int((millis() - stageStart) / 1000);
  let timeLeft = BREAK_SECONDS - secondsPassed;
  drawBubble(640, 360, 420, 252);
  if (currentTarget === "apple") {
    drawHeading("Just the apples!", 640, 277);
    drawCentered(appleImage, 640, 356, 84);
  } else {
    drawHeading("Now pick the tomatoes!", 640, 277);
    drawCentered(tomatoImage, 640, 356, 84);
  }
  text("Starting in " + timeLeft, 640, 441);

  if (timeLeft <= 0) startRound();
}

// I put the certificate on the right so the player can still see their costume.
function drawAwardStage() {
  image(scrollImage, 764, 112, 486, 436);
  noStroke();
  fill(38, 24, 18);
  textSize(32);
  text("Orchard Award", 1007, 269);

  let title = "Basket Intern";
  if (score >= 30) {
    title = "Orchard Legend";
  } else if (score >= 20) {
    title = "Harvest Hero";
  } else if (score >= 10) {
    title = "Fruit Detective";
  }
  textSize(24);
  text(title, 1007, 321);

  textSize(22);
  text("Score: " + score, 1007, 374);

  // A thin outline keeps the text readable over the camera.
  fill(255);
  stroke(38, 24, 18);
  strokeWeight(3);
  textSize(20);
  text("Click to play again", 640, 658);

  textAlign(RIGHT, CENTER);
  strokeWeight(2);
  textSize(14);
  text("Under 10: Basket Intern    10–19: Fruit Detective    20–29: Harvest Hero    30+: Orchard Legend", 1260, 698);
  noStroke();
}
