// configs
//1280, 551
var intercectionX = 0.81*window.innerWidth, intercectionY = 0.75*window.innerHeight;
var slope = 2.5, startY = 0.03*window.innerHeight;
var offset = 0.15*window.innerHeight;
var walkRadius = 0.06*window.innerHeight;
var pMaxSpeed = walkRadius/11, pMinSpeed = pMaxSpeed/12;
var threeMaxSpeed = .1, threeMinSpeed = 0.02;
let backwardSpeed = .01, straifSpeed = .01;
let decayCircleS = 2;
let tragetColor = '#00761a', otherCircleColor = '#71ba5f', walkCircleShrinkRadius = walkRadius/6;

// helpers
var lStartX = ((startY - intercectionY)/slope) + intercectionX;
var rStartX = ((startY - intercectionY)/(-1*slope)) + intercectionX;

// data
var isLeftSpawn = true;
let lWalkCircles = [], rWalkCircles = [], walkCircleSpeed = .25;

function initWalking(){
    // call deleteLastCircle every decayCircleS seconds.
    const intervalId = setInterval(deleteLastCircle, decayCircleS * 1000);
}

function initMain(){
    tryStartMouseControls();
}

function initWalkForward(){
    stopMouseControls();
}

// Reset walking speed when not walking
function deleteLastCircle(){
    // If we are walking do not delete
    if(gameState == "walkForward"){
        return;
    }

    let farL = {x: -100, y: -100};
    let farR = {x: -100, y: -100};

    if(lWalkCircles.length != 0){
        farL = lWalkCircles[0];
    }
    
    if(rWalkCircles.length != 0){
        farR = rWalkCircles[0];
    }

    let target = farL;
    if(farL.y < farR.y){
        target = farR;
    }

    if(farL.y < farR.y){
        rWalkCircles.shift()
    }else{
        lWalkCircles.shift()
    }
}

// P5 method
function drawWalkCircles(){
    fill(otherCircleColor);
    strokeWeight(1);
    // check if we should spawn
    if(isLeftSpawn && 
        (rWalkCircles.length == 0 
            || rWalkCircles[rWalkCircles.length - 1].y > startY + offset)
    ){
        lWalkCircles.push({x: lStartX, y: startY})
        isLeftSpawn = false;
    }

    if(!isLeftSpawn && 
        (lWalkCircles.length == 0 
            || lWalkCircles[lWalkCircles.length - 1].y > startY + offset)
    ){
        rWalkCircles.push({x: rStartX, y: startY})
        isLeftSpawn = true;
    }

    let furthestCircleY = startY;
    if(lWalkCircles.length != 0){
        furthestCircleY = lWalkCircles[0].y
    }
    if(rWalkCircles.length != 0 && rWalkCircles[0].y > furthestCircleY){
        furthestCircleY = rWalkCircles[0].y
    }

    let shouldMove = furthestCircleY < intercectionY;
    walkCircleSpeed = pMinSpeed + (pMaxSpeed - pMinSpeed)*(furthestCircleY - intercectionY)/(startY - intercectionY)

    // move the spawned circles
    for(let i = 0; i < lWalkCircles.length; i++){
        let initY = lWalkCircles[i].y;

        if(shouldMove){
            lWalkCircles[i].x += walkCircleSpeed;
            lWalkCircles[i].y += walkCircleSpeed*slope;
        }

        // Check if this is the circle to click on.
        if(initY == furthestCircleY){
            fill(tragetColor);
            circle(lWalkCircles[i].x, lWalkCircles[i].y, (walkRadius-walkCircleShrinkRadius)*2);
            fill(otherCircleColor);
            continue;
        }
        circle(lWalkCircles[i].x, lWalkCircles[i].y, (walkRadius-walkCircleShrinkRadius)*2);
    }

    for(let i = 0; i < rWalkCircles.length; i++){
        let initY = rWalkCircles[i].y;
        if(shouldMove){
            rWalkCircles[i].x -= walkCircleSpeed;
            rWalkCircles[i].y += walkCircleSpeed*slope;
        }

        // Check if this is the circle to click on.
        if(initY == furthestCircleY){
            fill(tragetColor);
            circle(rWalkCircles[i].x, rWalkCircles[i].y, (walkRadius-walkCircleShrinkRadius)*2);
            fill(otherCircleColor);
            continue;
        }
        circle(rWalkCircles[i].x, rWalkCircles[i].y, (walkRadius-walkCircleShrinkRadius)*2);
    }
}

function TryClickCircle(){
    let farL = {x: -100, y: -100};
    let farR = {x: -100, y: -100};

    if(lWalkCircles.length != 0){
        farL = lWalkCircles[0];
    }
    
    if(rWalkCircles.length != 0){
        farR = rWalkCircles[0];
    }

    let target = farL;
    if(farL.y < farR.y){
        target = farR;
    }

    let distFromTarget = Math.sqrt((mouseX - target.x)**2 + (mouseY - target.y)**2);

    if(distFromTarget < walkRadius){
        if(farL.y < farR.y){
            rWalkCircles.shift()
        }else{
            lWalkCircles.shift()
        }
    }
}

// three method
function movePlayerWalkForward(){
    let zscale = Math.cos(cameraThree.rotation.y);
    let xscale = Math.sin(cameraThree.rotation.y);
    
    let speedPercent = (walkCircleSpeed-pMinSpeed)/(pMaxSpeed-pMinSpeed);
    let cameraSpeed = threeMinSpeed + speedPercent*(threeMaxSpeed-threeMinSpeed);

    cameraThree.position.x -= cameraSpeed*xscale
    cameraThree.position.z -= cameraSpeed*zscale
    
    if(keysPressed.includes('KeyA')){
        // turn: rotate around the vertical axis
        cameraThree.rotation.y += .03
    }
    if(keysPressed.includes('KeyD')){
        // turn: rotate around the vertical axis
        cameraThree.rotation.y -= .03
    }
}

function movePlayerMain(){
    let zscale = Math.cos(cameraThree.rotation.y);
    let xscale = Math.sin(cameraThree.rotation.y);
    
    // go backwards
    if(keysPressed.includes('KeyS')){
        cameraThree.position.x += backwardSpeed*xscale
        cameraThree.position.z += backwardSpeed*zscale
    }

    if(keysPressed.includes('KeyA')){
        // straif. Invert x and z to move sideways
        cameraThree.position.x -= straifSpeed*zscale
        cameraThree.position.z += straifSpeed*xscale
    }
    if(keysPressed.includes('KeyD')){
        // straif. Invert x and z to move sideways
        cameraThree.position.x += straifSpeed*zscale
        cameraThree.position.z -= straifSpeed*xscale
    }
    // Up down roatation if I need it in the future
    /*
    if(keysPressed.includes('KeyK')){
        // rotate around the axis going left to right
        cameraThree.rotation.x += .03
    }
    if(keysPressed.includes('KeyM')){
        cameraThree.rotation.x -= .03
    }*/
}

function handleMainKeyDown(key){
    if(key == 'KeyW'){
        gameState = "walkForward";
    }
    if(key == 'KeyP'){
        gameState = "drill";
    }
}

function handleWalkForwardKeyDown(key){
    if(key == 'KeyP'){
        gameState = "drill";
    }
}

function handleWalkForwardKeyUp(key){
    if(key == 'KeyW'){
        gameState = "main";
    }
}