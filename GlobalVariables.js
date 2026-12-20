// variables that need to be shared between scripts
let cameraThree, scene, renderer;
let keysPressed, isMouseDown, mouseX, mouseY, controls;

let drillCenterWindowCords, drillRotationsRadians;

let tipUps = [], tipUpReelingIn = null;

let holesBeingSetup = [];

let gameState = "main", oldGameState = "start";

let fishSpeedScale = .025;

let heightScale = window.innerHeight/10, widthScale = window.innerWidth/10;

let perchImg, bassImg, rainbowTroutImg;