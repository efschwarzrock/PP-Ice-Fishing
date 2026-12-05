// variables that need to be shared between scripts
let cameraThree, scene, renderer;
let keysPressed, isMouseDown, mouseX, mouseY, controls;

let drillCenterWindowCords, drillRotationsRadians;

let tipUps = [], tipUpReelingIn = null;

let gameState = "main", oldGameState = "start";

let fishSpeedScale = .03