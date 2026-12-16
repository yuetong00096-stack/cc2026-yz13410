// As I added more accessories, sketch.js got messy. When I wanted to
// move the glasses or change the size of a hat, I had to look through
// the game code to find the right lines. I put those details here.
//
// I drew the hats and the four penalty props in Pixilart.
// The three mustaches are from SVG Repo.
// Key 4: https://www.svgrepo.com/svg/28037/moustache
// Key 5: https://www.svgrepo.com/svg/147335/moustache
// Key 6: https://www.svgrepo.com/svg/121536/moustache
//
// I keep the dress-up keys, the random penalties and the face tracking here.

function gotFaces(results) {
  faces = results;
}

// I only want the keys to work on the dress-up screen, so I check the stage first.
// I use === to check both the value and the type. p5 gives me the key as text,
// so I compare it with "1". Then I use = to save the image index.
// Keys 1–3 pick hats and 4–6 pick mustaches. Both arrays start at 0,
// so pressing 1 picks hatImages[0] and pressing 4 picks mustacheImages[0].
function keyPressed() {
  if (stage === "dress") {
    if (key === "1") chosenHat = 0;
    if (key === "2") chosenHat = 1;
    if (key === "3") chosenHat = 2;

    if (key === "4") chosenMustache = 0;
    if (key === "5") chosenMustache = 1;
    if (key === "6") chosenMustache = 2;
  }
}

// I think of availableProps as a box with four props in it.
// Each time I pick the wrong item, I draw one at random until the box is empty.
function addRandomProp() {
  if (availableProps.length > 0) {
    let i = int(random(availableProps.length));
    let prop = availableProps[i];
    availableProps.splice(i, 1); // I take it out so I can't draw it twice.

    // All four start as false in goToDress(). I set the one I draw to true.
    // The others stay as they were, so I can wear several props at once.
    if (prop === "nose") hasPigNose = true;
    if (prop === "poop") hasPoop = true;
    if (prop === "sweat") hasSweat = true;
    if (prop === "glasses") hasGlasses = true;
  }
}

// I used the numbered FaceMesh diagram to place each accessory.
function drawFaceCostume() {
  if (faces.length > 0) {
    let face = faces[0];

    // I measure the distance between my cheeks once per frame.
    // I use that width to resize all the accessories as I move closer or farther away.
    let cheek1 = face.keypoints[234];
    let cheek2 = face.keypoints[454];
    let faceWidth = dist(cheek1.x, cheek1.y, cheek2.x, cheek2.y);

    let forehead = face.keypoints[10];
    let hatWidth = faceWidth * 1.5;
    let hatHeight = hatWidth * 9 / 16; // All three hats are 640 by 360.
    let hatTop = forehead.y - hatHeight * 0.75;
    image(hatImages[chosenHat], forehead.x - hatWidth / 2, hatTop, hatWidth, hatHeight);

    // I use the upper lip for position and half the face width for size.
    let mouth = face.keypoints[0];
    let mustacheSize = faceWidth * 0.5;
    // I used lerp to make the mustache follow a little late and sin to give it a bounce.
    mustacheX = lerp(mustacheX, mouth.x, 0.25);
    mustacheY = lerp(mustacheY, mouth.y, 0.25);
    let bounce = sin(millis() * 0.012) * 4; // Up to 4 pixels up or down.

    // I wrote drawCentered() in sketch.js. It centers the image at (x, y)
    // and keeps its proportions. I move the center a little above my upper lip.
    drawCentered(mustacheImages[chosenMustache], mustacheX,
      mustacheY - mustacheSize * 0.08 + bounce, mustacheSize);

    // The poop sits on the hat, so I use the top of the hat as a guide.
    if (hasPoop) drawCentered(poopImage, forehead.x, hatTop - faceWidth * 0.12, faceWidth * 0.5);

    if (hasGlasses) {
      // Point 6 is on the nose bridge, close to eye level.
      let bridge = face.keypoints[6];
      drawCentered(glassesImage, bridge.x, bridge.y, faceWidth * 0.95);
    }

    if (hasPigNose) {
      // I use landmark 1 (nose tip) to place the pig nose.
      let nose = face.keypoints[1];
      drawCentered(pigNoseImage, nose.x, nose.y, faceWidth * 0.3);
    }

    if (hasSweat) {
      let temple = face.keypoints[284];
      drawCentered(sweatImage, temple.x, temple.y, faceWidth * 0.18);
    }
  }
}
