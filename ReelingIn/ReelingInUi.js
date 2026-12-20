// Configs
let reelUiHoleDiameter = widthScale*1.2, reelUiHoleX = window.innerWidth*.08;
let reelX = window.innerWidth*.87;
let tensionHeight = 7*heightScale, tensionWith = widthScale/10, tensionX = window.innerWidth*.95;
let lineHeight = widthScale/30, lineGrabHeight = lineHeight*15;
let tensionDecay = .6, tensionWeightScale = .16, maxTension = 100, hookSetRequirment = 2;
let lineGrabSpeedAvgDecay = .75;
// how many times the reel rotates per moving the line from the hole to reel.(reel size adjustment)
let reelRotationsPerLine = 6;

// Data
// line grab is with mouse, hold is with space
let lineTension = 50, isLineGrabbed = false, isLineHeld = false;
let oldLineGrabX = 100, lineGrabSpeedAvg = 0, hookSetAnimationFrame = -1;

// constants.
let holeRightX = reelUiHoleX+reelUiHoleDiameter/2;
let lineWidth = reelX - holeRightX, lineTravel = lineWidth-lineGrabHeight;
let reelDiameter = (lineTravel/reelRotationsPerLine)/Math.PI;


function drawReelingIn(){
    fill('#20555d');
    rectMode(CORNER);
    noStroke();
    rect(0, 0, window.innerWidth, window.innerHeight);
    fill('#0c1e21');
    circle(reelUiHoleX,window.innerHeight/2, reelUiHoleDiameter);

    let newLineGrabX = drawReel();
    drawHookSetAnimation();
    drawTension();

    // Move line and update average
    // Divide by lineTravel so screen size doesn't affect anything
    // diff is in radians of the reel(so rotating is easier)
    let diff = 2*Math.PI*reelRotationsPerLine*(newLineGrabX - oldLineGrabX)/lineTravel;
    oldLineGrabX = newLineGrabX;
    if(isLineGrabbed && !isLineHeld){
        tipUpReelingIn.lineLength = tipUpReelingIn.lineLength - diff;
    }else{
        diff = 0;
    }
    lineGrabSpeedAvg = lineGrabSpeedAvg*lineGrabSpeedAvgDecay + diff*(1-lineGrabSpeedAvgDecay);

    // Check hook set
    if(lineGrabSpeedAvg > hookSetRequirment && !tipUpReelingIn.fishOn.isHooked){
        tipUpReelingIn.fishOn.trySetHook();
        hookSetAnimationFrame = 25;
    }

    // Simulate fish swimming
    if(!isLineGrabbed && !isLineHeld){
        // if the line is not grabbed the fish swims normally.
        tipUpReelingIn.lineLength += tipUpReelingIn.fishOn.swim();
    }else{
        // if the line is grabbed the fish adds to the tension.
        lineTension += tipUpReelingIn.fishOn.swim()*tipUpReelingIn.fishOn.getObservedWeight()*tensionWeightScale;
    }

    // Handle tension decay and pull tension
    lineTension += diff*tipUpReelingIn.fishOn.getObservedWeight()*tensionWeightScale;
    lineTension -= tensionDecay;
    lineTension = Math.max(lineTension, 0);

    checkDoneReelingIn();

    if(!isMouseDown){
        isLineGrabbed = false;
    }
    if(!isLineHeld && keysPressed.includes("Space")){
        isLineHeld = true;
        isLineGrabbed = false;
    }
    if(isLineHeld && !keysPressed.includes("Space")){
        isLineHeld = false;
    }
}

function drawTension(){
    rectMode(CENTER);
    fill('#98c4ca');
    rect(tensionX, window.innerHeight/2, tensionWith, tensionHeight);
    
    rectMode(CORNER);
    let percentTension = lineTension/maxTension;
    let tensionY = (1-percentTension)*tensionHeight + window.innerHeight/2 - tensionHeight/2
    let lowTensionColor = '#19fd00';
    let highTensionColor = '#840000';
    fill(scaleColors(highTensionColor, lowTensionColor, percentTension*.9));
    rect(window.innerWidth*.95-tensionWith/2, tensionY, tensionWith, percentTension*tensionHeight);
}

// Also gets the mouseX value.
function drawReel(){
    // line
    rectMode(CORNER);
    fill('#d8d58a');
    noStroke();
    rect(holeRightX, window.innerHeight/2-lineHeight/2, lineWidth, lineHeight);

    fill('#6c6923');
    rectMode(CENTER);
    stroke('#000000');
    strokeWeight(1);
    let lineGrabX = holeRightX+lineGrabHeight/2;
    if(isLineGrabbed && !isLineHeld){
        fill('#bdb94c');
        lineGrabX = Math.min(Math.max(holeRightX+lineGrabHeight/2, mouseX), holeRightX+lineWidth-lineGrabHeight/2);
    }
    rect(lineGrabX, window.innerHeight/2, lineGrabHeight, lineGrabHeight);

    // reel
    fill('#37980d');
    noStroke();
    let reelY = window.innerHeight/2-reelDiameter/2.2;
    circle(reelX, reelY, reelDiameter);
    
    // reel handle
    fill('#5cc82e');
    stroke('#000000')
    strokeWeight(1)
    let handleLengthFromReel = (reelDiameter/2)*.7;

    circle(
        reelX + handleLengthFromReel*Math.sin(tipUpReelingIn.lineLength), 
        reelY - handleLengthFromReel*Math.cos(tipUpReelingIn.lineLength), 
        reelDiameter/6
    );

    return lineGrabX;
}

function drawHookSetAnimation(){
    if(hookSetAnimationFrame < 0){
        return;
    }
    hookSetAnimationFrame--;
    fill("#5b5bf4")
    stroke("#c0fafe")
    strokeWeight(widthScale/50)
    let yOffset = (((25-hookSetAnimationFrame)/7)**2)*heightScale/25;
    let xOffset = (25 - hookSetAnimationFrame)*.75
    circle(tensionX - xOffset, window.innerHeight*.3+yOffset, widthScale/8);
    circle(tensionX + xOffset, window.innerHeight*.32+yOffset, widthScale/8);
    circle(tensionX - xOffset, window.innerHeight*.43+yOffset, widthScale/8);
    circle(tensionX + xOffset, window.innerHeight*.39+yOffset, widthScale/8);
    circle(tensionX - xOffset, window.innerHeight*.58+yOffset, widthScale/8);
    circle(tensionX + xOffset, window.innerHeight*.62+yOffset, widthScale/8);
    circle(tensionX - xOffset, window.innerHeight*.52+yOffset, widthScale/8);
    circle(tensionX + xOffset, window.innerHeight*.54+yOffset, widthScale/8);
}

function checkDoneReelingIn(){
    if(tipUpReelingIn.lineLength < 0){
        isLineGrabbed = false;
        gameState = "fishCaught";
    }
    if(lineTension > maxTension){
        tipUpReelingIn.fishOn.isHooked = false;
        isLineGrabbed = false;
        gameState = "fishCaught";
    }
}

function initReelIn(){
    stopMouseControls();
    lineTension = 0;
    isLineGrabbed = false;
    lineGrabSpeedAvg = 0;
    oldLineGrabX = holeRightX+lineGrabHeight/2;
    hookSetAnimationFrame = -1;
}

function handleReelClick(){
    if(mouseX >= holeRightX 
        && mouseX <= holeRightX + lineGrabHeight
        && mouseY <= window.innerHeight/2 + lineGrabHeight/2 
        && mouseY >= window.innerHeight/2 - lineGrabHeight/2
     ){
        isLineGrabbed = true;
     }
}