/*
Unequal Gardens

U.S. income share data from the World Bank, 2024:
https://data.worldbank.org/indicator/SI.DST.FRST.20?locations=US
https://data.worldbank.org/indicator/SI.DST.02ND.20?locations=US
https://data.worldbank.org/indicator/SI.DST.03RD.20?locations=US
https://data.worldbank.org/indicator/SI.DST.04TH.20?locations=US
https://data.worldbank.org/indicator/SI.DST.05TH.20?locations=US

*/

let incomeData;
let groups = [];
let incomeShares = [];
let flowerCounts = [];

let flowers = [];

let flowerColors = [
  "#F6B6CC",
  "#BCE1F2",
  "#FFD2B1",
  "#F8E5A4",
  "#D8C4F2",
  "#F48FB1",
  "#8FC9E8",
  "#FFB483",
  "#F1D36F",
  "#B99DE8"
];

let soilY = 350;

async function setup() {
  incomeData = await loadTable(
    "data/income_share_usa_2024.csv",
    ",",
    "header"
  );

  createCanvas(850, 520);

  groups = incomeData.getColumn("group");
  // I used map(Number) from the class template to turn CSV text into numbers.
  incomeShares = incomeData.getColumn("income_share").map(Number);
  flowerCounts = incomeData.getColumn("flower_count").map(Number);

  // Make the flowers once, so they stay in the same place
  for (let g = 0; g < groups.length; g++) {
    let gardenX = 35 + g * 160;

    for (let i = 0; i < flowerCounts[g]; i++) {
      flowers.push(new Flower(gardenX));
    }
  }

  console.log(groups, incomeShares, flowerCounts);
}

function draw() {
  background("#773757");

  noStroke();
  fill("white");
  textAlign(CENTER);

  textSize(26);
  text("Unequal Gardens", width / 2, 45);

  textSize(13);
  text("Each garden represents 20% of the U.S. population.", width / 2, 80);
  text(
    "More flowers mean a larger share of total income.",
    width / 2,
    105
  );

  textSize(11);
  text(
    "Refresh the page to see a new arrangement of flowers.",
    width / 2,
    128
  );

  // Draw all the stems first
  for (let i = 0; i < flowers.length; i++) {
    flowers[i].displayStem();
  }

  // Draw the five pieces of land
  for (let g = 0; g < groups.length; g++) {
    let gardenX = 35 + g * 160;

    noStroke();
    fill("#dbab84");
    rect(gardenX, soilY, 140, 50, 4);
  }

  // Draw the flower heads over the stems
  for (let i = 0; i < flowers.length; i++) {
    flowers[i].display();
  }

  noStroke();
  fill("white");
  textSize(12);

  for (let g = 0; g < groups.length; g++) {
    let gardenX = 35 + g * 160;

    text(groups[g], gardenX + 70, 425);
    text(incomeShares[g] + "% of income", gardenX + 70, 450);
  }

  textSize(10);
  text(
    "U.S. data, 2024. Source: World Bank",
    width / 2,
    500
  );
}

class Flower {
  constructor(gardenX) {
    // The stem starts inside the land
    this.stemX = random(gardenX + 20, gardenX + 120);

    // The flower head can lean left or right
    this.x = this.stemX + random(-18, 18);
    this.y = random(245, 330);

    this.size = random(12, 16);
    this.color = random(flowerColors);
  }

  displayStem() {
    stroke("#B9D3B0");
    strokeWeight(2);
    line(this.stemX, soilY + 8, this.x, this.y);
  }

  display() {
    push();
    translate(this.x, this.y);

    // I use p5.Polar's polarEllipses() to draw five petals.
    // https://github.com/liz-peng/p5.Polar
    noStroke();
    fill(this.color);
    polarEllipses(
      5,
      this.size / 2,
      this.size / 2,
      this.size / 2
    );

    fill("#fff2b8");
    circle(0, 0, this.size / 2);

    pop();
  }
}
