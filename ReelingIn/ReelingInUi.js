// scalling
let heightScale = window.innerHeight/10, widthScale = window.innerWidth/10

// Configs
let reelUiHoleDiameter = widthScale*1.2, reelUiHoleX = window.innerWidth*.2;
let reelDiameter = widthScale/2, reelX = window.innerWidth*.8;
let tensionHeight = 7*heightScale, tensionWith = widthScale/10;
let lineHeight = widthScale/30, lineGrabHeight = lineHeight*15;
let tensionDecay = .5, tensionWeightScale = .2, maxTension = 100, hookSetRequirment = .15;
let lineGrabSpeedAvgDecay = .95;

// Data
let lineTension = 50, isLineGrabbed = false;
let oldLineGrabX = 100, lineGrabSpeedAvg = 0;

// constants.
let holeRightX = reelUiHoleX+reelUiHoleDiameter/2;
let lineWidth = reelX - holeRightX;


function drawReelingIn(){
    fill('#20555d');
    rectMode(CORNER);
    noStroke();
    rect(0, 0, window.innerWidth, window.innerHeight);
    fill('#0c1e21');
    circle(reelUiHoleX,window.innerHeight/2, reelUiHoleDiameter);

    drawTension();
    let newLineGrabX = drawReel();

    // Move line and update average
    // Divide by width so screen size doesn't affect anything
    let diff = (newLineGrabX - oldLineGrabX)/widthScale;
    oldLineGrabX = newLineGrabX;
    if(isLineGrabbed){
        // multiply by constant to sync up reel spin. 
        tipUpReelingIn.lineLength = tipUpReelingIn.lineLength - diff*4.2;
    }else{
        diff = 0;
    }
    lineGrabSpeedAvg = lineGrabSpeedAvg*lineGrabSpeedAvgDecay + diff*(1-lineGrabSpeedAvgDecay);

    // Check hook set
    if(lineGrabSpeedAvg > hookSetRequirment && !tipUpReelingIn.fishOn.isHooked){
        tipUpReelingIn.fishOn.trySetHook();
    }

    // Simulate fish swimming
    if(!isLineGrabbed){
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
}

function drawTension(){
    rectMode(CENTER);
    fill('#98c4ca');
    rect(window.innerWidth*.95, window.innerHeight/2, tensionWith, tensionHeight);
    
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
    if(isLineGrabbed){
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

function scaleColors(c1, c2, percent){
    let c1r = parseInt(c1.replace('#', '').slice(0, 2), 16);
    let c2r = parseInt(c2.replace('#', '').slice(0, 2), 16);
    let c1g = parseInt(c1.replace('#', '').slice(2, 4), 16);
    let c2g = parseInt(c2.replace('#', '').slice(2, 4), 16);
    let c1b = parseInt(c1.replace('#', '').slice(4, 6), 16);
    let c2b = parseInt(c2.replace('#', '').slice(4, 6), 16);
    let rr = c1r-c2r;
    let gr = c1g-c2g;
    let br = c1b-c2b;
    let ra = percent*rr;
    let ga = percent*gr;
    let ba = percent*br;
    return '#' + [ra+c2r, ga+c2g, ba+c2b]
    .map(x => Math.max(0, Math.min(255, Math.round(x)))
      .toString(16)
      .padStart(2, '0'))
    .join('')
    
}